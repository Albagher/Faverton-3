import { postgres } from "./db.js";
const env = process.env;
if (
  !env.DATABASE_URL ||
  env.FUNDRAISING_MODE !== "sandbox" ||
  env.VERCEL_ENV === "production"
)
  throw Error("Sandbox only");
const db = postgres(env.DATABASE_URL);
try {
  await db.query("delete from sessions where expires<=now()");
  await db.query(
    "delete from requests where created<now()-interval '12 months'",
  );
  await db.query("delete from limits where created<now()-interval '1 day'");
  await db.query(
    "delete from leads where consent_at<now()-interval '12 months'",
  );
  await db.query(
    "delete from notifications where sent<now()-interval '30 days'",
  );
  await db.query(
    "update donations set recognition=null where owner is null and consent_at<now()-interval '12 months'",
  );
  const { rows } = await db.query(
    "select n.*,d.lang,p.amount from notifications n join payments p on p.id=n.payment join donations d on d.id=p.donation where sent is null order by p.created limit 50",
  );
  for (const n of rows) {
    if (
      !env.RESEND_API_KEY ||
      !env.EMAIL_FROM ||
      n.email !== env.TEST_RECIPIENT
    )
      continue;
    const subject =
      n.lang === "fr"
        ? "Confirmation de paiement test · aucun reçu fiscal"
        : "Test payment confirmation · no tax receipt";
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + env.RESEND_API_KEY,
        "Content-Type": "application/json",
        "Idempotency-Key": n.payment,
      },
      body: JSON.stringify({
        from: env.EMAIL_FROM,
        to: [n.email],
        subject,
        text:
          subject + "\nEUR " + (n.amount / 100).toFixed(2) + "\n" + n.payment,
      }),
    });
    if (r.ok)
      await db.query("update notifications set sent=now() where payment=$1", [
        n.payment,
      ]);
  }
} finally {
  await db.close();
}
