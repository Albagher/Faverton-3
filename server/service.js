import { manage, actions, purchases, catalogue } from "./commerce.js";
import { z } from "zod";
import { checkout, requireThat, reconcile } from "./payments.js";
const text = z.string().trim().min(1).max(1500);
const bilingual = z.object({ en: text, fr: text }).strict();
const positive = z.int().positive().max(2147483647);
const slug = z.string().regex(/^[a-z][a-z0-9_-]{0,62}$/);
const campaign = z
  .object({
    id: slug,
    en: text.max(100),
    fr: text.max(100),
    description: bilingual,
    update: bilingual,
    image: z.string().regex(/^\/views\/[a-z0-9_/-]+\.jpg$/),
    video: z.url({ protocol: /^https$/ }).optional(),
    target: positive.nullable(),
    published: z.boolean(),
  })
  .strict();
const lead = z
  .object({
    channel: z.enum(["invest", "sponsor"]),
    campaign: slug,
    name: text.max(100),
    email: z.email().max(254),
    message: text,
    meeting: z.literal("on").optional(),
    consent: z.literal("on"),
    lang: z.enum(["en", "fr"]),
  })
  .strict();
const metrics = `select c.*,coalesce((select sum(p.amount-p.refunded) from donations d join payments p on p.donation=d.id where d.campaign=c.id),0)::int raised,
coalesce((select json_agg(a) from allocations a where a.campaign=c.id),'[]') allocations from campaigns c order by (c.id='farm') desc,c.created,c.id`;
const rows = async (db, sql, args = []) => (await db.query(sql, args)).rows;
const audited = (db, user, action, reference, fn) =>
  db.transaction(async (tx) => {
    const result = await fn(tx);
    await tx.query(
      "insert into audit(actor,action,reference) values($1,$2,$3)",
      [user.id, action, String(reference)],
    );
    return result || { ok: true };
  });
