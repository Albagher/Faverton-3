// Export only the repository migrations and public seed definitions.
// This command never reads a connection string or connects to a hosted database.
import pg from "pg";
import { PGlite } from "@electric-sql/pglite";
import { migrate } from "../server/db.js";
import assert from "node:assert/strict";

const statements = [
  "-- Faverton sandbox. Run once in a NEW, empty project. Existing Faverton schemas use npm run migrate.",
  "begin;",
  "set local search_path = public, pg_catalog;",
  "set local standard_conforming_strings=on;",
  "create table faverton_migrations(version integer primary key);",
];
// The fresh-install guard above aborts the transaction on an existing installation.
await migrate({
  transaction: (run) =>
    run({
      exec(sql) {
        statements.push(sql);
      },
      query(sql, args = []) {
        if (sql.startsWith("create table if not exists faverton_migrations"))
          return { rows: [] };
        const statement = sql.replace(/\$(\d+)/g, (_, n) => {
          const value = args[Number(n) - 1];
          assert(["number", "string"].includes(typeof value));
          return pg.escapeLiteral(String(value));
        });
        statements.push(statement + ";");
        return { rows: [{}] };
      },
    }),
});
statements.push("commit;");
const sql = statements.join("\n");
const db = new PGlite();
try {
  await db.exec("create role anon; create role authenticated;");
  await db.exec(sql);
  for (const [table, count] of Object.entries({
    faverton_migrations: 4,
    nodes: 48,
    relationships: 118,
    facilities: 10,
    campaigns: 13,
    profiles: 0,
    sessions: 0,
  })) {
    const result = await db.query("select count(*)::int as n from " + table);
    assert.equal(result.rows[0].n, count);
  }
  await assert.rejects(db.exec(sql), { code: "42P07" });
  await db.exec("rollback;");
  process.stdout.write(sql + "\n");
} finally {
  await db.close();
}
