// 運営者の端末の目印(/naibu。lib/naibu.ts)の検査。
//   npm run verify:naibu -- http://localhost:3000
// 本物の gtag.js を動かし、GA4 へ送ろうとした中身を手元で受けて見る(外へは1通も出さない。scripts/verify-naibu/machi.mjs)。
// GA4 には「家の IP なら内部」の決まりもあるので、それが働かない「外」の形で見て、サイトの側が付けた分だけを確かめる。
// WebKit(iPhone の Safari と同じ中身)は、Mac のときだけ見る(swiftc が要る)。
import { execFile, execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { chromium } from "playwright";
import { machi, SITE } from "./verify-naibu/machi.mjs";
import { seki } from "./lib/seki.mjs";

const origin = (process.argv[2] ?? process.env.VERIFY_ORIGIN ?? "http://localhost:3000").replace(/\/$/, "");
const KIJI = "/columns/fushikyuu-shinsa-seikyu"; /* 社労士のカードが出るコラム */
const OFF = "この端末からのアクセスを、数えます。", ON = "この端末からのアクセスは、数えません。";
const CONFIG = { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false };
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
let good = 0; const bad = [];
const ok = (name, yes, detail = "") => { if (yes) good += 1; else { bad.push(name); console.log(`× ${name} ${detail}`); } };
const same = (name, got, want) => ok(name, JSON.stringify(got) === JSON.stringify(want), `\n   出た: ${JSON.stringify(got)}\n   正しい: ${JSON.stringify(want)}`);

await seki(3);
const tmp = mkdtempSync(path.join(tmpdir(), "naibu-kensa-"));

/* ── 返事そのもの ── */
for (const [p, h1, cookie] of [["/naibu", OFF, null], ["/naibu/on", ON, "naibu=1; Max-Age=34560000; Path=/; Secure; SameSite=Lax"], ["/naibu/off", OFF, "naibu=; Max-Age=0; Path=/; Secure; SameSite=Lax"]]) {
  const res = await fetch(origin + p); const html = await res.text();
  same(`${p} の返事`, [res.status, res.headers.get("x-robots-tag"), res.headers.get("set-cookie"), /<h1>(.*?)<\/h1>/.exec(html)?.[1].replace(/<[^>]+>/g, ""), /noindex/.test(html), /no-store/.test(res.headers.get("cache-control"))], [200, "noindex, nofollow", cookie, h1, true, true]);
  ok(`${p} にスクリプトも外の読みこみも無い`, !/<script|<link|<img|src=|@import|url\(/i.test(html));
  const early = await fetch(origin + p, { headers: { "Sec-Purpose": "prefetch;prerender" } });
  same(`${p} は先読みでは働かない`, [early.status, early.headers.get("set-cookie")], [503, null]);
}
for (const p of ["/", "/sitemap.xml", "/llms.txt", "/robots.txt", "/privacy", KIJI, "/about"]) ok(`${p} に /naibu が出てこない`, !(await (await fetch(origin + p)).text()).includes("/naibu"));

/* ── 送り方 ── */
/* 送ったイベントと、付いた tt。計測のコードが dataLayer に積んだ config も返す */
const seen = (hits) => hits.map((h) => `${h.en}:${h.tt ?? "-"}`);
const allInternal = (hits) => hits.length > 0 && hits.every((h) => h.tt === "internal");
const noneInternal = (hits) => hits.length > 0 && hits.every((h) => h.tt === undefined);
const names = (hits) => new Set(hits.map((h) => h.en));

async function chromiumPart(label, body) {
  const town = await machi(origin);
  const profile = mkdtempSync(path.join(tmp, "p-"));
  const start = async () => {
    const context = await chromium.launchPersistentContext(profile, { executablePath: process.env.CHROME_PATH, viewport: { width: 390, height: 844 }, ignoreHTTPSErrors: true, proxy: { server: `http://127.0.0.1:${town.port}` } });
    await context.addInitScript(() => Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false, configurable: true }));
    const page = context.pages()[0] ?? await context.newPage();
    return { context, page };
  };
  const config = (page) => page.evaluate(() => (window.dataLayer ?? []).filter((e) => e?.[0] === "config").map((e) => e[2]));
  const mark = async (context) => (await context.cookies(SITE)).filter((c) => c.name === "naibu");
  /* 記事を開き、最後まで読み、カードの行を押す。送り終わるまで待って、送ったものを返す */
  const read = async (page) => {
    const from = town.state.hits.length;
    await page.goto(SITE + KIJI, { waitUntil: "load" });
    await page.waitForFunction(() => (window.dataLayer ?? []).some((e) => e?.[0] === "event" && e[1] === "page_view"), null, { timeout: 20000 });
    await page.locator(".nayami-card").waitFor({ state: "attached" });
    for (let i = 0; i < 40 && !(await page.locator(".tanomu-card [data-shurui]").first().isVisible().catch(() => false)); i += 1) { await page.evaluate(() => scrollBy({ top: 1200, behavior: "instant" })); await sleep(150); }
    await page.locator(".tanomu-card [data-shurui]").first().click();
    await sleep(6500); /* GA4 はイベントをためてから送る */
    return town.state.hits.slice(from);
  };
  try { await body({ town, start, config, mark, read }); } catch (e) { ok(`${label} が最後まで動く`, false, e.message); } finally { town.close(); }
}

