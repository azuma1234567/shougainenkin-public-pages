// node scripts/verify-app-store-click.mjs http://localhost:3200
// /app と /kizuki の App Store ボタンを実際に押し、アプリごとに正しいイベント名と app_id が送られることを確かめる。
// gtag.js は本物を動かすが、GA4 への送信はブラウザの中で止める(route で 204 を返し、収集ホストも 127.0.0.1 へ向ける)。
// App Store のページも開かない。仕組みは scripts/prelaunch-check.mjs の B-12 と同じ。
import assert from "node:assert/strict";
import { chromium } from "playwright";

const origin = (process.argv[2] ?? process.env.VERIFY_ORIGIN ?? "http://localhost:3200").replace(/\/$/, "");
const APP_STORE_EVENTS = ["app_store_click", "kokoro_app_store_click"];
const CASES = [
  { path: "/app", event: "app_store_click", appId: "6790402509" },
  { path: "/kizuki", event: "kokoro_app_store_click", appId: "6845470737", href: "https://apps.apple.com/app/apple-store/id6845470737?pt=129162943&ct=site_kizuki&mt=8" },
];

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH,
  args: ["--host-resolver-rules=MAP *.google-analytics.com 127.0.0.1, MAP google-analytics.com 127.0.0.1, MAP *.analytics.google.com 127.0.0.1, MAP analytics.google.com 127.0.0.1"],
});

/* App Store のボタンを全部1回ずつ押し、dataLayer に積まれたイベントと、GA4 へ送ろうとした中身を返す。 */
async function clickBadges(path, { automated = false } = {}) {
  const context = await browser.newContext({ viewport: { width: 375, height: 812 } });
  if (!automated) await context.addInitScript(() => Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false, configurable: true }));
  const sent = [];
  await context.route(/(google-analytics\.com|analytics\.google\.com)\/|\/g\/collect/, (route) => {
    const request = route.request();
    const query = new URL(request.url()).searchParams;
    /* 1通に複数のイベントをまとめるときは、本文に1行ずつ入る */
    for (const line of (request.postData() || "").split("\n")) {
      const params = new URLSearchParams([...query, ...new URLSearchParams(line)]);
      sent.push({ event: params.get("en"), appId: params.get("ep.app_id") ?? params.get("epn.app_id"), linkUrl: params.get("ep.link_url") });
    }
    return route.fulfill({ status: 204, body: "" });
  });
  await context.route(/^https:\/\/apps\.apple\.com\//, (route) => route.abort());
  const page = await context.newPage();
  await page.goto(origin + path, { waitUntil: "networkidle" });
  if (!automated) await page.waitForFunction(() => (window.dataLayer ?? []).some((e) => e?.[0] === "event" && e[1] === "page_view"), null, { timeout: 15000 });
  const badges = page.locator("a.app-store-badge-link");
  const count = await badges.count();
  for (let i = 0; i < count; i += 1) {
    const popup = context.waitForEvent("page");
    await badges.nth(i).click();
    await (await popup).close();
  }
  await page.waitForTimeout(6000); // GA4 はイベントをためてから送る
  const events = await page.evaluate((names) => (window.dataLayer ?? [])
    .filter((e) => e?.[0] === "event" && names.includes(e[1]))
    .map((e) => ({ event: e[1], params: { ...e[2], event_callback: typeof e[2].event_callback } })), APP_STORE_EVENTS);
  await context.close();
  return { count, events, sent: sent.filter((item) => APP_STORE_EVENTS.includes(item.event)) };
}

try {
  const shapes = [];
  for (const { path, event, appId, href } of CASES) {
    const { count, events, sent } = await clickBadges(path);
    assert.ok(count > 0, `${path}: App Store のボタンが無い`);
    assert.equal(events.length, count, `${path}: 押した回数と送った回数`);
    for (const item of events) {
      assert.equal(item.event, event, `${path}: イベント名`);
      assert.equal(item.params.app_id, appId, `${path}: app_id`);
      assert.equal(item.params.transport_type, "beacon");
      if (href) assert.equal(item.params.link_url, href, `${path}: リンク先`);
      shapes.push(Object.keys(item.params).sort().join(","));
    }
    assert.equal(sent.length, count, `${path}: GA4 へ送ろうとした回数`);
    for (const item of sent) {
      assert.equal(item.event, event, `${path}: GA4 へ送るイベント名`);
      assert.equal(item.appId, appId, `${path}: GA4 へ送る app_id`);
    }
    console.log(`○ ${path}: ボタン${count}個 → ${event} (app_id: ${appId}) / GA4 への送信 ${sent.length}件 / ${events[0].params.link_url}`);
  }
  assert.equal(new Set(shapes).size, 1, "2つのイベントのパラメータの種類が同じ");
  console.log(`○ 2つのイベントのパラメータの種類が同じ: ${shapes[0]}`);
  const automated = await clickBadges("/kizuki", { automated: true });
  assert.equal(automated.events.length + automated.sent.length, 0);
  console.log("○ 自動ブラウザ(navigator.webdriver = true)では送らない");
} finally {
  await browser.close();
}
