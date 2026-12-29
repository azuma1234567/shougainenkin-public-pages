// 海外のボットを GA4 で数えない仕組み(lib/analytics-wait.ts・components/Analytics.tsx)の検査。
//   npm run verify:kaigai -- http://localhost:3000
// 本物の gtag.js を動かし、GA4 へ送ろうとした中身を手元で受けて見る(外へは1通も出さない。scripts/verify-naibu/machi.mjs)。
import { chromium } from "playwright";
import { machi, SITE } from "./verify-naibu/machi.mjs";
import { each, seki } from "./lib/seki.mjs";

const origin = (process.argv[2] ?? process.env.VERIFY_ORIGIN ?? "http://localhost:3000").replace(/\/$/, "");
const KIJI = "/columns/fushikyuu-shinsa-seikyu", LANDING = `${SITE}${KIJI}?utm_source=kensa`, REFERRER = "https://www.example.com/";
const TOKYO = "Asia/Tokyo", CHICAGO = "America/Chicago";
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
let good = 0; const bad = [];
const ok = (name, yes, detail = "") => { if (yes) good += 1; else { bad.push(name); console.log(`× ${name} ${detail}`); } };
const same = (name, got, want) => ok(name, JSON.stringify(got) === JSON.stringify(want), `\n   出た: ${JSON.stringify(got)}\n   正しい: ${JSON.stringify(want)}`);
const views = (hits) => hits.filter((h) => h.en === "page_view").map((h) => [h.dl, h.dr ?? ""]);
/* 時間帯の名前と、時差の数が、送ったものに入っていないか */
const zoneFree = (hits) => !/Chicago|Tokyo|America(%2F|\/)|Asia(%2F|\/)/i.test(JSON.stringify(hits));

/* 1つの場合 = 新しいブラウザの中身と、新しい「街」。town.state.hits が GA4 へ送ろうとしたもの */
async function open(browser, { zone, init, url = LANDING, denied = false, naibu = false }) {
  const town = await machi(origin);
  const context = await browser.newContext({ timezoneId: zone, locale: "ja-JP", viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true, ignoreHTTPSErrors: true, proxy: { server: `http://127.0.0.1:${town.port}` } });
  /* すり抜けてくるボットと同じく、navigator.webdriver を false に見せる */
  await context.addInitScript(() => Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false, configurable: true }));
  if (denied) await context.addInitScript(() => localStorage.setItem("analytics-consent-v1", "denied"));
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  if (naibu) await page.goto(`${SITE}/naibu/on`);
  await page.goto(url, { waitUntil: "load", referer: REFERRER });
  /* 計測の準備(window.gtag を作り、操作を待ちはじめる)ができるまで待つ。それより前の操作は、サイトがまだ受け取れない。止めている人は作られないので待たない */
  const ready = () => page.waitForFunction(() => typeof window.gtag === "function", null, { timeout: 20000 });
  if (denied) await sleep(3000); else await ready();
  const google = () => town.state.google.filter((u) => /tagmanager|analytics|\/g\/collect/.test(u));
  return { town, page, ready, google, hits: town.state.hits, close: async () => { await context.close(); town.close(); } };
}
/* 触らずに、下まで動かす(スクリプトでの移動。操作ではない) */
const autoScroll = (page) => page.evaluate(async () => { for (let i = 0; i < 12; i += 1) { scrollBy({ top: 900, behavior: "instant" }); await new Promise((d) => setTimeout(d, 150)); } });
const tapBlank = (page) => page.locator("h1").first().tap();
const SENT = 9000; /* gtag.js を読み、GA4 がためたイベントを送り終わるまで */

