import { createServer } from "node:http";
import { handler } from "./http.js";
import { postgres, migrate } from "./db.js";
const env = process.env;
let db;
if (env.DATABASE_URL) db = postgres(env.DATABASE_URL);
else {
  const { PGlite } = await import("@electric-sql/pglite");
  db = new PGlite();
  await migrate(db);
}
createServer(handler(db, env)).listen(4242, "127.0.0.1");
