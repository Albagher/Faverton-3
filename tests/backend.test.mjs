import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { PGlite } from "@electric-sql/pglite";
import { createServer } from "node:http";
import { migrate } from "../server/db.js";
import { service } from "../server/service.js";
import { handler } from "../server/http.js";
import { provider, webhook } from "../server/payments.js";
const db = new PGlite(),
  id = crypto.randomUUID(),
  origin = "http://localhost:5173";
const env = {
  STRIPE_SECRET_KEY: "sk_test_fixture",
  STRIPE_WEBHOOK_SECRET: "whsec_fixture",
  FUNDRAISING_MODE: "sandbox",
  APP_ORIGIN: origin,
};
const stripe = provider(env);
const admin = { id, role: "admin" },
  donor = { id: crypto.randomUUID(), role: "donor" };
const ctx = { db, env, user: admin, stripe, origin };
let base;
const server = createServer(handler(db, env, stripe));
const key = crypto.randomUUID();
const gift = {
  key,
  frequency: "once",
  amount: 2500,
  campaign: "farm",
  lang: "en",
  consent: "on",
};
let value = 2500;
stripe.checkout.sessions.retrieve = async () => ({ status: "complete" });
stripe.checkout.sessions.create = async (params) => {
  assert.equal(params.line_items[0].price_data.currency, "eur");
  return {
    id: "cs_" + params.metadata.faverton,
    url: "https://checkout.stripe.com/test",
    livemode: false,
  };
};
stripe.paymentIntents.retrieve = async (id) => ({
  id,
  livemode: false,
  currency: "eur",
  status: "succeeded",
  metadata: { faverton: key },
  customer: "cus_1",
  amount_received: value,
  latest_charge: {
    captured: true,
    paid: true,
    amount_refunded: 0,
    billing_details: { email: "test@example.com" },
  },
});
const event = (
  id,
  type = "payment_intent.succeeded",
  object = { id: "pi_test", metadata: { faverton: key } },
) => {
  const payload = JSON.stringify({
    id,
    type,
    livemode: false,
    data: { object },
  });
  return [
    payload,
    stripe.webhooks.generateTestHeaderString({
      payload,
      secret: env.STRIPE_WEBHOOK_SECRET,
    }),
  ];
};
before(async () => {
  await migrate(db);
  await migrate(db);
  await db.query(
    "insert into profiles(id,role) values($1,'admin'),($2,'donor')",
    [id, donor.id],
  );
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  base = "http://127.0.0.1:" + server.address().port + "/api/";
});
after(async () => {
  server.close();
  await db.close();
});
test("Graph and campaign integrity with no published numbers", async () => {
  for (const [table, n] of Object.entries({
    relationships: 118,
    nodes: 48,
    facilities: 10,
    campaigns: 13,
  }))
    assert.equal((await db.query("select * from " + table)).rows.length, n);
  const data = await (await fetch(base + "public")).json();
  assert.equal(data.campaigns[0].raised, undefined);
  assert.equal(
    provider({ ...env, STRIPE_SECRET_KEY: "sk_live_fixture" }),
    null,
  );
  assert.equal(provider({ ...env, VERCEL_ENV: "production" }), null);
});
test("Access isolation, lead separation and CSRF", async () => {
  assert.equal((await fetch(base + "dashboard")).status, 401);
  for (const path of [
    "dashboard",
    "refund",
    "allocation",
    "campaign",
    "lead-status",
    "document",
  ])
    await assert.rejects(service({ ...ctx, user: donor }, path, {}));
  const lead = {
    channel: "invest",
    campaign: "solar",
    name: "Test",
    email: "test@example.com",
    message: "test",
    meeting: "on",
    lang: "fr",
    consent: "on",
  };
  const post = (data, site) =>
    fetch(base + "leads", {
      method: "POST",
      headers: { origin: site, "content-type": "application/json" },
      body: JSON.stringify(data),
    });
  assert.equal((await post(lead, "https://wrong.example")).status, 403);
  assert.equal(
    (await post({ ...lead, channel: "sponsor" }, origin)).status,
    400,
  );
  assert.equal((await post(lead, origin)).status, 200);
  assert.equal((await service(ctx, "dashboard")).leads.length, 1);
});
test("Checkout, raw Stripe signatures, rollback, replay, ownership and publication", async () => {
  await assert.rejects(service(ctx, "checkout", { ...gift, amount: -10 }));
  await service(ctx, "checkout", gift);
  await assert.rejects(service(ctx, "checkout", gift));
  const [raw, sig] = event("evt_one");
  const send = (body) =>
    fetch(base + "webhook", {
      method: "POST",
      body,
      headers: { "stripe-signature": sig },
    });
  assert.equal((await send(raw + " ")).status, 400);
  value = 500;
  assert.equal((await send(raw)).status, 400);
  value = 2500;
  assert.equal((await send(raw)).status, 200);
  assert.equal((await (await send(raw)).json()).duplicate, true);
  await webhook(ctx, ...event("evt_two"));
  assert.equal((await service(ctx, "history")).payments.length, 1);
  assert.equal(
    (await service({ ...ctx, user: donor }, "history")).payments.length,
    0,
  );
  const note = { en: "Test", fr: "Essai" };
  await assert.rejects(
    service(ctx, "allocation", { campaign: "farm", amount: 2600, note }),
  );
  await service(ctx, "allocation", { campaign: "farm", amount: 500, note });
  const { nodes, ...c } = (await service(ctx, "dashboard")).campaigns[0]
    .content;
  await service(ctx, "campaign", {
    ...c,
    target: 10000,
    published: true,
    update: note,
  });
  assert.equal((await service(ctx, "public")).campaigns[0].raised, 2500);
});
test("Refund reconciliation and subscription lifecycle", async () => {
  stripe.refunds.retrieve = async (id) => ({
    id,
    payment_intent: "pi_test",
    charge: "ch_test",
    amount: 500,
    status: "succeeded",
  });
  stripe.charges.retrieve = async () => ({
    payment_intent: "pi_test",
    livemode: false,
    amount_refunded: 500,
  });
  await webhook(
    ctx,
    ...event("evt_refund", "refund.updated", { id: "re_test" }),
  );
  assert.equal((await service(ctx, "public")).campaigns[0].raised, 2000);
  const monthly = crypto.randomUUID();
  await service(ctx, "checkout", {
    ...gift,
    key: monthly,
    frequency: "monthly",
  });
  stripe.invoicePayments.list = async () => ({
    data: [{ payment: { payment_intent: "pi_month" } }],
  });
  await webhook(
    ctx,
    ...event("evt_month", "invoice.paid", {
      id: "in_1",
      parent: {
        subscription_details: {
          subscription: "sub_1",
          metadata: { faverton: monthly },
        },
      },
    }),
  );
  assert.equal((await service(ctx, "dashboard")).recurring.length, 1);
  await webhook(
    ctx,
    ...event("evt_stop", "customer.subscription.deleted", {
      id: "sub_1",
      metadata: { faverton: monthly },
    }),
  );
  assert.equal((await service(ctx, "dashboard")).recurring.length, 0);
});
test("Isolated hospitality and marketplace requests, with no automatic sale", async () => {
  const data = { item: "herbs", quantity: 2, requested: "2099-12-01" };
  await service({ ...ctx, user: donor }, "request", data);
  assert.equal((await service(ctx, "history")).requests.length, 0);
  const [r] = (await service(ctx, "dashboard")).requests;
  assert.equal(r.status, "pending");
  await assert.rejects(
    service({ ...ctx, user: donor }, "review", { id: r.id, status: "closed" }),
  );
  await service(ctx, "review", { id: r.id, status: "review" });
  assert.equal(
    (await service({ ...ctx, user: donor }, "history")).requests[0].status,
    "review",
  );
});
test("Failed transaction never increases proceeds", async () => {
  const before = (await service(ctx, "dashboard")).payments.length;
  await webhook(ctx, ...event("evt_failure", "payment_intent.payment_failed"));
  const report = await service(ctx, "dashboard");
  assert.equal(report.failures.length, 1);
  assert.equal(report.payments.length, before);
});
test("Privileged Supabase keys cannot become public configuration", async () => {
  const data = await service(
    {
      ...ctx,
      env: {
        SUPABASE_URL: "https://example.test",
        SUPABASE_ANON_KEY: "sb_secret_fixture",
      },
    },
    "public",
  );
  assert.equal(data.auth, null);
});