// Fail closed if a privileged key is accidentally configured as publishable.
function publicAuth(env) {
  const key = env.SUPABASE_ANON_KEY,
    url = env.SUPABASE_URL;
  if (!key || !url || key === env.SUPABASE_SERVICE_KEY) return null;
  if (key.startsWith("sb_publishable_")) return { url, key };
  try {
    const claims = JSON.parse(
      Buffer.from(key.split(".")[1], "base64url").toString(),
    );
    if (claims.role === "anon") return { url, key };
  } catch {}
  return null;
}
export async function identity(db, env, token) {
  if (!token) return null;
  requireThat(publicAuth(env) && token.startsWith("Bearer "), 401);
  const r = await fetch(env.SUPABASE_URL + "/auth/v1/user", {
    headers: { authorization: token, apikey: env.SUPABASE_ANON_KEY },
  });
  requireThat(r.ok, 401);
  const account = await r.json();
  requireThat(account.email_confirmed_at, 401);
  const id = z.uuid().parse(account.id);
  await db.query("insert into profiles(id) values($1) on conflict do nothing", [
    id,
  ]);
  const [profile] = await rows(db, "select * from profiles where id=$1", [id]);
  requireThat(!profile.suspended, 403);
  return profile;
}
export async function service(ctx, path, b = {}) {
  const { db, user, stripe, env, origin } = ctx;
  if (path === "public") {
    const data = await rows(db, metrics);
    return {
      offers: await catalogue(db),
      campaigns: data.map((c) => ({
        ...c.content,
        ...(c.published
          ? { target: c.target, raised: c.raised, allocations: c.allocations }
          : { update: null }),
      })),
      user,
      checkout: !!stripe,
      leads: true,
      auth: publicAuth(env),
      names: await rows(
        db,
        "select distinct recognition from donations d join payments p on d.id=p.donation where recognition is not null and p.amount>p.refunded limit 50",
      ),
    };
  }
  if (path === "receipt") {
    const checkout = z
      .string()
      .regex(/^cs_test_[a-zA-Z0-9_]{8,240}$/)
      .parse(b.receipt);
    const [payment] = await rows(
      db,
      "select p.created,p.amount,p.refunded,d.campaign from payments p join donations d on p.donation=d.id where d.checkout=$1 and d.consent_at>now()-interval '24 hours' order by p.created limit 1",
      [checkout],
    );
    return { payment: payment || null };
  }
  if (path === "checkout") return checkout(ctx, b);
  if (path === "leads") {
    const l = lead.parse(b);
    requireThat(l.channel === "invest" || !l.meeting);
    await db.query(
      "insert into leads(channel,campaign,name,email,message,meeting,lang) values($1,$2,$3,$4,$5,$6,$7)",
      [l.channel, l.campaign, l.name, l.email, l.message, !!l.meeting, l.lang],
    );
    return { ok: true };
  }
  requireThat(user, 401);
  if (actions.includes(path)) return manage(ctx, path, b);
  const admin = user.role === "admin",
    finance = admin || user.role === "finance",
    editor = admin || user.role === "editor";
  if (path === "request") {
    const r = z
      .object({
        item: z.enum([
          "tiny",
          "yurts",
          "workshop",
          "community",
          "herbs",
          "teas",
        ]),
        quantity: positive.max(20),
        requested: z.iso.date(),
      })
      .strict()
      .parse(b);
    requireThat(r.requested >= new Date().toISOString().slice(0, 10));
    return audited(db, user, path, r.item, async (tx) => {
      await tx.query(
        "insert into requests(owner,item,quantity,requested) values($1,$2,$3,$4)",
        [user.id, r.item, r.quantity, r.requested],
      );
    });
  }
  if (path === "review" && admin) {
    const status = z.enum(["review", "closed"]).parse(b.status);
    return audited(db, user, path, positive.parse(b.id), async (tx) => {
      requireThat(
        (
          await rows(
            tx,
            "update requests set status=$1 where id=$2 returning id",
            [status, b.id],
          )
        ).length,
      );
    });
  }
  if (path === "history")
    return {
      purchases: await purchases(db, user.id),
      requests: await rows(
        db,
        "select * from requests where owner=$1 order by created desc",
        [user.id],
      ),
      payments: await rows(
        db,
        "select p.*,d.campaign,d.frequency,d.active from donations d join payments p on d.id=p.donation where owner=$1 order by p.created desc",
        [user.id],
      ),
      documents: ["investor", "admin"].includes(user.role)
        ? await rows(db, "select id,title from documents where owner=$1", [
            user.id,
          ])
        : [],
    };
  if (path === "preferences") {
    const p = z
      .object({
        updates: z.boolean(),
        withdraw: z.boolean(),
        erase: z.boolean(),
      })
      .strict()
      .parse(b);
    return audited(db, user, path, user.id, async (tx) => {
      await tx.query(
        "update profiles set updates=$2,changed=now(),erase_requested=case when $3 then now() else erase_requested end where id=$1",
        [user.id, p.updates && !p.erase, p.erase],
      );
      if (p.withdraw || p.erase)
        await tx.query("update donations set recognition=null where owner=$1", [
          user.id,
        ]);
    });
  }
  if (path === "document") {
    requireThat(user.role === "investor" || admin, 403);
    const [doc] = await rows(
      db,
      "select object_key from documents where id=$1 and owner=$2",
      [positive.parse(b.id), user.id],
    );
    requireThat(
      doc && env.SUPABASE_SERVICE_KEY && /^[\w-]+\.pdf$/.test(doc.object_key),
      403,
    );
    const base = env.SUPABASE_URL + "/storage/v1";
    const r = await fetch(base + "/object/sign/investors/" + doc.object_key, {
      method: "POST",
      headers: {
        authorization: "Bearer " + env.SUPABASE_SERVICE_KEY,
        apikey: env.SUPABASE_SERVICE_KEY,
        "content-type": "application/json",
      },
      body: JSON.stringify({ expiresIn: 60 }),
    });
    requireThat(r.ok, 403);
    const { signedURL } = await r.json();
    return audited(db, user, path, b.id, () => ({ url: base + signedURL }));
  }
  if (path === "portal") {
    const [d] = await rows(
      db,
      "select customer from donations where id=$1 and owner=$2",
      [z.uuid().parse(b.id), user.id],
    );
    requireThat(d?.customer && stripe, 403);
    const portal = await stripe.billingPortal.sessions.create({
      customer: d.customer,
      return_url: origin + "/#account",
    });
    return { url: portal.url };
  }
  if (path === "dashboard") {
    requireThat(editor || finance, 403);
    return audited(db, user, path, "report", async (tx) => ({
      campaigns: await rows(tx, metrics),
      ...(finance
        ? {
            payments: await rows(
              tx,
              "select p.*,d.owner,d.campaign,d.frequency from payments p join donations d on d.id=p.donation order by p.created desc",
            ),
            failures: await rows(
              tx,
              "select id,campaign,failed_at from donations where failed_at is not null",
            ),
            recurring: await rows(
              tx,
              "select id,campaign,amount from donations where active",
            ),
            refunds: await rows(
              tx,
              "select * from refunds order by created desc",
            ),
            events: await rows(
              tx,
              "select * from events order by created desc limit 200",
            ),
          }
        : {}),
      ...(admin
        ? {
            purchases: await purchases(tx, null),
            offers: await catalogue(tx, true),
            requests: await rows(
              tx,
              "select * from requests order by created desc",
            ),
            observations: await rows(
              tx,
              "select * from observations order by measured desc limit 100",
            ),
            leads: await rows(tx, "select * from leads order by id desc"),
            profiles: await rows(tx, "select * from profiles"),
            audit: await rows(
              tx,
              "select * from audit order by created desc limit 200",
            ),
          }
        : {}),
    }));
  }
  if (path === "campaign" && editor) {
    const { target, published, ...content } = campaign.parse(b);
    return audited(db, user, path, b.id, (tx) =>
      tx
        .query(
          "insert into campaigns(id,content,target,published) values($1,$2,$3,$4) on conflict(id) do update set content=excluded.content,target=excluded.target,published=excluded.published",
          [b.id, JSON.stringify(content), target, published],
        )
        .then(() => null),
    );
  }
  if (path === "allocation" && finance) {
    const a = z
      .object({ campaign: slug, amount: positive, note: bilingual })
      .strict()
      .parse(b);
    return audited(db, user, path, a.campaign, async (tx) => {
      await tx.query("select id from campaigns where id=$1 for update", [
        a.campaign,
      ]);
      const c = (await rows(tx, metrics)).find((c) => c.id === a.campaign);
      requireThat(
        c && c.allocations.reduce((n, x) => n + x.amount, a.amount) <= c.raised,
        409,
      );
      await tx.query(
        "insert into allocations(campaign,amount,note) values($1,$2,$3)",
        [a.campaign, a.amount, JSON.stringify(a.note)],
      );
    });
  }
  if (path === "lead-status" && admin) {
    const s = z.enum(["new", "contacted", "closed"]).parse(b.status);
    return audited(db, user, path, positive.parse(b.id), async (tx) => {
      requireThat(
        (
          await rows(
            tx,
            "update leads set status=$2 where id=$1 returning id",
            [b.id, s],
          )
        ).length,
      );
    });
  }
  if (["refund", "reconcile"].includes(path) && finance && stripe) {
    const [p] = await rows(
      db,
      "select p.*,d.subscription from payments p join donations d on d.id=p.donation where p.id=$1",
      [text.parse(b.id)],
    );
    requireThat(p, 404);
    return audited(db, user, path, p.id, async (tx) => {
      if (path === "reconcile")
        await reconcile(tx, stripe, p.id, p.donation, p.subscription);
      else {
        requireThat(p.refunded === 0, 409);
        const r = await stripe.refunds.create(
          { payment_intent: p.id },
          { idempotencyKey: "full-" + p.id },
        );
        await tx.query(
          "insert into refunds values($1,$2,$3,$4) on conflict do nothing",
          [r.id, p.id, r.amount, r.status],
        );
      }
    });
  }
  requireThat(false, 403);
}
