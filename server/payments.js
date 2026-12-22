import Stripe from "stripe";
import { z } from "zod";
export function requireThat(ok, status = 400) {
  if (!ok) throw Object.assign(Error("Rejected"), { status });
}
export function provider(env) {
  if (
    !env.STRIPE_SECRET_KEY?.startsWith("sk_test_") ||
    !env.STRIPE_WEBHOOK_SECRET?.startsWith("whsec_") ||
    env.VERCEL_ENV === "production"
  )
    return null;
  return new Stripe(env.STRIPE_SECRET_KEY, {
    maxNetworkRetries: 1,
    timeout: 6000,
  });
}
const gift = z
  .object({
    key: z.uuid(),
    campaign: z.string().max(64),
    amount: z.int().min(100).max(1000000),
    frequency: z.enum(["once", "monthly"]),
    lang: z.enum(["en", "fr"]),
    consent: z.literal("on"),
    recognize: z.literal("on").optional(),
    name: z.string().trim().min(1).max(60).optional(),
  })
  .strict();
export async function checkout({ db, stripe, origin, user }, body) {
  requireThat(stripe, 503);
  const { key, campaign, frequency, amount, lang, name, recognize } =
    gift.parse(body);
  requireThat(!recognize || (name && user));
  const owner = user?.id || null;
  const {
    rows: [c],
  } = await db.query("select content from campaigns where id=$1", [campaign]);
  requireThat(c);
  const { rows } = await db.query(
    "insert into donations(id,campaign,frequency,amount,owner,lang,recognition) values($1,$2,$3,$4,$5,$6,$7) on conflict do nothing returning id",
    [key, campaign, frequency, amount, owner, lang, recognize ? name : null],
  );
  if (!rows.length) {
    const {
      rows: [prior],
    } = await db.query("select * from donations where id=$1", [key]);
    requireThat(
      prior.owner === owner &&
        prior.amount === amount &&
        prior.campaign === campaign &&
        prior.frequency === frequency &&
        prior.lang === lang &&
        prior.recognition === (recognize ? name : null),
      409,
    );
    if (prior.checkout) {
      const session = await stripe.checkout.sessions.retrieve(prior.checkout);
      requireThat(
        session.status === "open" &&
          session.livemode === false &&
          new URL(session.url).origin === "https://checkout.stripe.com",
        409,
      );
      return { url: session.url, receipt: session.id };
    }
  }
  const monthly = frequency === "monthly",
    metadata = { faverton: key };
  const session = await stripe.checkout.sessions.create(
    {
      locale: lang,
      mode: monthly ? "subscription" : "payment",
      metadata,
      ...(monthly
        ? { subscription_data: { metadata } }
        : { payment_intent_data: { metadata } }),
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "eur",
            unit_amount: amount,
            product_data: { name: c.content[lang] },
            ...(monthly ? { recurring: { interval: "month" } } : {}),
          },
        },
      ],
      success_url: origin + "/#thanks/" + campaign,
      cancel_url: origin + "/#donate/" + campaign,
    },
    { idempotencyKey: "gift-" + key },
  );
  requireThat(
    session.livemode === false &&
      new URL(session.url).origin === "https://checkout.stripe.com",
  );
  await db.query("update donations set checkout=$2 where id=$1", [
    key,
    session.id,
  ]);
  return { url: session.url, receipt: session.id };
}
export async function reconcile(
  db,
  stripe,
  intent,
  donation,
  subscription = null,
) {
  const pi = await stripe.paymentIntents.retrieve(intent, {
    expand: ["latest_charge"],
  });
  const charge = pi.latest_charge;
  requireThat(
    pi.livemode === false &&
      pi.currency === "eur" &&
      pi.status === "succeeded" &&
      charge.paid &&
      charge.captured,
  );
  const {
    rows: [d],
  } = await db.query("select * from donations where id=$1 for update", [
    donation,
  ]);
  requireThat(
    d &&
      pi.amount_received === d.amount &&
      (subscription
        ? d.frequency === "monthly" &&
          (!d.subscription || d.subscription === subscription)
        : d.frequency === "once" && pi.metadata.faverton === d.id),
  );
  if (subscription)
    await db.query(
      "update donations set customer=$2,subscription=$3,active=not closed where id=$1",
      [d.id, pi.customer, subscription],
    );
  const { rows } = await db.query(
    "insert into payments(id,donation,amount,refunded) values($1,$2,$3,$4) on conflict(id) do update set refunded=greatest(payments.refunded,excluded.refunded) where payments.donation=excluded.donation returning id",
    [pi.id, d.id, d.amount, charge.amount_refunded],
  );
  requireThat(rows.length === 1);
  const email = charge.billing_details?.email || pi.receipt_email;
  if (email)
    await db.query(
      "insert into notifications(payment,email) values($1,$2) on conflict do nothing",
      [pi.id, email],
    );
}
export async function webhook({ db, stripe, env }, raw, signature) {
  requireThat(stripe, 503);
  let event;
  try {
    event = stripe.webhooks.constructEvent(
      raw,
      signature,
      env.STRIPE_WEBHOOK_SECRET,
    );
  } catch {
    requireThat(false);
  }
  requireThat(event.livemode === false);
  const o = event.data.object;
  return db.transaction(async (tx) => {
    const { rows } = await tx.query(
      "insert into events values($1,$2,$3) on conflict do nothing returning id",
      [event.id, event.type, o.id],
    );
    if (!rows.length) return { duplicate: true };
    if (
      ["payment_intent.payment_failed", "invoice.payment_failed"].includes(
        event.type,
      )
    ) {
      const failed =
        o.metadata?.faverton ||
        o.parent?.subscription_details?.metadata?.faverton;
      if (failed)
        await tx.query("update donations set failed_at=now() where id=$1", [
          failed,
        ]);
    }
    if (event.type === "payment_intent.succeeded" && o.metadata?.faverton)
      await reconcile(tx, stripe, o.id, o.metadata.faverton);
    if (event.type === "invoice.paid") {
      const sub = o.parent?.subscription_details;
      if (sub?.metadata?.faverton) {
        const payments = await stripe.invoicePayments.list({
          invoice: o.id,
          status: "paid",
        });
        const intent = payments.data[0]?.payment.payment_intent;
        requireThat(intent && payments.data.length === 1);
        await reconcile(
          tx,
          stripe,
          intent,
          sub.metadata.faverton,
          sub.subscription,
        );
      }
    }
    if (event.type === "customer.subscription.deleted" && o.metadata?.faverton)
      await tx.query(
        "update donations set active=false,closed=true where id=$1",
        [o.metadata.faverton],
      );
    if (
      ["refund.created", "refund.updated", "refund.failed"].includes(event.type)
    ) {
      const r = await stripe.refunds.retrieve(o.id);
      const {
        rows: [p],
      } = await tx.query("select * from payments where id=$1", [
        r.payment_intent,
      ]);
      requireThat(p, 409);
      await tx.query(
        "insert into refunds values($1,$2,$3,$4) on conflict(id) do update set status=excluded.status",
        [r.id, p.id, r.amount, r.status],
      );
      const charge = await stripe.charges.retrieve(r.charge);
      requireThat(charge.payment_intent === p.id && !charge.livemode);
      await tx.query("update payments set refunded=$2 where id=$1", [
        p.id,
        charge.amount_refunded,
      ]);
    }
    return { received: true };
  });
}
