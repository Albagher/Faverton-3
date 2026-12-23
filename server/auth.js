import { z } from "zod";
import { requireThat } from "./payments.js";
// Fail closed if a privileged key is accidentally configured as publishable.
export function publicAuth(env) {
  const key = env.SUPABASE_ANON_KEY,
    url = env.SUPABASE_URL;
  if (!key || !url || key === env.SUPABASE_SERVICE_KEY) return null;
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (
    parsed.origin !== url ||
    !(
      parsed.protocol === "https:" ||
      (parsed.protocol === "http:" &&
        ["127.0.0.1", "localhost"].includes(parsed.hostname))
    )
  )
    return null;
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
    redirect: "error",
    signal: AbortSignal.timeout(8000),
    headers: { authorization: token, apikey: env.SUPABASE_ANON_KEY },
  });
  requireThat(r.ok, 401);
  const account = await r.json();
  requireThat(account.email_confirmed_at && !account.is_anonymous, 401);
  const id = z.uuid().parse(account.id);
  await db.query("insert into profiles(id) values($1) on conflict do nothing", [
    id,
  ]);
  const {
    rows: [profile],
  } = await db.query("select * from profiles where id=$1", [id]);
  requireThat(!profile.suspended, 403);
  return profile;
}

const email = z.object({ email: z.string().trim().email().max(254) }).strict();
const verification = email
  .extend({
    token: z
      .string()
      .trim()
      .regex(/^\d{6,10}$/),
  })
  .strict();

// Keep Supabase refresh tokens out of the browser and the application database.
export async function emailAuth(env, path, body) {
  const config = publicAuth(env);
  requireThat(config, 503);
  const verify = path === "login";
  const data = verify
    ? { ...verification.parse(body), type: "email" }
    : { ...email.parse(body), create_user: true };
  const response = await fetch(
    config.url + "/auth/v1/" + (verify ? "verify" : "otp"),
    {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(8000),
      headers: { apikey: config.key, "Content-Type": "application/json" },
      body: JSON.stringify(data),
    },
  );
  if (response.status === 429) requireThat(false, 429);
  if (response.status >= 500) requireThat(false, 503);
  if (!verify) {
    // Do not distinguish registered addresses from unknown ones.
    requireThat(response.ok || [400, 422].includes(response.status), 503);
    return null;
  }
  requireThat(response.ok, 401);
  const result = await response.json();
  requireThat(
    typeof result.access_token === "string" && result.access_token.length > 0,
    401,
  );
  return "Bearer " + result.access_token;
}