const parts = [
  chromiumPart("目印なし・外の回線", async ({ town, start, config, mark, read }) => {
    ok("gtag.js に、家の IP の決まりの印がある(作り分けられる)", town.state.gtagHasRule > 0);
    const { context, page } = await start();
    const hits = await read(page);
    console.log("目印なし・外:", seen(hits).join(" "));
    ok("目印なし: tt を付けない", noneInternal(hits), seen(hits).join(" "));
    for (const en of ["page_view", "tanomu_card_show", "tanomu_shurui_click", "scroll_depth"]) ok(`目印なし: ${en} は今までどおり送る`, names(hits).has(en));
    same("目印なし: config は今までと同じ", await config(page), [CONFIG]);
    same("目印なし: 目印は無い", await mark(context), []);
    await context.close();
  }),
  chromiumPart("目印なし・家の回線", async ({ town, start, config, read }) => {
    town.state.rule = true;
    const { context, page } = await start();
    const hits = await read(page);
    console.log("目印なし・家:", seen(hits).join(" "));
    ok("家の回線の決まりが働くと、目印がなくても internal", allInternal(hits), seen(hits).join(" "));
    same("そのときも、サイトの側は付けていない", await config(page), [CONFIG]);
    await context.close();
  }),
  chromiumPart("目印あり", async ({ town, start, config, mark, read }) => {
    let { context, page } = await start();
    await page.goto(`${SITE}/naibu`); same("/naibu 付ける前", await page.locator("h1").textContent(), OFF);
    await Promise.all([page.waitForURL(/\/naibu\/on\??$/), page.locator("button").click()]);
    same("ボタンで付く", await page.locator("h1").textContent(), ON);
    const [c] = await mark(context);
    same("目印の形", c && [c.value, c.domain, c.path, c.secure, c.sameSite, c.httpOnly, Math.round((c.expires - Date.now() / 1000) / 86400)], ["1", "shougainenkin-note.net", "/", true, "Lax", false, 400]);
    await page.goto(`${SITE}/naibu`); same("/naibu 付けたあと", await page.locator("h1").textContent(), ON);
    same("/naibu のページから Google へ何も出ない", town.state.google, []);
    const hits = await read(page);
    console.log("目印あり・外:", seen(hits).join(" "));
    ok("目印あり: 全部のイベントに tt=internal", allInternal(hits), seen(hits).join(" "));
    for (const en of ["page_view", "tanomu_card_show", "tanomu_shurui_click", "scroll_depth"]) ok(`目印あり: ${en} がある`, names(hits).has(en));
    same("目印あり: config", await config(page), [{ ...CONFIG, traffic_type: "internal" }]);
    /* サイトの中のリンクで移る(読みこみ直さない) → App Store のボタン・申立書の道具 */
    const from = town.state.hits.length;
    await page.goto(`${SITE}/app`, { waitUntil: "load" });
    await page.waitForFunction(() => (window.dataLayer ?? []).some((e) => e?.[1] === "page_view"), null, { timeout: 20000 });
    const popup = context.waitForEvent("page"); await page.locator("a.app-store-badge-link").first().click(); await (await popup).close();
    await page.locator('.site-footer a[href="/support"]').click(); await page.waitForURL(/\/support$/); await sleep(1500);
    await page.goto(`${SITE}/dougu/moushitatesho`, { waitUntil: "load" }); await sleep(7000);
    const more = town.state.hits.slice(from);
    console.log("目印あり・ほか:", seen(more).join(" "));
    ok("目印あり: App Store・リンクで移った先・道具も internal", allInternal(more), seen(more).join(" "));
    for (const en of ["app_store_click", "page_view"]) ok(`目印あり: ${en}(2つ目の道すじ)`, names(more).has(en));
    ok("目印あり: 道具のイベントもある", [...names(more)].some((n) => /^(tool|moushitate)_/.test(n)), [...names(more)].join(" "));
    ok("目印あり: リンクで移った /support の page_view", more.some((h) => h.en === "page_view" && /\/support$/.test(h.dl ?? "")));
    /* 閉じて、開き直す */
    await context.close(); ({ context, page } = await start());
    same("開き直しても、目印が残る", (await mark(context)).map((x) => x.value), ["1"]);
    const again = await read(page);
    ok("開き直したあとも internal", allInternal(again), seen(again).join(" "));
    /* 計測を止めた人は、目印があっても何も送らない(今と同じ) */
    await page.evaluate(() => localStorage.setItem("analytics-consent-v1", "denied"));
    const [h, g] = [town.state.hits.length, town.state.google.length];
    await page.goto(SITE + "/about", { waitUntil: "load" }); await sleep(5000);
    same("計測を止めていると、gtag.js も読まず送らない", [town.state.hits.length - h, town.state.google.slice(g).filter((u) => /tagmanager|analytics/.test(u)).length, await page.evaluate(() => typeof window.gtag)], [0, 0, "undefined"]);
    await page.evaluate(() => localStorage.removeItem("analytics-consent-v1"));
    /* 消す */
    await page.goto(`${SITE}/naibu/off`);
    same("/naibu/off", [await page.locator("h1").textContent(), await mark(context), await page.evaluate(() => /naibu/.test(document.cookie))], [OFF, [], false]);
    const after = await read(page);
    ok("消したあとは付かない", noneInternal(after), seen(after).join(" "));
    same("消したあとの config", await config(page), [CONFIG]);
    await context.close();
  }),
];

