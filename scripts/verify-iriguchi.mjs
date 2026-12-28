// 申立書の道具の入口の出し分け(/dougu/moushitatesho)の、画面の検査。手元のサーバー(next build のあとの next start)に向けて動かす。
//   npm run verify:iriguchi -- http://localhost:3000            全部(1分以内)
//   npm run verify:iriguchi -- http://localhost:3000 Android    名前に「Android」が入る検査だけ
// 外のサイト(App Store・Google)へは、どこにも出ない。計測は、ブラウザの中でだけ本番の住所を手元へ向けて動かす(scripts/lib/production-host.mjs)。
import { createRequire } from "node:module";
import { chromium } from "playwright";
import { asProductionSite } from "./lib/production-host.mjs";
import { sortBrowserErrors } from "./lib/browser-errors.mjs";
import { each, seki } from "./lib/seki.mjs";
import { SAMPLES } from "./verify-moushitatesho/samples.mjs";
import { APP_STORE_URL } from "../lib/constants.ts";

const origin = (process.argv[2] ?? process.env.VERIFY_ORIGIN ?? "http://localhost:3000").replace(/\/$/, "");
const site = asProductionSite(origin);
const axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const PATH = "/dougu/moushitatesho", DRAFT = "shougainenkin-note:moushitatesho:v3";
const UA = {
  iphone: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Mobile/15E148 Safari/604.1",
  android: "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36",
  hoka: undefined,
  google: "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
};
const FORMS = ["iphone", "android", "hoka"];

const results = [], errors = [];
const ok = (label, pass, note = "") => results.push({ label, pass: Boolean(pass), note: pass ? "" : typeof note === "string" ? note : JSON.stringify(note) });
const same = (label, got, want) => ok(label, JSON.stringify(got) === JSON.stringify(want), `${JSON.stringify(got)} ≠ ${JSON.stringify(want)}`);

await seki(8); /* 同時に開くのは 8 枚まで。ほかの検査と重なったら待つ */
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: site.args });
/* measured: 本番の住所で開き、計測を動かす(送信はしない)。chunks: false で、部品が動きはじめる前の画面のまま止める */
async function open(form, { path = PATH, width = form === "hoka" ? 1280 : 390, height = 664, measured = false, draft, chunks = true, init, ...options } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, userAgent: UA[form], ...options });
  await context.route((url) => !["localhost", "127.0.0.1", "shougainenkin-note.net"].includes(url.hostname), (route) => {
    const url = route.request().url();
    if (/^https:\/\/apps\.apple\.com\//.test(url)) return route.fulfill({ status: 200, contentType: "text/html", body: "<title>App Store</title>" });
    if (/googletagmanager\.com\/gtag/.test(url)) return route.fulfill({ status: 200, contentType: "text/javascript", body: "" });
    return route.abort();
  });
  if (!chunks) await context.route(/_next\/static\/chunks/, (route) => route.abort());
  if (measured) await context.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false, configurable: true });
    if (!crypto.randomUUID) crypto.randomUUID = () => `kensa-${Math.random().toString(36).slice(2)}`;
  });
  if (draft) await context.addInitScript(([key, value]) => { if (!sessionStorage.getItem("kensa")) { sessionStorage.setItem("kensa", "1"); localStorage.setItem(key, value); } }, [DRAFT, JSON.stringify(draft)]);
  await context.addInitScript(() => { window.__cls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); });
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  page.on("pageerror", (e) => errors.push({ text: e.message, url: page.url(), kind: "pageerror", path }));
  page.on("console", (m) => { if (m.type() === "error" && !/ERR_FAILED/.test(m.text())) errors.push({ text: m.text(), url: m.location().url, kind: "console", path }); });
  await page.goto((measured ? site.origin : origin) + path, { waitUntil: "load" });
  await page.waitForTimeout(chunks ? 500 : 150);
  return { page, context };
}
const EVENTS = /^(tool_|moushitate_|app_store_click)/;
/* イベントは、最初の page_view を送るまで貯めてある(components/Analytics.tsx)。送られるのを待ってから読む */
const events = async (page) => { await page.waitForFunction(() => (window.dataLayer ?? []).some((e) => e?.[0] === "event" && e[1] === "page_view"), null, { timeout: 8000 }); return page.evaluate((source) => (window.dataLayer ?? []).filter((e) => e?.[0] === "event" && new RegExp(source).test(String(e[1]))).map((e) => [e[1], { ...e[2] }]), EVENTS.source); };
const lines = (page, selector = "main") => page.evaluate((s) => document.querySelector(s).innerText.split("\n").map((t) => t.trim()).filter(Boolean), selector);
/* 画面に出ているアプリへのリンク(ページのいちばん上の、全ページ共通のメニューは別) */
const appLinks = (page) => page.evaluate(() => [...document.querySelectorAll('a[href="/app"], a[href*="apps.apple.com"]')].filter((a) => !a.closest("header") && a.getClientRects().length).map((a) => a.getAttribute("href")));
const step = (page) => page.evaluate(() => document.querySelector(".mt-progress-text")?.innerText.replace(/\s+/g, " ") ?? "");
/* 手順の終わりの画面まで「次へ」で進む */
const walk = async (page, each) => { for (let i = 0; i < 12 && await page.locator(".mt-next").count(); i += 1) { await each?.(); await page.locator(".mt-next").click(); await page.waitForTimeout(60); }
  /* 印刷の前の「診断書と見比べる」(2026-12-26) */
  if (await page.getByRole("button", { name: "印刷へ進む" }).count()) { await each?.(); await page.getByRole("button", { name: "印刷へ進む" }).click(); await page.waitForTimeout(60); } };

