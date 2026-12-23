import { randomBytes, createHash } from "node:crypto";
import { requireThat } from "./payments.js";
const digest = (token) => createHash("sha256").update(token).digest("hex");
export async function session(db, req, res, origin, path, user) {
  const secure = origin.startsWith("https://");
  const name = secure ? "__Host-faverton" : "faverton_local";
  const value = req.headers.cookie
    ?.split(/;\s*/)
    .find((c) => c.startsWith(name + "="))
    ?.slice(name.length + 1);
  const cookie = (v, age) =>
    res.setHeader(
      "Set-Cookie",
      name +
        "=" +
        v +
        "; HttpOnly; SameSite=Lax; Path=/; Max-Age=" +
        age +
        (secure ? "; Secure" : ""),
    );
  if (path === "logout" || path === "login") {
    if (path === "login") requireThat(user, 401);
    const token = randomBytes(32).toString("hex");
    await db.transaction(async (tx) => {
      if (value)
        await tx.query("delete from sessions where digest=$1", [digest(value)]);
      if (path === "login")
        await tx.query("insert into sessions(digest,owner) values($1,$2)", [
          digest(token),
          user.id,
        ]);
    });
    cookie(user && path === "login" ? token : "", path === "login" ? 1800 : 0);
    return user;
  }
  if (user || !value) return user;
  const {
    rows: [profile],
  } = await db.query(
    "select p.* from profiles p join sessions s on p.id=s.owner where s.digest=$1 and s.expires>now() and not p.suspended",
    [digest(value)],
  );
  if (!profile) cookie("", 0);
  return profile || null;
}