/* ── WebKit ── */
/* 2026-12-28: Chrome の分が終わってから流す。重ねると、画面を持たない WebKit が後回しにされ、記録を1つも送らない回が出る(WebKit だけなら8回とも届いた) */
const webkit = async () => {
  const bin = path.join(tmp, "naibu-kensa-webkit"), id = randomUUID();
  execFileSync("swiftc", ["-O", "-swift-version", "5", "-o", bin, new URL("./verify-naibu/webkit.swift", import.meta.url).pathname], { stdio: ["ignore", "ignore", "inherit"] });
  const town = await machi(origin);
  const run = async (steps) => { const from = town.state.hits.length; const { stdout } = await promisify(execFile)(bin, [String(town.port), id, JSON.stringify(steps)], { timeout: 120000, maxBuffer: 1e7 }); return { out: JSON.parse(stdout.trim().split("\n").pop()), hits: town.state.hits.slice(from) }; };
  const H1 = ["js", "return document.querySelector('h1').textContent"];
  const MARK = ["js", "return /(^|; )naibu=1(;|$)/.test(document.cookie)"];
  const CONF = ["js", "return JSON.stringify((window.dataLayer||[]).filter(e=>e[0]==='config').map(e=>e[2]))"];
  /* 記事を最後まで読み、カードの行を押す */
  const READ = [["open", SITE + KIJI], ["wait", 4], ["js", "for (let i=0;i<40;i++){const r=document.querySelector('.tanomu-card [data-shurui]'); if(r&&r.getClientRects().length){r.click();return 'pushed'} scrollBy({top:1200,behavior:'instant'}); await new Promise(d=>setTimeout(d,150))} return 'no card'"], ["wait", 6.5], CONF];
  const check = (name, hits, want) => { ok(`WebKit ${name}`, want(hits), seen(hits).join(" ")); for (const en of ["page_view", "tanomu_shurui_click"]) ok(`WebKit ${name}: ${en} がある`, names(hits).has(en), seen(hits).join(" ")); };
  try {
    let r = await run([["open", `${SITE}/naibu`], H1, MARK, ...READ]);
    console.log("WebKit 目印なし:", seen(r.hits).join(" "));
    same("WebKit 付ける前", r.out.slice(0, 3), ["ok", OFF, false]);
    same("WebKit カードを押せた", r.out[5], "pushed");
    check("目印なし: tt を付けない", r.hits, noneInternal); same("WebKit 目印なし: config", JSON.parse(r.out[7]), [CONFIG]);
    r = await run([["open", `${SITE}/naibu/on`], H1, MARK, ["cookies"], ["wait", 2], ...READ, ["wait", 2]]);
    console.log("WebKit 目印あり:", seen(r.hits).join(" "));
    const c = r.out[3].find((x) => x.name === "naibu");
    same("WebKit 付けた", [r.out[1], r.out[2], c && [c.value, c.secure, c.httpOnly, c.sameSite.toLowerCase(), c.path, Math.round(c.days)]], [ON, true, ["1", true, false, "lax", "/", 400]]);
    check("目印あり: 全部に internal", r.hits, allInternal); same("WebKit 目印あり: config", JSON.parse(r.out[9]), [{ ...CONFIG, traffic_type: "internal" }]);
    r = await run([...READ, MARK, ["open", `${SITE}/naibu/off`], H1, MARK, ["wait", 2]]);
    console.log("WebKit 開き直し:", seen(r.hits).join(" ") || "(届いた記録なし)", JSON.stringify(r.out));
    check("開き直しても internal", r.hits, allInternal);
    same("WebKit 開き直しても残り、off で消える", [r.out[5], r.out[7], r.out[8]], [true, OFF, false]);
    r = await run([...READ, MARK]);
    check("消したあとは付かない", r.hits, noneInternal); same("WebKit 消したあと", r.out[5], false);
  } catch (e) { ok("WebKit が最後まで動く", false, `${e.message} ${e.stderr ?? ""}`); } finally { const gone = await run([["remove"]]).catch((e) => ({ out: [e.message] })); same("WebKit のしまい場所を片付けた", gone.out, [true]); town.close(); }
};

await Promise.all(parts);
if (process.platform === "darwin" && !process.argv.includes("--no-webkit")) await webkit();
rmSync(tmp, { recursive: true, force: true });
console.log(bad.length ? `× 不合格 ${bad.length} / ${good + bad.length}` : `○ 合格 ${good}/${good}`);
process.exit(bad.length ? 1 : 0);
