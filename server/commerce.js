import { z } from "zod";
import { requireThat } from "./payments.js";

const id = z.int().positive().max(2147483647);
const name = z.string().trim().min(1).max(80);
const item = z
  .object({
    kind: z.enum(["product", "service"]),
    code: z.string().regex(/^[a-z][a-z0-9_-]{0,49}$/),
    label: z.object({ en: name, fr: name }).strict(),
    price: z.int().min(0).max(1000000),
    available: z.int().min(0).max(100000),
    starts: z.iso.datetime().optional(),
    ends: z.iso.datetime().optional(),
    listed: z.boolean(),
  })
  .strict();
const line = z
  .object({
    offer: id,
    price: item.shape.price,
    quantity: z.int().min(1).max(20),
  })
  .strict();
const purchase = z
  .object({
    key: z.uuid(),
    kind: item.shape.kind,
    lines: z.array(line).min(1).max(30),
  })
  .strict();
const rows = async (tx, sql, params = []) => (await tx.query(sql, params)).rows;

export async function catalogue(db, admin = false) {
  return rows(
    db,
    "select * from offers " +
      (admin ? "" : "where listed and (starts is null or starts>now())") +
      " order by starts,id",
  );
}
export async function purchases(db, owner) {
  return rows(
    db,
    `select p.*,sum(l.price*l.quantity)::int total,
 json_agg(json_build_object('label',l.label,'quantity',l.quantity,'price',l.price,'offer',o.id,'starts',o.starts,'ends',o.ends) order by o.id) lines
 from purchases p join purchase_lines l on p.id=l.purchase join offers o on o.id=l.offer
 where ($1::uuid is null or p.owner=$1) group by p.id order by p.created desc`,
    [owner],
  );
}
async function createOffer(tx, b) {
  const o = item.parse(b);
  const service = o.kind === "service";
  requireThat(
    service
      ? o.starts && o.ends && Date.parse(o.ends) > Date.parse(o.starts)
      : !o.starts && !o.ends,
  );
  // Serialize schedule changes, including two inserts for the same empty calendar.
  await tx.query("lock table offers in share row exclusive mode");
  const conflicts = await rows(
    tx,
    `select id from offers where kind=$1 and code=$2
 and (kind='product' or (starts<$4 and ends>$3))`,
    [o.kind, o.code, o.starts || null, o.ends || null],
  );
  requireThat(!conflicts.length, 409);
  const [created] = await rows(
    tx,
    `insert into offers(kind,code,label,price,available,starts,ends,listed)
 select $1,$2,$3,$4,$5,$6,$7,$8 where $6::timestamptz is null or $6>now() returning id`,
    [
      o.kind,
      o.code,
      JSON.stringify(o.label),
      o.price,
      o.available,
      o.starts || null,
      o.ends || null,
      o.listed,
    ],
  );
  requireThat(created);
  return created;
}
async function place(tx, user, b) {
  const order = purchase.parse(b);
  const lines = order.lines.sort((a, b) => a.offer - b.offer);
  requireThat(new Set(lines.map((l) => l.offer)).size === lines.length);
  requireThat(order.kind === "product" || lines.length === 1);
  const created = await rows(
    tx,
    "insert into purchases(id,owner,kind) values($1,$2,$3) on conflict do nothing returning id",
    [order.key, user.id, order.kind],
  );
  if (!created.length) {
    const [old] = await rows(
      tx,
      "select * from purchases where id=$1 and owner=$2",
      [order.key, user.id],
    );
    requireThat(old?.kind === order.kind, 409);
    const prior = await rows(
      tx,
      "select offer,price,quantity from purchase_lines where purchase=$1 order by offer",
      [order.key],
    );
    requireThat(
      lines.length === prior.length &&
        lines.every((l, i) =>
          Object.keys(l).every((k) => l[k] === prior[i][k]),
        ),
      409,
    );
    return { id: old.id, state: old.state };
  }
  // Always take inventory locks in ascending order. Any missing line rolls back the cart.
  for (const l of lines) {
    const [o] = await rows(
      tx,
      `update offers set available=available-$1,version=version+1
 where id=$2 and listed and available>=$1 and price=$3 and kind=$4 and (starts is null or starts>now()) returning price,label`,
      [l.quantity, l.offer, l.price, order.kind],
    );
    requireThat(o, 409);
    await tx.query(
      "insert into purchase_lines(purchase,offer,quantity,price,label) values($1,$2,$3,$4,$5)",
      [order.key, l.offer, l.quantity, o.price, JSON.stringify(o.label)],
    );
  }
  return { id: order.key, state: "pending" };
}
async function transition(tx, user, b) {
  const { key, state } = z
    .object({
      key: z.uuid(),
      state: z.enum(["confirmed", "completed", "cancelled"]),
    })
    .strict()
    .parse(b);
  const admin = user.role === "admin";
  const [p] = await rows(tx, "select * from purchases where id=$1 for update", [
    key,
  ]);
  requireThat(
    p && (admin || (p.owner === user.id && state === "cancelled")),
    403,
  );
  requireThat(
    p.state === "pending"
      ? state !== "completed"
      : p.state === "confirmed" && state !== "confirmed",
    409,
  );
  const lines = await rows(
    tx,
    `select l.offer,l.quantity,o.starts<=now() started,o.ends<=now() ended
 from purchase_lines l join offers o on l.offer=o.id where l.purchase=$1 order by l.offer`,
    [key],
  );
  for (const l of lines) {
    if (state === "cancelled") {
      requireThat(admin || !l.started, 409);
      await tx.query(
        "update offers set available=available+$1,version=version+1 where id=$2",
        [l.quantity, l.offer],
      );
    } else if (p.kind === "service")
      requireThat(state === "completed" ? l.ended : !l.started, 409);
  }
  await tx.query("update purchases set state=$1,changed=now() where id=$2", [
    state,
    key,
  ]);
  return { id: key, state };
}
export const actions = [
  "profile",
  "access",
  "offer",
  "inventory",
  "place",
  "transition",
];
export async function manage({ db, user }, path, b) {
  return db.transaction(async (tx) => {
    let result;
    if (path === "profile") {
      const { displayName } = z.object({ displayName: name }).strict().parse(b);
      await tx.query(
        "update profiles set display_name=$1,changed=now() where id=$2",
        [displayName, user.id],
      );
      result = { id: user.id };
    } else if (path === "place") result = await place(tx, user, b);
    else if (path === "transition") result = await transition(tx, user, b);
    else {
      requireThat(user.role === "admin", 403);
      if (path === "access") {
        const a = z
          .object({
            id: z.uuid(),
            role: z.enum(["donor", "editor", "investor", "finance"]),
            suspended: z.boolean(),
          })
          .strict()
          .parse(b);
        const [updated] = await rows(
          tx,
          "update profiles set role=$1,suspended=$2,changed=now() where id=$3 and id<>$4 and role<>'admin' returning id",
          [a.role, a.suspended, a.id, user.id],
        );
        requireThat(updated, 403);
        await tx.query("delete from sessions where owner=$1", [a.id]);
        result = updated;
      } else if (path === "offer") result = await createOffer(tx, b);
      else {
        const a = item
          .pick({ label: true, price: true, available: true, listed: true })
          .extend({ id, version: id })
          .strict()
          .parse(b);
        const [changed] = await rows(
          tx,
          "update offers set label=$1,price=$2,available=$3,listed=$4,version=version+1 where id=$5 and version=$6 returning id",
          [
            JSON.stringify(a.label),
            a.price,
            a.available,
            a.listed,
            a.id,
            a.version,
          ],
        );
        requireThat(changed, 409);
        result = changed;
      }
    }
    await tx.query(
      "insert into audit(actor,action,reference) values($1,$2,$3)",
      [
        user.id,
        path + (result.state ? "." + result.state : ""),
        String(result.id),
      ],
    );
    return result;
  });
}
