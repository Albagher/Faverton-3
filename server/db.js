import pg from "pg";
import { readFile } from "node:fs/promises";
import { nodes, edges, facilities, nodeId } from "../src/network.js";
import { campaigns } from "../src/campaigns.js";

export function postgres(url) {
  const pool = new pg.Pool({
    connectionString: url,
    max: 3,
    connectionTimeoutMillis: 5000,
  });
  return {
    query: pool.query.bind(pool),
    close: () => pool.end(),
    async transaction(run) {
      const client = await pool.connect();
      try {
        await client.query("begin");
        const result = await run(client);
        await client.query("commit");
        return result;
      } catch (e) {
        await client.query("rollback");
        throw e;
      } finally {
        client.release();
      }
    },
  };
}
export async function migrate(db) {
  const sql = await readFile(new URL("./001.sql", import.meta.url), "utf8");
  await db.transaction(async (tx) => {
    await tx.query(
      "create table if not exists faverton_migrations(version integer primary key)",
    );
    const { rows } = await tx.query(
      "insert into faverton_migrations values(1) on conflict do nothing returning version",
    );
    if (rows.length) {
      if (tx.exec) await tx.exec(sql);
      else await tx.query(sql);
    }
    const next = await tx.query(
      "insert into faverton_migrations values(2) on conflict do nothing returning version",
    );
    if (next.rows.length) {
      const sql2 = await readFile(
        new URL("./002.sql", import.meta.url),
        "utf8",
      );
      if (tx.exec) await tx.exec(sql2);
      else await tx.query(sql2);
    }
    for (const n of nodes)
      await tx.query(
        "insert into nodes values($1,$2) on conflict(id) do update set definition=excluded.definition",
        [n.id, JSON.stringify(n)],
      );
    for (const e of edges)
      await tx.query(
        "insert into relationships values($1,$2,$3,$4) on conflict(id) do update set definition=excluded.definition,source=excluded.source,target=excluded.target",
        [e.id, e.source, e.target, JSON.stringify(e)],
      );
    for (const f of facilities)
      await tx.query(
        "insert into facilities values($1,$2,$3) on conflict(id) do update set node=excluded.node,label=excluded.label",
        [f.id, nodeId(f.id), JSON.stringify(f.label)],
      );
    for (const c of campaigns)
      await tx.query(
        "insert into campaigns(id,content) values($1,$2) on conflict do nothing",
        [c.id, JSON.stringify(c)],
      );
  });
}
