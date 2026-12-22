import { postgres } from "../server/db.js";
import { handler } from "../server/http.js";
export const config = { api: { bodyParser: false } };
export default handler(
  process.env.DATABASE_URL ? postgres(process.env.DATABASE_URL) : null,
  process.env,
);
