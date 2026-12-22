import { postgres, migrate } from "./db.js";
if (!process.env.DATABASE_URL) throw Error("DATABASE_URL required");
const db = postgres(process.env.DATABASE_URL);
try {
  await migrate(db);
} finally {
  await db.close();
}