const TOP = { iphone: "App Store で、アプリを入れる（無料）", android: "はじめる", hoka: "はじめる" };
const parts = {
  async "3つの形: 並び・はみ出し・押せる高さ・最初の画面"() {
    const WANT = {
      iphone: ["iPhone の方は、アプリが書きやすいです", "申立書は、1回では書き終わりません。アプリなら、書いた所までが自動で残ります。下書きを、少しずつ進められます。", "途中でやめても、続きから書ける", "質問に答えていくと、様式に入っていく", "App Store で、アプリを入れる（無料）", "このままブラウザで書く", "ブラウザの下書きは、しばらく開かないと消えることがあります。", "見本で試す（保存されません）", "申立書を、自分で書きたい"],
      android: ["ブラウザだけで入力できます。エクセルやソフトは要りません。", "はじめる", "見本で試す（保存されません）", "スマホだと書きにくい場合があります。", "申立書は、1回では書き終わりません。パソコンがあれば、同じ画面をパソコンで開くと書きやすいです。", "このページのリンクをコピーする", "アプリは iPhone 用です。Android 版は今開発中です。", "申立書を、自分で書きたい"],
      hoka: ["申立書を、自分で書きたい", "病歴・就労状況等申立書は、発病から今までを期間に分けて書く書類です。期間の区切り方から、各期間の書き方まで、順番に進めます。", "スマホでもパソコンでも、ブラウザだけで入力できます。エクセルやソフトは要りません。", "はじめる", "見本で試す"],
    };
    for (const form of FORMS) await each(form === "hoka" ? [320, 375, 1280] : [320, 360, 375, 390, 412, 430], 4, async (width) => {
      const { page, context } = await open(form, { width }), at = `${form} ${width}px`;
      const read = await page.evaluate(() => {
        const start = document.querySelector(".mt-start");
        /* 上から見た順。h1 の次から */
        const blocks = [...start.querySelectorAll("h1, h2, p, li, button, a")].filter((e) => e.getClientRects().length && !e.parentElement.closest("p, li, button, a") && !e.closest(".p-breadcrumb, nav, .mt-promise"));
        const text = blocks.map((e) => ({ y: e.getBoundingClientRect().top, t: e.textContent.trim() })).filter((e) => e.t);
        const small = [...start.querySelectorAll("a, button")].filter((e) => e.getClientRects().length && !e.closest(".p-breadcrumb, nav, p:not(.mt-mihon)")).map((e) => [e.textContent, e.getBoundingClientRect().height, e.classList.contains("kz-button") ? 48 : 44]).filter(([, h, min]) => h < min - 0.1);
        const over = [...start.querySelectorAll("*")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 0.5 || r.left < -0.5); }).length;
        return { dom: text.map((e) => e.t), seen: [...text].sort((a, b) => a.y - b.y).map((e) => e.t), small, over: over || document.documentElement.scrollWidth - innerWidth, cls: window.__cls, h1: document.querySelectorAll("h1").length };
      });
      same(`${at}: h1 のすぐ下から、決めた文が決めた順に出る`, read.dom.slice(1, 1 + WANT[form].length).map((t) => t.replace(/^見本で試す架空.*/, "見本で試す")), WANT[form]);
      same(`${at}: 読み上げの順(HTML の順)と、見える順が同じ`, read.dom, read.seen);
      same(`${at}: 押す所の高さ`, read.small, []); same(`${at}: はみ出し`, read.over, 0); same(`${at}: h1 は1つ`, read.h1, 1);
      ok(`${at}: CLS`, read.cls < 0.005, read.cls);
      if (form !== "hoka" && width >= 360) {
        const bottom = await page.getByRole(form === "iphone" ? "link" : "button", { name: TOP[form] }).first().evaluate((e) => e.getBoundingClientRect().bottom);
        /* 664 は、iPhone 14 の Safari の見える高さ。Safari が上に出すアプリの帯(84px)があっても入る */
        ok(`${at}: いちばん大事なボタンが、最初の画面に入る(下の端 ${Math.round(bottom)})`, bottom <= 664 - 84, bottom);
      }
      await context.close();
    });
  },

  async "3つの形: 部品が動きはじめる前と後で、見た目がずれない"() {
    /* 位置・高さ・文を、前(スクリプトが入れたもの)と後(部品)でくらべる */
    const shape = (page) => page.evaluate(() => [...document.querySelectorAll(".mt-start :is(h1, h2, p, li, button, a, section)")].filter((e) => e.getClientRects().length && !e.matches(".mt-iri-copied, .mt-iri-4 a")).map((e) => { const r = e.getBoundingClientRect(); return [r.top, r.left, r.width, r.height].map((n) => Math.round(n * 2) / 2).join(",") + e.textContent.trim().slice(0, 12) + getComputedStyle(e).backgroundColor; }).sort());
    await each(FORMS.flatMap((form) => [undefined, SAMPLES.typical].map((draft) => [form, draft])), 2, async ([form, draft]) => {
      const at = `${form}${draft ? " 下書きあり" : ""}`;
      const a = await open(form, { chunks: false, draft, reducedMotion: "reduce" }), b = await open(form, { draft, reducedMotion: "reduce" });
      const before = await shape(a.page), after = await shape(b.page);
      if (!draft) same(`${at}: 前と後が同じ`, before.filter((x, i) => x !== after[i]), []);
      ok(`${at}: 前から中身がある`, before.length > 5, before.length); ok(`${at}: CLS`, await b.page.evaluate(() => window.__cls) < 0.005, await b.page.evaluate(() => window.__cls));
      await a.context.close(); await b.context.close();
    });
  },

  async "検索エンジン: いつもの形で、端末用の文が無い"() {
    const [pc, bot] = await Promise.all([open("hoka", { width: 412 }), open("google", { width: 412 })]);
    same("Google の巡回とパソコンで、画面の文が同じ", await lines(bot.page), await lines(pc.page));
    same("題・h1 も同じ", await bot.page.evaluate(() => [document.title, document.querySelector("h1").textContent]), await pc.page.evaluate(() => [document.title, document.querySelector("h1").textContent]));
    await Promise.all([pc.context.close(), bot.context.close()]);
    const html = await Promise.all(Object.values(UA).map(async (ua) => (await fetch(origin + PATH, { headers: ua ? { "user-agent": ua } : {} })).text()));
    ok("どの端末にも、同じ HTML を返す", html.every((h) => h === html[0]));
    const body = html[0].replace(/<(script|style)\b[\s\S]*?<\/\1>/g, "").replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]*>/g, "");
    for (const text of ["書きやすいです", "スマホだと書きにくい", "リンクをコピー", "Android 版", "消えることがあります"]) ok(`HTML の本文に「${text}」が無い`, !body.includes(text));
  },

  async "iPhone: 2つのボタンと、数え方"() {
    const { page, context } = await open("iphone", { measured: true });
    const top = page.locator('[data-place="tool_top"]'), bottom = page.locator(".app-cta a[data-place]");
    same("上のボタンは、下と同じ行き先・新しいタブ", await Promise.all([top, bottom].map((l) => l.evaluate((a) => [a.getAttribute("href"), a.target]))), [[APP_STORE_URL, "_blank"], [APP_STORE_URL, "_blank"]]);
    for (const link of [top, bottom]) { const popup = context.waitForEvent("page"); await link.click(); await (await popup).close(); }
    await page.getByRole("button", { name: "このままブラウザで書く" }).click(); await page.waitForTimeout(150);
    ok("「このままブラウザで書く」で、1つめの手順へ", (await step(page)).endsWith("1 / 5"), await step(page));
    await walk(page); ok("最後の手順まで動く", (await step(page)).endsWith("5 / 5"), await step(page));
    ok("最後の画面に、アプリの案内がある(前と同じ)", (await appLinks(page)).includes("/app"));
    const sent = await events(page);
    same("送ったイベントの順", sent.map(([name, p]) => [name, p.kata ?? p.place ?? p.step ?? ""]), [["tool_iriguchi_view", "iphone"], ["app_store_click", "tool_top"], ["app_store_click", "tool_bottom"], ["tool_browser_start", ""], ["moushitate_start", ""], ["moushitate_step", 1], ["moushitate_step", 2], ["moushitate_kakikata", ""], ...[3, 4, 5].map((s) => ["moushitate_step", s]), ["moushitate_mikurabe", ""]]);
    await page.goto(`${site.origin}${PATH}/insatsu`); await page.waitForTimeout(500);
    same("印刷のページ", (await events(page)).map(([n, p]) => [n, p.shurui]), [["moushitate_insatsu", "page"]]);
    same("印刷のページに、アプリへのリンクは無い", await appLinks(page), []);
    await page.getByRole("button", { name: /PDF/ }).first().click(); await page.waitForFunction(() => (window.dataLayer ?? []).some((e) => e?.[1] === "moushitate_insatsu" && e[2].shurui === "pdf"), null, { timeout: 15000 }).then(() => ok("PDF ができたら、送る", true), () => ok("PDF ができたら、送る", false));
    await context.close();
  },

  async "iPhone: 下書きがある人には、続きからが先"() {
    const { page, context } = await open("iphone", { measured: true, draft: SAMPLES.typical });
    const y = await page.evaluate(() => ["続きから", "App Store で"].map((t) => [...document.querySelectorAll(".mt-start button, .mt-start a")].find((e) => e.textContent.trim().startsWith(t))?.getBoundingClientRect().top));
    ok("続きから → アプリの枠", y[0] < y[1], y);
    await page.getByRole("button", { name: "続きから" }).click(); await page.waitForTimeout(150);
    same("続きからの印", (await events(page)).slice(-2).map(([n, p]) => [n, p.tsuzuki ?? p.step]), [["moushitate_start", "true"], ["moushitate_step", 1]]);
    await context.close();
  },

  async "Android: アプリへのリンクが1つも出ない・道具が最後まで動く"() {
    const { page, context } = await open("android", { measured: true });
    const none = async (where) => same(`${where}: アプリへのリンク`, await appLinks(page), []);
    await none("はじめの画面");
    const text = (await lines(page)).join("");
    ok("iPhone の「消えることがあります」が出ない", !text.includes("消えることがあります"));
    ok("「スマホでは、アプリで書けます」「アプリで最後まで」が出ない", !/アプリで書けます|アプリで最後まで/.test(text));
    /* 下の「次にすること」に、中身の消えた空の行が残らない */
    same("空の行が残らない", await page.evaluate(() => [...document.querySelectorAll(".mt .kz-stack > *, .mt section")].filter((e) => { const r = e.getBoundingClientRect(); return r.height > 0 && !e.innerText.trim(); }).length), 0);
    await page.getByRole("button", { name: "はじめる", exact: true }).click(); await page.waitForTimeout(150);
    await page.getByLabel("傷病名(診断書に書かれている名前)").fill("架空の病名");
    await page.locator('input[type="date"]').nth(0).fill("2020-01-15"); await page.locator('input[type="date"]').nth(1).fill("2020-06-15");
    await walk(page, () => none("手順の途中")); await none("最後の画面");
    ok("最後の手順まで動く", (await step(page)).endsWith("5 / 5"), await step(page));
    await page.locator(".mt-screen .mt-quiet").getByRole("button", { name: "戻る" }).click(); await page.waitForTimeout(100); await walk(page);
    const download = page.waitForEvent("download", { timeout: 5000 }).catch(() => null);
    await page.evaluate(() => document.querySelectorAll(".mt-screen details").forEach((d) => { d.open = true; }));
    await page.getByRole("button", { name: /下書きをファイルに書き出す/ }).click(); ok("ファイルに書き出せる", await download);
    const sent = await events(page);
    same("送ったイベント(戻っても、同じ手順は1回だけ)", sent, [["tool_iriguchi_view", { kata: "android" }], ["moushitate_start", { mihon: "false", tsuzuki: "false" }], ...[1, 2].map((s) => ["moushitate_step", { step: s, mihon: "false" }]), ["moushitate_kakikata", { erabi: "shitsumon" }], ...[3, 4, 5].map((s) => ["moushitate_step", { step: s, mihon: "false" }]), ["moushitate_mikurabe", { shurui: "insatsu" }], ["moushitate_mikurabe", { shurui: "insatsu" }], ["moushitate_save", { shurui: "file", step: 5 }]].map(([n, p]) => [n, p]));
    ok("入力した中身は、どこにも入っていない", !/架空|2020/.test(await page.evaluate(() => JSON.stringify((window.dataLayer ?? []).map((e) => [...(Array.isArray(e) ? e : Object.values(e))])))));
    await page.goto(`${site.origin}${PATH}/insatsu`); await page.waitForTimeout(500); await none("印刷のページ");
    same("印刷のページを開いた印", (await events(page)).map(([n, p]) => [n, p.shurui]), [["moushitate_insatsu", "page"]]);
    await context.close();
  },

  async "Android: リンクのコピー"() {
    const url = `https://shougainenkin-note.net${PATH}`;
    /* 手元の住所(localhost)なら、本番(https)と同じように、新しいコピーのやり方が使える */
    const a = await open("android", { permissions: ["clipboard-read", "clipboard-write"], path: `${PATH}?tanomu=kakunin` });
    const button = a.page.getByRole("button", { name: "このページのリンクをコピーする" });
    await button.click(); await a.page.locator(".mt-iri-copied", { hasText: "コピーしました" }).waitFor({ timeout: 3000 }).catch(() => {});
    same("コピーして、「コピーしました」が読み上げの枠に出る", [await a.page.evaluate(() => navigator.clipboard.readText()), await a.page.locator('[role="status"].mt-iri-copied').textContent(), await a.page.locator(".mt-iri-url").count()], [url, "コピーしました", 0]);
    const list = await a.page.locator(".kakunin li").allTextContents();
    ok("確認用の一覧に並ぶ", list.length === 2 && list[0].includes('tool_iriguchi_view {"kata":"android"}') && list[1].includes("tool_link_copy"), list);
    await a.context.close();
    const b = await open("android", { measured: true, init: () => { document.execCommand = () => false; } });
    await b.page.getByRole("button", { name: "このページのリンクをコピーする" }).click(); await b.page.locator(".mt-iri-url").waitFor({ timeout: 3000 }).catch(() => {});
    same("できないときは、アドレスを選んだ形で見せる", await b.page.evaluate(() => { const i = document.querySelector(".mt-iri-url"); return [i?.value, document.activeElement === i, i?.selectionEnd - i?.selectionStart, document.querySelector(".mt-iri-copied").textContent]; }), [url, true, url.length, ""]);
    same("押したら、1回送る", (await events(b.page)).filter(([n]) => n === "tool_link_copy").length, 1);
    await b.context.close();
  },

  async "パソコン・見本・中断"() {
    const { page, context } = await open("hoka", { measured: true });
    same("アプリへのリンクは、前のまま", await appLinks(page), ["/app", APP_STORE_URL]);
    await page.getByRole("button", { name: "見本で試す" }).click(); await page.waitForTimeout(150); await walk(page);
    ok("見本が最後まで動く", (await step(page)).endsWith("5 / 5"), await step(page));
    await page.getByRole("button", { name: "自分の分を書きはじめる" }).click(); await page.waitForTimeout(150);
    await page.getByRole("link", { name: /中断する/ }).first().click(); await page.waitForURL(/\/shinsei/); await page.waitForTimeout(300);
    const sent = await events(page), T = "true", F = "false";
    same("見本と自分の分は、別に数える。中断するで保存を数える", sent, [["tool_iriguchi_view", { kata: "hoka" }], ["moushitate_start", { mihon: T, tsuzuki: F }], ...[1, 2, 3, 4, 5].map((s) => ["moushitate_step", { step: s, mihon: T }]), ["moushitate_start", { mihon: F, tsuzuki: F }], ["moushitate_step", { step: 1, mihon: F }], ["moushitate_save", { shurui: "chudan", step: 1 }]]);
    await context.close();
    const plain = await open("hoka", { measured: true, path: `${PATH}?mihon=1` });
    same("?mihon=1 で直接開いたとき", (await events(plain.page)).map(([n, p]) => [n, p.mihon]), [["moushitate_start", T], ["moushitate_step", T]]);
    same("印が無ければ、確認用の一覧は出ない", await plain.page.locator(".kakunin").count(), 0);
    await plain.context.close();
  },

  async "サイトの中のリンクで来ても、同じ形になる"() {
    await Promise.all(["iphone", "android"].map(async (form) => {
      const { page, context } = await open(form, { path: "/dougu" });
      const link = page.locator(`main a[href="${PATH}"]`).first();
      if (!await link.count()) { ok(`${form}: /dougu にリンクがある`, false); return context.close(); }
      await page.evaluate(() => { window.__onaji = 1; });
      await link.evaluate((a) => a.click()); await page.waitForURL(`**${PATH}`, { timeout: 8000 }); await page.waitForTimeout(500);
      const moved = await lines(page), direct = await open(form);
      same(`${form}: 読みこみ直しではない`, await page.evaluate(() => window.__onaji), 1);
      same(`${form}: 直接開いたときと同じ文`, moved, await lines(direct.page));
      await context.close(); await direct.context.close();
    }));
  },

  async "キーボード: 順番・位置の印・押す"() {
    const WANT = { iphone: ["App Store で、アプリを入れる（無料）", "このままブラウザで書く", "見本で試す（保存されません）"], android: ["はじめる", "見本で試す（保存されません）", "このページのリンクをコピーする"] };
    await Promise.all(Object.entries(WANT).map(async ([form, want]) => {
      const { page, context } = await open(form);
      const got = [];
      for (let i = 0; i < 25 && got.length < want.length; i += 1) {
        await page.keyboard.press("Tab");
        const at = await page.evaluate(() => { const e = document.activeElement, s = getComputedStyle(e); return e.closest(".mt-start") && !e.closest("nav, .p-breadcrumb") ? { t: e.textContent.trim(), mark: s.outlineStyle !== "none" && parseFloat(s.outlineWidth) >= 2 } : null; });
        if (at) got.push(at);
      }
      same(`${form}: Tab の順`, got.map((g) => g.t), want); ok(`${form}: 位置の印が出る`, got.every((g) => g.mark), got);
      await page.getByRole("button", { name: form === "iphone" ? want[1] : want[0] }).focus(); await page.keyboard.press("Enter"); await page.waitForTimeout(150);
      ok(`${form}: Enter で始まる`, (await step(page)).endsWith("1 / 5"));
      await context.close();
    }));
  },

  async "見た目の決まり: 色・字の大きさ・枠・axe"() {
    await Promise.all(["iphone", "android"].flatMap((form) => [320, 390].map(async (width) => {
      const { page, context } = await open(form, { width, reducedMotion: "reduce" }), at = `${form} ${width}px`;
      const css = await page.evaluate(() => {
        const of = (e, ...names) => names.map((n) => getComputedStyle(e)[n]), root = getComputedStyle(document.documentElement);
        const probe = document.querySelector(".mt").appendChild(document.createElement("i")); probe.style.transition = "none"; const color = (name) => { probe.style.color = `var(${name})`; return getComputedStyle(probe).color; };
        const box = document.querySelector(".mt-iri"), button = box.querySelector(".kz-button"), heading = box.querySelector("h2");
        const dark = [...document.querySelectorAll(".mt-start *")].filter((e) => getComputedStyle(e).backgroundColor === color("--primary") && e.getClientRects().length).map((e) => e.className);
        const out = { box: of(box, "borderTopWidth", "borderTopLeftRadius", "paddingTop", "paddingLeft", "backgroundColor"), line: getComputedStyle(box).borderTopColor, h: of(heading, "fontSize", "fontWeight"), serif: getComputedStyle(heading).fontFamily.toLowerCase(), button: of(button, "backgroundColor", "color"), dark: dark.length, tokens: { card: color("--paper-card"), line: color("--line"), strong: color("--line-strong"), primary: color("--primary"), white: color("--paper-card") }, display: root.getPropertyValue("--font-display").toLowerCase() };
        probe.remove(); return out;
      });
      same(`${at}: 枠`, css.box, ["1px", "14px", "18px", "18px", css.tokens.card]); same(`${at}: 枠の線の色`, css.line, form === "iphone" ? css.tokens.strong : css.tokens.line);
      same(`${at}: 見出し`, css.h, form === "iphone" ? ["18px", "700"] : ["15px", "700"]);
      same(`${at}: 濃い緑は、主役のボタン1つだけ`, css.dark, 1); if (form === "iphone") same(`${at}: 主役のボタンの色`, css.button[0], css.tokens.primary);
      await page.addScriptTag({ path: axePath });
      same(`${at}: axe`, await page.evaluate(async () => (await window.axe.run(document.querySelector("main"))).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" / ")}`)), []);
      await context.close();
    })));
  },
};

const only = process.argv[3];
const list = Object.entries(parts).filter(([name]) => !only || name.includes(only));
const run = async ([name, part]) => { const t = Date.now(); try { await part(); } catch (error) { ok(`${name}: 途中で止まった`, false, error.stack.split("\n").slice(0, 4).join(" ")); } console.log(`・${name} ${Math.round((Date.now() - t) / 1000)}秒`); };
const line = async () => { while (list.length) await run(list.shift()); };
try { await Promise.all([line(), line()]); } finally { await browser.close(); }

const bad = results.filter((r) => !r.pass);
for (const r of bad) console.log(`NG  ${r.label}  ${r.note}`);
const sorted = sortBrowserErrors(errors, origin);
for (const kind of ["ng", "ask", "ad"]) for (const e of sorted[kind]) console.log(`ブラウザのエラー(${kind})  ${e.path}  ${e.text}  ${e.url}`);
console.log(`iriguchi: ${results.length - bad.length} / ${results.length} 合格。ブラウザのエラー 不合格 ${sorted.ng.length}・迷うもの ${sorted.ask.length}`);
process.exit(bad.length || sorted.stop ? 1 : 0);