const cases = {
  "日本・操作なし": async (b) => {
    const t = await open(b, { zone: TOKYO }); await sleep(SENT);
    same("日本・操作なし: page_view が1回、住所と参照元が正しい", views(t.hits), [[LANDING, REFERRER]]);
    ok("日本: 時間帯を送らない", zoneFree(t.hits)); return t;
  },
  "シカゴ・操作なし": async (b) => {
    const t = await open(b, { zone: CHICAGO }); await autoScroll(t.page); await sleep(SENT + 6000);
    same("シカゴ・操作なし(スクリプトで下まで動かしても): GA4 への通信が0回", [t.hits.length, t.google()], [0, []]);
    ok("シカゴ・操作なし: 本文は見える", (await t.page.locator("main").innerText()).length > 1000); return t;
  },
  "シカゴ・触る": async (b) => {
    const t = await open(b, { zone: CHICAGO }); await sleep(4000);
    same("シカゴ・触る前: 0回", [t.hits.length, t.google()], [0, []]);
    await tapBlank(t.page); await sleep(500); await tapBlank(t.page); await sleep(SENT);
    same("シカゴ・触ったあと: page_view が1回、住所と参照元が正しい", views(t.hits), [[LANDING, REFERRER]]);
    same("シカゴ: 最初に送るのは page_view", t.hits[0]?.en, "page_view");
    ok("シカゴ: 時間帯を送らない", zoneFree(t.hits)); return t;
  },
  "送る項目": async (b) => {
    const keys = [];
    for (const zone of [TOKYO, CHICAGO]) { const t = await open(b, { zone }); await sleep(500); await tapBlank(t.page); await sleep(SENT); keys.push(Object.keys(t.hits.find((h) => h.en === "page_view") ?? {}).sort()); await t.close(); }
    ok("page_view の項目を取れた", keys[0].length > 5); same("シカゴの page_view の項目は、日本と同じ", keys[1], keys[0]);
  },
  "シカゴ・キー": async (b) => { const t = await open(b, { zone: CHICAGO }); await sleep(1000); await t.page.keyboard.press("Tab"); await sleep(SENT); same("シカゴ・キー: page_view が1回", views(t.hits), [[LANDING, REFERRER]]); return t; },
  "シカゴ・#のリンク": async (b) => {
    const t = await open(b, { zone: CHICAGO }); await sleep(1000);
    /* 目次は、たたんである。操作にならないよう、スクリプトで開いておく */
    const toc = t.page.locator("main details", { has: t.page.locator('a[href^="#"]') }).first();
    await toc.evaluate((el) => { el.open = true; });
    const link = toc.locator('a[href^="#"]').first();
    await link.tap(); await sleep(SENT);
    ok("#のリンクで、画面の住所は変わった", t.page.url().includes("#"), t.page.url());
    same("シカゴ・最初の操作が#のリンク: 着地の住所は変わらない", views(t.hits), [[LANDING, REFERRER]]); return t;
  },
  "シカゴ・サイト内のリンク": async (b) => {
    const t = await open(b, { zone: CHICAGO }); await sleep(1000);
    await t.page.locator('.site-footer a[href="/about"]').or(t.page.locator('.site-footer a[href="/support"]')).or(t.page.locator('.site-footer a[href="/privacy"]')).first().tap();
    await t.page.waitForURL((u) => u.pathname !== KIJI); const to = t.page.url(); await sleep(SENT);
    const got = views(t.hits);
    same("シカゴ・最初の操作がサイト内のリンク: 着地 → 移った先の順", got.map((v) => v[0]), [LANDING, to]);
    same("着地の参照元は正しい", got[0]?.[1], REFERRER); return t;
  },
  "シカゴ・社労士の一覧": async (b) => {
    const t = await open(b, { zone: CHICAGO, url: `${SITE}/sharoushi` }); await sleep(2000); await tapBlank(t.page); await sleep(SENT);
    same("シカゴ・/sharoushi: page_view が1回で、最初に送る", [views(t.hits).length, t.hits[0]?.en], [1, "page_view"]); return t;
  },
  "シカゴ・目印あり": async (b) => { const t = await open(b, { zone: CHICAGO, naibu: true }); await sleep(1000); await tapBlank(t.page); await sleep(SENT); ok("シカゴ・/naibu の目印: 全部に internal", t.hits.length > 0 && t.hits.every((h) => h.tt === "internal")); return t; },
  "シカゴ・止めるボタン": async (b) => {
    const t = await open(b, { zone: CHICAGO, url: `${SITE}/privacy` }); await sleep(1000);
    const button = t.page.locator(".analytics-preference-button");
    await Promise.all([t.page.waitForEvent("load"), button.tap()]);
    ok("止めるボタン: 文字が変わる", await t.page.getByRole("button", { name: "アクセス解析を再開する" }).waitFor({ timeout: 10000 }).then(() => true, () => false));
    console.log(`  (止めるボタンを最初に押したとき、止まる前に送った数: ${t.hits.length})`);
    const [h, g] = [t.hits.length, t.google().length]; await tapBlank(t.page); await sleep(SENT);
    same("止めたあとは、触っても0回", [t.hits.length - h, t.google().length - g], [0, 0]);
    await Promise.all([t.page.waitForEvent("load"), button.tap()]); await t.ready(); await tapBlank(t.page); await sleep(SENT);
    same("再開すると、また数える", views(t.hits.slice(h)).length, 1); return t;
  },
};
for (const zone of [TOKYO, CHICAGO, "Europe/London"]) cases[`止めている人・${zone}`] = async (b) => { const t = await open(b, { zone, denied: true }); await sleep(1000); await tapBlank(t.page); await sleep(SENT); same(`計測を止めている人・${zone}: 触っても0回`, [t.hits.length, t.google()], [0, []]); return t; };
for (const [name, init] of [
  ["エラー", () => { Intl.DateTimeFormat.prototype.resolvedOptions = () => { throw new Error("使えない"); }; }],
  ["空", () => { const real = Intl.DateTimeFormat.prototype.resolvedOptions; Intl.DateTimeFormat.prototype.resolvedOptions = function () { return { ...real.call(this), timeZone: "" }; }; }],
  ["取れない", () => { const real = Intl.DateTimeFormat.prototype.resolvedOptions; Intl.DateTimeFormat.prototype.resolvedOptions = function () { return { ...real.call(this), timeZone: undefined }; }; }],
]) cases[`時間帯が${name}`] = async (b) => { const t = await open(b, { zone: CHICAGO, init }); await sleep(SENT); same(`時間帯が${name}: 操作なしで page_view が1回`, views(t.hits), [[LANDING, REFERRER]]); return t; };

await seki(5);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
await each(Object.entries(cases), 5, async ([name, run]) => {
  try { const t = await run(browser); console.log(`${name}: ${t ? t.hits.map((h) => h.en).join(" ") || "(送ったもの0)" : "済み"}`); await t?.close(); } catch (e) { ok(`${name} が最後まで動く`, false, e.message); }
});
await browser.close();
console.log(bad.length ? `× 不合格 ${bad.length} / ${good + bad.length}` : `○ 合格 ${good}/${good}`);
process.exit(bad.length ? 1 : 0);
