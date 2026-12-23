import { session } from "./sessions.js";
import { createHash } from "node:crypto";
import { ZodError } from "zod";
import { identity, emailAuth } from "./auth.js";
import { service } from "./service.js";
import { provider, webhook, requireThat } from "./payments.js";
export function handler(db, env, stripe = provider(env)) {
  return async (req, res) => {
    res.setHeader("Cache-Control", "private, no-store");
    res.setHeader("Content-Type", "application/json");
    res.setHeader("X-Content-Type-Options", "nosniff");
    try {
      const path = req.url.split("?")[0].split("/").pop();
      const origin = env.APP_ORIGIN;
      requireThat(
        origin &&
          db &&
          env.VERCEL_ENV !== "production" &&
          env.FUNDRAISING_MODE === "sandbox",
        503,
      );
      const post = req.method === "POST";
      requireThat(
        ["public", "history", "dashboard", "session"].includes(path)
          ? req.method === "GET"
          : post,
        405,
      );
      if (post && path !== "webhook")
        requireThat(
          req.headers.origin === origin &&
            req.headers["content-type"]?.split(";")[0] === "application/json",
          403,
        );
      let size = 0,
        chunks = [];
      for await (const chunk of req) {
        size += chunk.length;
        requireThat(size <= (path === "webhook" ? 1048576 : 24000), 413);
        chunks.push(chunk);
      }
      const raw = Buffer.concat(chunks);
      const ctx = { db, env, stripe, origin };
      if (path === "webhook")
        return res.end(
          JSON.stringify(
            await webhook(ctx, raw, req.headers["stripe-signature"]),
          ),
        );
      if (["leads", "checkout", "login", "otp", "place"].includes(path)) {
        const ip =
          (env.VERCEL ? req.headers["x-vercel-forwarded-for"] : null) ||
          req.socket.remoteAddress;
        const key = createHash("sha256")
          .update(ip + path + Math.floor(Date.now() / 600000))
          .digest("hex");
        const {
          rows: [r],
        } = await db.query(
          "insert into limits(bucket) values($1) on conflict(bucket) do update set hits=limits.hits+1 returning hits",
          [key],
        );
        requireThat(r.hits <= (path === "otp" ? 5 : 15), 429);
      }
      const body = post ? JSON.parse(raw.toString()) : {};
      let bearer = req.headers.authorization;
      if (path === "otp" || (path === "login" && !bearer)) {
        bearer = await emailAuth(env, path, body);
        if (path === "otp") return res.end(JSON.stringify({ ok: true }));
      }
      ctx.user = await identity(db, env, bearer);
      ctx.user = await session(db, req, res, origin, path, ctx.user);
      if (path === "session")
        return res.end(JSON.stringify({ user: ctx.user }));
      if (path === "login" || path === "logout")
        return res.end(JSON.stringify({ ok: true }));
      const result = await service(ctx, path, body);
      res.end(JSON.stringify(result));
    } catch (e) {
      res.statusCode =
        e.status ||
        (e instanceof ZodError || e instanceof SyntaxError || e.code === "23503"
          ? 400
          : 500);
      res.end(JSON.stringify({ error: res.statusCode }));
    }
  };
}
