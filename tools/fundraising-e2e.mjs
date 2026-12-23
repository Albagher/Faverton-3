import { chromium } from "playwright";
import { PGlite } from "@electric-sql/pglite";
import { createServer } from "node:http";
import { handler } from "../server/http.js";
import { provider } from "../server/payments.js";
import { migrate } from "../server/db.js";
import assert from "node:assert/strict";
const env = {
  STRIPE_SECRET_KEY: "sk_test_fixture",
  STRIPE_WEBHOOK_SECRET: "whsec_fixture",
  FUNDRAISING_MODE: "sandbox",
  APP_ORIGIN: "http://localhost:5173",
  SUPABASE_URL: "http://127.0.0.1:4243",
  SUPABASE_ANON_KEY: "sb_publishable_fixture",
};
const stripe = provider(env);
let params;
stripe.checkout.sessions.create = async (p) => {
  params = p;
  return {
    id: "cs_test_fixture123",
    livemode: false,
    url: "https://checkout.stripe.com/fixture",
  };
};
stripe.paymentIntents.retrieve = async (id) => ({
  id,
  amount_received: 5000,
  status: "succeeded",
  metadata: params.metadata,
  livemode: false,
  currency: "eur",
  latest_charge: { captured: true, paid: true, amount_refunded: 0 },
});
const db = new PGlite();
await migrate(db);
const id = crypto.randomUUID();
await db.query("insert into profiles(id,role) values($1,'admin')", [id]);
const memberId = crypto.randomUUID();
const auth = createServer(async (req, res) => {
  res.setHeader("content-type", "application/json");
  if (req.headers.apikey !== env.SUPABASE_ANON_KEY) {
    res.writeHead(401).end("{}");
    return;
  }
  if (req.url === "/auth/v1/user") {
    const u =
      req.headers.authorization === "Bearer fixture"
        ? id
        : req.headers.authorization === "Bearer member"
          ? memberId
          : null;
    if (!u) {
      res.writeHead(401).end("{}");
      return;
    }
    res.end(
      JSON.stringify({
        id: u,
        email_confirmed_at: "confirmed",
        user_metadata: { role: "admin" },
      }),
    );
    return;
  }
  let body = "";
  for await (const chunk of req) body += chunk;
  const input = JSON.parse(body);
  if (req.url === "/auth/v1/otp" && input.create_user === true) {
    res.end("{}");
    return;
  }
  if (
    req.url === "/auth/v1/verify" &&
    input.type === "email" &&
    input.token === "123456"
  ) {
    res.end(
      JSON.stringify({
        access_token:
          input.email === "user@example.test" ? "fixture" : "member",
        refresh_token: "unused",
      }),
    );
    return;
  }
  res.writeHead(403).end("{}");
}).listen(4243, "127.0.0.1");
const server = createServer(handler(db, env, stripe)).listen(4242, "127.0.0.1");
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  args: ["--disable-webgl", "--no-sandbox"],
});
try {
  const p = await b.newPage({ viewport: { width: 390, height: 840 } });
  p.setDefaultTimeout(10000);
  p.on("pageerror", (e) => {
    if (e.name !== "NoWebGL") throw e;
  });
  p.on("response", (r) => {
    if (r.status() >= 400) console.log(r.url(), r.status());
  });
  await p.route("https://checkout.stripe.com/**", (r) =>
    r.fulfill({ contentType: "text/html", body: "Test provider" }),
  );
  await p.goto(env.APP_ORIGIN);
  await p.locator(".openNet").click();
  await p.locator(".picker select").selectOption("solar");
  await p.locator(".net .give").click();
  const d = p.locator("dialog");
  const click = (name) => d.getByText(name, { exact: true }).click();
  assert.equal(await d.locator("select").first().inputValue(), "solar");
  await click("My account");
  await d.locator("[name=email]").fill("user@example.test");
  await click("Send sign-in code");
  await d.locator("[name=token]").fill("123456");
  await click("Sign in");
  await d.getByText("Sign out").waitFor();
  await d.locator(".fundTabs a").first().click();
  await click("€50");
  await d.locator("[name=consent]").check();
  await click("Secure test checkout");
  await p.waitForURL("https://checkout.stripe.com/fixture");
  assert.equal(params.line_items[0].price_data.unit_amount, 5000);
  const payload = JSON.stringify({
    id: "evt_browser",
    type: "payment_intent.succeeded",
    livemode: false,
    data: { object: { id: "pi_browser", metadata: params.metadata } },
  });
  const signature = stripe.webhooks.generateTestHeaderString({
    payload,
    secret: env.STRIPE_WEBHOOK_SECRET,
  });
  assert.equal(
    (
      await fetch("http://127.0.0.1:4242/api/webhook", {
        method: "POST",
        body: payload,
        headers: { "stripe-signature": signature },
      })
    ).status,
    200,
  );
  await p.goto(params.success_url);
  await d.getByText("Download guest confirmation").waitFor();
  await click("My account");
  await d.getByText("Sign out").waitFor();
  await d.locator("[name=displayName]").fill("Demo");
  await click("Save profile");
  await d.getByText("Saved", { exact: true }).waitFor();
  await Promise.all([
    p.waitForEvent("download"),
    click("Download confirmation"),
  ]);
  await click("Administration");
  await d.getByText(/Net funds.*50/).waitFor();
  await Promise.all([p.waitForEvent("download"), click("CSV · EUR cents")]);
  await click("Inventory and calendar");

  const create = async (kind, code) => {
    await d.locator("select[name=kind]").selectOption(kind);
    if (kind === "service") {
      await d.locator("[name=starts]").fill("2099-01-02T10:00");
      await d.locator("[name=ends]").fill("2099-01-02T11:00");
    }
    for (const [k, v] of Object.entries({
      code,
      en: code,
      fr: code,
      price: "5",
      available: "2",
    }))
      await d.locator("form:has(input[name=code]) [name=" + k + "]").fill(v);
    await d.locator("form:has(input[name=code]) [name=listed]").check();
    await click("Create listing");
    await d
      .locator("summary")
      .filter({ hasText: code + " · 2" })
      .waitFor();
  };
  await create("product", "mint");
  await create("service", "classroom");
  await click("Farm shop");
  await d.locator(".market select").selectOption("2");
  await click("Submit order");
  await d.getByText(/Submitted for review/).waitFor();
  await click("Bookings");
  await d.locator(".market select").selectOption("1");
  await d.getByRole("button", { name: /Book ·/ }).click();
  await d.getByText(/Submitted for review/).waitFor();
  await click("My account");
  await click("Bookings and orders (2)");
  assert.equal(await d.locator("[name=displayName]").inputValue(), "Demo");
  await click("Administration");
  await click("Bookings and orders (2)");
  await d.getByRole("button", { name: "Confirm", exact: true }).first().click();
  await d.getByText(/Confirmed ·/).waitFor();
  await click("Investors");
  await d.locator(".fundTabs a").nth(2).click();
  await d.locator("[name=name]").fill("Test");
  await d.locator("[name=email]").fill("user@example.test");
  await d.locator("[name=message]").fill("Meeting");
  await d.locator("[name=consent]").check();
  await click("Send inquiry");
  await d.getByText("Request recorded.").waitFor();
  await click("My account");
  await click("Sign out");
  await d.getByText("Send sign-in code").waitFor();
  assert.equal(
    (await p.request.get(env.APP_ORIGIN + "/api/dashboard")).status(),
    401,
  );
  await p.goto(env.APP_ORIGIN + "/#admin");
  const history = await p.request.get(env.APP_ORIGIN + "/api/history");
  assert.equal(history.status(), 401);
  let dashboardRequests = 0;
  p.on("request", (req) => {
    if (req.url().endsWith("/api/dashboard")) dashboardRequests++;
  });
  await d.locator("[name=email]").fill("member@example.test");
  await click("Send sign-in code");
  await d.locator("[name=token]").fill("000000");
  await click("Sign in");
  await d.getByText(/Sign-in failed/).waitFor();
  assert.equal(
    (await p.request.get(env.APP_ORIGIN + "/api/history")).status(),
    401,
  );
  await d.locator("[name=token]").fill("123456");
  await click("Sign in");
  await d.getByText(/Staff access required/).waitFor();
  assert.equal(dashboardRequests, 0);
  assert.equal(
    (await p.request.get(env.APP_ORIGIN + "/api/dashboard")).status(),
    403,
  );
  const { user } = await (
    await p.request.get(env.APP_ORIGIN + "/api/session")
  ).json();
  assert.equal(user.role, "donor");
  assert.equal(user.id, memberId);
  const sessionCookie = (await p.context().cookies()).find(
    (c) => c.name === "faverton_local",
  );
  assert(sessionCookie.httpOnly);
  await click("Open my account");
  await d.locator("[name=displayName]").waitFor();
  await db.query("update profiles set suspended=true where id=$1", [memberId]);
  await p.evaluate(() => window.dispatchEvent(new Event("focus")));
  await d.getByText("Send sign-in code").waitFor();
  assert.equal(await d.locator("[name=displayName]").count(), 0);
  console.log(
    "PASS direct route, invalid OTP, member isolation, HttpOnly cookie and suspended account",
  );
  console.log(
    "PASS profile, cookie session, inventory, basket, calendar, booking, confirmation and logout",
  );
  console.log(
    "PASS facility, OTP, checkout, signed webhook, history, downloads, admin report and investor lead",
  );
} finally {
  await b.close();
  server.close();
  auth.close();
  await db.close();
}
