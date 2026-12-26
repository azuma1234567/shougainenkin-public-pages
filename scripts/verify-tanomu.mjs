// 「部分的に社労士に頼む」のカードの、画面の検査。手元のサーバー(next build のあとの next start)に向けて動かす。
//   npm run verify:tanomu -- http://localhost:3000            全部(1分くらい)
//   npm run verify:tanomu -- http://localhost:3000 キーボード   名前に「キーボード」が入る検査だけ
// 頼める先のサイト・Google へは、どこにも出ない(ブラウザの中で止める)。
// 計測は本番の住所でしか動かないので、ブラウザの中でだけ本番の住所を手元へ向ける(scripts/lib/production-host.mjs)。
import { createRequire } from "node:module";
import { chromium } from "playwright";
import { BAMEN, BUN, NAYAMI_KIJI, TANOMU_KIJI } from "../data/tanomu.ts";
import { OKIBA, TANOMU_SAKI } from "../data/tanomu-saki.ts";
import { gyouFor, muryouHref, oldestMonth, sakiFor, sakiHref, shitaFor } from "../lib/tanomu.ts";
import { COLUMNS } from "../lib/columns.ts";
import { asProductionSite } from "./lib/production-host.mjs";
import { sortBrowserErrors } from "./lib/browser-errors.mjs";
import { each, seki } from "./lib/seki.mjs";

const origin = (process.argv[2] ?? process.env.VERIFY_ORIGIN ?? "http://localhost:3000").replace(/\/$/, "");
const site = asProductionSite(origin);
const axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const ALL = Object.entries(TANOMU_KIJI).flatMap(([bamen, slugs]) => slugs.map((slug) => ({ slug, bamen })));
/* 場面ごとに1本。型のちがうコラム(ColumnArticle)が入るようにする */
const REI = { hajime: "hatachi-mae", shoshinbi: "shoshinbi-karute-nashi", shindansho: "shindansho-kaitekurenai", moushitate: "moushitatesho-kakikata", teishutsu: "teishutsusaki-yuusou", fushikyu: "fushikyuu-shinsa-seikyu", koushin: "koushin-kakuninhodo" };
const day = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
const KEY = "tanomu-card-dismissed", NAYAMI_KEY = "nayami-card-dismissed", COUNT = "nayami-card-count";

const results = [], errors = [];
const ok = (label, pass, note = "") => results.push({ label, pass: Boolean(pass), note: pass ? "" : typeof note === "string" ? note : JSON.stringify(note) });
const same = (label, got, want) => ok(label, JSON.stringify(got) === JSON.stringify(want), `${JSON.stringify(got)} ≠ ${JSON.stringify(want)}`);

await seki(8); /* 同時に開くのは 8 枚まで。ほかの検査と重なったら待つ */
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: site.args });
const ready = async (page) => { const slug = new URL(page.url()).pathname.replace("/columns/", ""); if (shitaFor(slug).dasu !== "nashi") await page.locator(".nayami-card").waitFor({ state: "attached", timeout: 10000 }).catch(() => {}); await page.waitForTimeout(300); };
/* measured: 本番の住所で開き、計測を動かす(送信はしない) */
async function open(path, { width = 375, height = 812, measured = false, local = {}, session = {}, init, ...options } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, ...options });
  await context.route((url) => !["localhost", "127.0.0.1", "shougainenkin-note.net"].includes(url.hostname), (route) => {
    const url = route.request().url();
    if (TANOMU_SAKI.some((saki) => new URL(saki.url).host === new URL(url).host)) return route.fulfill({ status: 200, contentType: "text/html", body: "<title>外のサイト</title>" });
    /* gtag.js は、読みこめたことにするだけ(中身は空)。イベントは dataLayer に積まれる */
    if (/googletagmanager\.com\/gtag/.test(url)) return route.fulfill({ status: 200, contentType: "text/javascript", body: "" });
    return route.abort();
  });
  if (measured) await context.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false, configurable: true });
    /* 手元では http で開くので、https でしか使えない randomUUID を補う(本番は https) */
    if (!crypto.randomUUID) crypto.randomUUID = () => `kensa-${Math.random().toString(36).slice(2)}`;
  });
  await context.addInitScript(([l, s]) => { try { if (!sessionStorage.getItem("kensa")) { sessionStorage.setItem("kensa", "1"); for (const [k, v] of Object.entries(l)) localStorage.setItem(k, v); for (const [k, v] of Object.entries(s)) sessionStorage.setItem(k, v); } } catch { /* 保存を止めた検査 */ } }, [local, session]);
  await context.addInitScript(() => { window.__cls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); });
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push({ text: e.message, url: page.url(), kind: "pageerror", path }));
  page.on("console", (m) => { if (m.type() === "error" && !/ERR_FAILED/.test(m.text())) errors.push({ text: m.text(), url: m.location().url, kind: "console", path }); });
  await page.goto((measured ? site.origin : origin) + path, { waitUntil: "load" });
  /* カードの部品は、表示が終わってから読まれる(components/ShitaCardAto.tsx) */
  if (options.javaScriptEnabled !== false) await ready(page);
  return { page, context, card: page.locator(".tanomu-card") };
}
const jump = (page, y) => page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y);
/* 「よくある質問」が画面に入る所(見出しが無ければ、いちばん下)まで進む */
const read = async (page, wait = 500) => {
  await page.evaluate(() => { const faq = document.getElementById("faq") ?? [...document.querySelectorAll("article h2")].find((h) => h.textContent.trim().startsWith("よくある質問")); scrollTo({ top: faq ? faq.getBoundingClientRect().top + scrollY - innerHeight + 60 : 1e7, behavior: "instant" }); });
  await page.waitForTimeout(wait);
};
const visible = (page, selector = ".nayami-card") => page.evaluate((s) => [...document.querySelectorAll(s)].filter((e) => e.getClientRects().length).length, selector);
const events = (page) => page.evaluate(() => (window.dataLayer ?? []).filter((e) => e?.[0] === "event" && /^(tanomu|nayami)_/.test(String(e[1]))).map((e) => [e[1], { ...e[2] }]));
const texts = (page, selector) => page.evaluate((s) => [...document.querySelectorAll(s)].map((e) => e.textContent), selector);
const links = (page) => page.evaluate(() => [...document.querySelectorAll(".tanomu-saki")].map((a) => ({ href: a.getAttribute("href"), target: a.target, rel: a.rel, parts: [".tanomu-name", ".tanomu-setsumei", ".tanomu-ryoukin b", ".tanomu-ryoukin small", ".p-visually-hidden"].map((s) => a.querySelector(s).textContent) })));
const row = (page, shurui) => page.locator(`.tanomu-card [data-shurui="${shurui}"]`);
/* カードの動きが止まるまで待つ */
const settle = async (page) => { await page.waitForTimeout(40); await page.waitForFunction(() => document.querySelector(".tanomu-card")?.getAnimations({ subtree: true }).every((a) => a.playState !== "running"), null, { timeout: 5000 }).catch(() => {}); await page.waitForTimeout(40); };
/* カードが画面に収まっているか・はみ出し・押せる高さ・SOS・ページの下の余白 */
const layout = (page) => page.evaluate(() => {
  const card = document.querySelector(".tanomu-card"), r = card.getBoundingClientRect(), wide = innerWidth >= 768;
  const naka = card.querySelector(".tanomu-naka"), sos = document.querySelector(".site-sos").getBoundingClientRect();
  const bad = [];
  if (document.documentElement.scrollWidth > innerWidth) bad.push("ページの横のはみ出し");
  if ([...card.querySelectorAll("*")].some((e) => { const x = e.getBoundingClientRect(); return x.width && !e.closest(".p-visually-hidden") && (x.right > r.right + 0.5 || x.left < r.left - 0.5); })) bad.push("カードの横のはみ出し");
  if ([...card.querySelectorAll("a, button")].some((e) => { const x = e.getBoundingClientRect(); return x.height < 43.9 || x.width < 43.9; })) bad.push("44px に足りない");
  if ([...card.querySelectorAll(".nayami-row")].some((e) => e.getBoundingClientRect().height < 52)) bad.push("行が 52px に足りない");
  if (r.height > innerHeight * 0.85 + 1) bad.push(`高さ ${r.height}`);
  if (wide ? r.width !== 420 || innerWidth - r.right > 40 : r.width !== innerWidth || Math.abs(r.bottom - innerHeight) > 0.5) bad.push(`場所 ${JSON.stringify(r)}`);
  if (r.top < sos.bottom && r.right > sos.left && sos.top < innerHeight && sos.bottom > 0) bad.push(`SOS にかかる ${r.top} < ${sos.bottom}`);
  if (Math.abs(parseFloat(document.body.style.paddingBottom) - (innerHeight - r.top)) > 1.5) bad.push(`余白 ${document.body.style.paddingBottom} / ${innerHeight - r.top}`);
  /* 動くのは中だけ。動くとき、「もどる」と × は残る */
  const head = card.querySelector(".nayami-head").getBoundingClientRect();
  if (naka && head.bottom > naka.getBoundingClientRect().top + 9) bad.push("頭と中が重なる");
  if (naka && r.bottom - naka.getBoundingClientRect().bottom < 10) bad.push("下の余白が無い");
  return bad;
});

const parts = {
  async "全コラム: 決めたものが1つだけ出る"() {
    await each(COLUMNS.map((c) => c.slug), 4, async (slug) => {
      const shita = shitaFor(slug);
      const { page, context, card } = await open(`/columns/${slug}`);
      ok(`${slug} 開いてすぐは出ていない`, (await visible(page)) === 0);
      await read(page);
      if (shita.dasu === "nashi") { await jump(page, 1e7); await page.waitForTimeout(300); }
      same(`${slug} 出る数(${shita.dasu})`, [await visible(page), await visible(page, ".tanomu-card")], { tanomu: [1, 1], nayami: [1, 0], nashi: [0, 0] }[shita.dasu]);
      if (shita.dasu === "tanomu") {
        same(`${slug} 1段目の文`, [await texts(page, ".tanomu-card .nayami-title"), await texts(page, ".tanomu-card .nayami-row"), await texts(page, ".tanomu-card .nayami-hoka a")], [[BAMEN[shita.bamen].midashi], gyouFor(shita.bamen).map((g) => g.text), [BUN.muryou]]);
        same(`${slug} 無料で聞ける所の行き先`, await card.locator(".nayami-hoka a").getAttribute("href"), `${muryouHref(slug)}?from=tanomu`);
        await settle(page);
        same(`${slug} 置き方`, await layout(page), []);
        /* いちばん下まで行っても、フッターが隠れない */
        await jump(page, 1e7); await page.waitForTimeout(100);
        ok(`${slug} フッターが隠れない`, await page.evaluate(() => document.querySelector(".site-footer").getBoundingClientRect().bottom <= document.querySelector(".tanomu-card").getBoundingClientRect().top + 1));
      }
      await context.close();
    });
    const other = [];
    for (const path of ["/", "/columns", "/dougu/moushitatesho", "/dougu/moushitatesho/insatsu", "/shinsei", "/check"]) if (/class="nayami-card/.test(await (await fetch(origin + path)).text())) other.push(path);
    same("コラムのほかのページには無い", other, []);
    const html = await (await fetch(`${origin}/columns/${REI.moushitate}`)).text();
    ok("はじめの HTML には、カードも先も入っていない", !/<aside[^>]*tanomu-card/.test(html) && !TANOMU_SAKI.some((saki) => html.includes(saki.url)));
  },

  async "2段目: 場面×頼み方×幅"() {
    const jobs = Object.entries(REI).flatMap(([bamen, slug]) => [320, 375, 430, 768, 1280].map((width) => ({ bamen, slug, width })));
    await each(jobs, 4, async ({ bamen, slug, width }) => {
      const { page, context, card } = await open(`/columns/${slug}`, { width, height: width === 320 ? 568 : width >= 768 ? 800 : 812 });
      await read(page); await settle(page);
      for (const { shurui, text } of gyouFor(bamen)) {
        const at = `${bamen} ${shurui} ${width}px`, want = sakiFor(bamen, shurui);
        await row(page, shurui).click(); await settle(page);
        same(`${at} 見出し`, await texts(page, ".tanomu-card .nayami-title"), [text.replace(/。$/, "")]);
        ok(`${at} 位置が見出しへ移る。印の輪は出さない`, await page.evaluate(() => document.activeElement.matches(".tanomu-card .nayami-title") && getComputedStyle(document.activeElement).outlineStyle === "none"));
        const got = await links(page);
        same(`${at} 決めた先だけが、全部出る`, got.map((l) => l.href).sort(), want.map(sakiHref).sort());
        if (want.length) {
          const of = (l) => want.find((s) => sakiHref(s) === l.href);
          same(`${at} 名前・説明・料金・札・読み上げの言葉`, got.map((l) => l.parts), got.map(of).map((s) => [s.name, s.setsumei, s.ryoukin, OKIBA[s.okiba], BUN.atarashiiTab]));
          ok(`${at} 新しいタブ・noopener・印(utm)は事務所だけ`, got.every((l) => l.target === "_blank" && l.rel === "noopener" && l.href.includes("utm_source=shougainenkin-note&utm_medium=referral&utm_campaign=tanomu") === !l.href.includes("coconala.com")));
          same(`${at} 注意書き`, await texts(page, ".tanomu-chuui p"), BUN.chuui(oldestMonth()));
          same(`${at} 「開発中」は出ない`, await visible(page, ".tanomu-kaihatsu"), 0);
        } else {
          same(`${at} システム開発中`, [await texts(page, ".tanomu-kaihatsu"), await texts(page, ".tanomu-card .nayami-hoka a"), await visible(page, ".tanomu-chuui")], [[BUN.kaihatsu], [BUN.muryou], 0]);
          same(`${at} 開発中のときの行き先`, await card.locator(".nayami-hoka a").getAttribute("href"), `${muryouHref(slug)}?from=tanomu`);
        }
        same(`${at} 置き方`, await layout(page), []);
        /* いちばん下まで行っても、フッターが隠れない(高さが変わったあとも) */
        await jump(page, 1e7); await page.waitForTimeout(80);
        ok(`${at} フッターが隠れない`, await page.evaluate(() => document.querySelector(".site-footer").getBoundingClientRect().bottom <= document.querySelector(".tanomu-card").getBoundingClientRect().top + 1));
        if (shurui === "makaseru" && want.length) {
          const s = await page.evaluate(() => { const n = document.querySelector(".tanomu-naka"), h = document.querySelector(".tanomu-card .nayami-head"), before = h.getBoundingClientRect().top; n.scrollTop = 1e6; const last = document.querySelector(".tanomu-chuui p:last-child").getBoundingClientRect(), card = document.querySelector(".tanomu-card").getBoundingClientRect(); return { moved: n.scrollTop, head: h.getBoundingClientRect().top - before, last: last.bottom <= card.bottom, over: n.scrollHeight > n.clientHeight }; });
          ok(`${at} 中だけ動く。最後の行まで見える`, s.moved > 0 && s.over && s.head === 0 && s.last, s);
        }
        await card.locator(".tanomu-modoru").click(); await settle(page);
        ok(`${at} もどると、押した行に位置がもどる`, await page.evaluate((s) => document.activeElement.dataset.shurui === s, shurui));
      }
      ok(`${bamen} ${width}px ずれ(CLS)なし`, (await page.evaluate(() => window.__cls)) < 0.001, await page.evaluate(() => window.__cls));
      await context.close();
    });
  },

  async "順番が変わる・数える"() {
    const slug = REI.moushitate, { page, context, card } = await open(`/columns/${slug}`, { measured: true });
    const common = { page_slug: slug, bamen: "moushitate" };
    await page.waitForFunction(() => (window.dataLayer ?? []).some((e) => e?.[0] === "event" && e[1] === "page_view"), null, { timeout: 15000 }).catch(() => {});
    same("出る前は、何も送らない", await events(page), []);
    await read(page); await settle(page);
    const want = [["tanomu_card_show", common]];
    same("出たら1回", await events(page), want);
    await jump(page, 0); await page.waitForTimeout(200);
    same("上へ戻っても、出たまま。もう送らない", [await visible(page), await events(page)], [1, want]);
    const orders = new Set();
    for (let i = 0; i < 6; i += 1) {
      await row(page, "makaseru").click(); orders.add((await links(page)).map((l) => l.href).join());
      await settle(page); await card.locator(".tanomu-modoru").click(); await settle(page);
      want.push(["tanomu_shurui_click", { ...common, shurui: "makaseru", saki_ari: "true" }], ["tanomu_back", { ...common, shurui: "makaseru" }]);
    }
    ok("並び順が、開くたびに変わる", orders.size >= 4, `${orders.size}とおり`);
    same("行・もどる", await events(page), want);
    for (const shurui of ["soudan", "miru", "makaseru"]) {
      await row(page, shurui).click(); await settle(page);
      want.push(["tanomu_shurui_click", { ...common, shurui, saki_ari: "true" }]);
      const list = await links(page);
      for (const [index, link] of list.entries()) {
        const saki = TANOMU_SAKI.find((s) => s.shurui === shurui && sakiHref(s) === link.href);
        const [popup] = await Promise.all([context.waitForEvent("page"), card.locator(".tanomu-saki").nth(index).click()]);
        await popup.waitForLoadState().catch(() => {});
        if (index === 0) same(`${shurui} 新しいタブの住所と、もとのページを渡さないこと`, [popup.url(), await popup.evaluate(() => window.opener)], [new URL(link.href).href, null]);
        await popup.close();
        want.push(["tanomu_out_click", { ...common, saki: saki.id, shurui, okiba: saki.okiba, kakaku: saki.kakaku, jun: index + 1 }]);
      }
      ok(`${shurui} 先を押しても、一覧のまま`, (await links(page)).map((l) => l.href).join() === list.map((l) => l.href).join());
      await card.locator(".tanomu-modoru").click(); await settle(page);
      want.push(["tanomu_back", { ...common, shurui }]);
    }
    same("先を押した数・何番目か", await events(page), want);
    /* 中ボタン・Cmd や Ctrl を押しながら・Enter・ダブルクリック */
    await row(page, "miru").click(); await settle(page);
    const id = async () => { const l = (await links(page))[0]; const s = TANOMU_SAKI.find((x) => x.shurui === "miru" && sakiHref(x) === l.href); return { ...common, saki: s.id, shurui: "miru", okiba: s.okiba, kakaku: s.kakaku, jun: 1 }; };
    want.push(["tanomu_shurui_click", { ...common, shurui: "miru", saki_ari: "true" }]);
    const first = card.locator(".tanomu-saki").first(), saki = await id();
    for (const [name, press] of [["中ボタン", () => first.click({ button: "middle" })], ["Cmd/Ctrl", () => first.click({ modifiers: ["ControlOrMeta"] })], ["Enter", () => first.press("Enter")], ["ダブルクリック", () => first.dblclick()]]) {
      const opened = []; const on = (p) => opened.push(p); context.on("page", on);
      await press();
      /* 新しいタブが開くのを待つ。開いたあとも 0.5 秒見て、2つめが開かないことまで確かめる */
      for (let i = 0; i < 100 && !opened.length; i += 1) await page.waitForTimeout(100);
      await page.waitForTimeout(500); context.off("page", on);
      for (const p of opened) await p.close();
      want.push(["tanomu_out_click", saki]);
      same(`${name}: 1回だけ数え、1つだけ開く`, [(await events(page)).length, opened.length], [want.length, 1]);
    }
    await first.click({ button: "right" }); await page.waitForTimeout(100); await page.keyboard.press("Escape").catch(() => {});
    same("右クリックだけでは数えない", (await events(page)).filter((e) => e[0] === "tanomu_out_click").length, want.filter((e) => e[0] === "tanomu_out_click").length);
    await context.close();
  },

  async "行の続け押し・閉じる・無料の行き先・開発中を数える"() {
    const common = { page_slug: REI.koushin, bamen: "koushin" }, dest = "/columns/nenkin-jimusho-soudan";
    const go = async (options = {}) => { const o = await open(`/columns/${REI.koushin}`, { measured: true, ...options }); await o.page.waitForFunction(() => (window.dataLayer ?? []).some((e) => e?.[1] === "page_view"), null, { timeout: 15000 }).catch(() => {}); await read(o.page); await settle(o.page); return o; };
    const click = (shurui, ari) => ["tanomu_shurui_click", { ...common, shurui, saki_ari: ari }], show = ["tanomu_card_show", common];
    await each([
      async () => {
        const { page, context } = await go();
        await row(page, "miru").dblclick(); await settle(page);
        same("行のダブルクリック: 2段目が開くだけ", [await events(page), await visible(page, ".tanomu-kaihatsu")], [[show, click("miru", "false")], 1]);
        await page.locator(".tanomu-card .nayami-close").click(); await page.waitForTimeout(150);
        same("2段目で × を押すと消える。dan は2", [await events(page), await visible(page)], [[show, click("miru", "false"), ["tanomu_card_dismiss", { ...common, dan: 2 }]], 0]);
        same("残すのは、閉じた日付だけ・出した回数だけ", await page.evaluate(([a, b, c]) => [localStorage.getItem(a), localStorage.getItem(b), sessionStorage.getItem(c), document.body.style.paddingBottom], [KEY, NAYAMI_KEY, COUNT]), [day(0), null, "1", ""]);
        await page.goto(`${site.origin}/columns/${REI.hajime}`); await ready(page); await read(page);
        same("ほかのコラムでも、出ない", await visible(page), 0);
        await page.goto(`${site.origin}/columns/${NAYAMI_KIJI[0]}`); await ready(page); await read(page);
        same("悩みのカードは、別の日付なので出る", await visible(page), 1);
        await context.close();
      },
      async () => {
        const { page, context } = await go();
        await page.locator(".tanomu-card .nayami-close").click();
        same("1段目で ×。dan は1", (await events(page)).at(-1), ["tanomu_card_dismiss", { ...common, dan: 1 }]);
        await context.close();
      },
      async () => {
        const { page, context, card } = await go();
        const [popup] = await Promise.all([context.waitForEvent("page"), card.locator(".nayami-hoka a").click({ modifiers: ["ControlOrMeta"] })]); await popup.close();
        same("無料の行き先を新しいタブで: 数えて、カードは残る", [(await events(page)).at(-1), await visible(page)], [["tanomu_free_click", { ...common, dan: 1, dest }], 1]);
        await row(page, "makaseru").click(); await settle(page);
        await card.locator(".nayami-hoka a").click(); await page.waitForURL("**/nenkin-jimusho-soudan?from=tanomu");
        same("開発中の所から無料の行き先へ: dan は2。1回だけ", (await events(page)).filter((e) => e[0] === "tanomu_free_click"), [1, 2].map((dan) => ["tanomu_free_click", { ...common, dan, dest }]));
        await page.waitForTimeout(600); await read(page);
        same("着いた先では、カードを出さない", await visible(page), 0);
        await context.close();
      },
    ], 2, (run) => run());
  },

  async "7日・3回・節を指定・保存を止めた端末・下に広告"() {
    const at = async (label, want, path, options = {}) => { const { page, context } = await open(path, options); await read(page, 600); same(label, await visible(page), want); await context.close(); };
    const url = `/columns/${REI.shindansho}`;
    await each([
      () => at("閉じて6日目は、出ない", 0, url, { local: { [KEY]: day(6) } }),
      () => at("閉じて8日目は、出る", 1, url, { local: { [KEY]: day(8) } }),
      () => at("悩みのカードを閉じた日付は、かかわらない", 1, url, { local: { [NAYAMI_KEY]: day(1) } }),
      () => at("この訪問で2回出たあとは、出る", 1, url, { session: { [COUNT]: "2" } }),
      () => at("この訪問で3回出たあとは、出ない", 0, url, { session: { [COUNT]: "3" } }),
      () => at("節を指定して来た人には、出さない", 0, `${url}#faq`),
      () => at("保存を止めた端末でも、出る", 1, url, { init: () => { for (const k of ["localStorage", "sessionStorage"]) Object.defineProperty(window, k, { get() { throw new Error("no"); } }); } }),
      async () => { const { page, context } = await open(url, { javaScriptEnabled: false }); same("JavaScript が動かないときは、出ない", await page.locator(".nayami-card").isVisible(), false); await context.close(); },
      async () => {
        const { page, context } = await open(url);
        await page.evaluate(() => { const ad = document.createElement("ins"); ad.className = "adsbygoogle"; ad.dataset.anchorStatus = "displayed"; document.body.append(ad); });
        await read(page, 700); same("下に広告が出ているあいだは、待つ", await visible(page), 0);
        await page.evaluate(() => { document.querySelector("ins[data-anchor-status]").dataset.anchorStatus = "dismissed"; });
        await page.waitForTimeout(1300); same("広告が消えたら、出る", await visible(page), 1);
        await page.emulateMedia({ media: "print" }); same("印刷では出さない", await visible(page), 0);
        await context.close();
      },
      async () => {
        const slugs = [REI.shoshinbi, REI.fushikyu, REI.hajime, REI.koushin], got = [];
        const { page, context } = await open(`/columns/${slugs[0]}`);
        for (const slug of slugs) { await page.goto(`${origin}/columns/${slug}`); await ready(page); await read(page); got.push(await visible(page)); }
        same("続けて読むと、3本目までは出て、4本目は出ない", got, [1, 1, 1, 0]); await context.close();
      },
    ], 2, (run) => run());
  },

  async "キーボードだけで動かす"() {
    const { page, context, card } = await open(`/columns/${REI.moushitate}`, { measured: true });
    await read(page); await settle(page);
    same("出ても、位置は移さない", await page.evaluate(() => document.activeElement.tagName), "BODY");
    await page.evaluate(() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }))); await page.keyboard.press("Escape");
    same("カードの外の Esc では、消えない", await visible(page), 1);
    const now = () => page.evaluate(() => { const e = document.activeElement; return { text: e.getAttribute("aria-label") ?? e.textContent, ring: getComputedStyle(e).outlineStyle !== "none", card: Boolean(e.closest(".tanomu-card")) }; });
    await card.locator(".nayami-close").focus();
    const seen = [];
    for (const { text } of gyouFor("moushitate")) { await page.keyboard.press("Tab"); seen.push((await now()).text === text && (await now()).ring); }
    await page.keyboard.press("Tab"); seen.push((await now()).text === BUN.muryou && (await now()).ring);
    same("Tab で、×→行→リンクの順。印の輪が出る", seen, [true, true, true, true]);
    await page.keyboard.press("Tab"); ok("カードの外へ出られる(閉じこめない)", !(await now()).card, await now());
    await page.keyboard.press("Shift+Tab"); await page.keyboard.press("Shift+Tab"); await page.keyboard.press("Enter"); await settle(page);
    const title = await now(); ok("Enter で2段目へ。見出しに位置が移り、輪が出る", title.text === "この作業だけ任せたい" && title.ring, title);
    for (let i = 0; i < 7; i += 1) await page.keyboard.press("Tab");
    ok("Tab で、7つの先を順に。見えない所の先も、画面に入る", await page.evaluate(() => { const e = document.activeElement, r = e.getBoundingClientRect(), n = e.closest(".tanomu-naka")?.getBoundingClientRect(); return e === [...document.querySelectorAll(".tanomu-saki")].at(-1) && r.top >= n.top - 1 && r.bottom <= n.bottom + 1; }));
    const [popup] = await Promise.all([context.waitForEvent("page"), page.keyboard.press("Enter")]); await popup.close();
    same("Enter で先を開く", (await events(page)).at(-1)?.[1].jun, 7);
    for (let i = 0; i < 12 && (await now()).text !== BUN.modoru; i += 1) await page.keyboard.press("Shift+Tab");
    const back = await now(); ok("さかのぼって「もどる」へ", back.text === BUN.modoru && back.ring, back);
    await page.keyboard.press("Enter"); await settle(page);
    const again = await now(); ok("「もどる」で、押した行へ。輪が出る", again.text === "この作業だけ任せたい。" && again.ring, again);
    await page.keyboard.press("Escape"); await page.waitForTimeout(100);
    same("カードの中の Esc で消える", [await visible(page), (await events(page)).at(-1)?.[0]], [0, "tanomu_card_dismiss"]);
    await context.close();
  },

  async "読み上げと見た目の値"() {
    await each(Object.entries(REI), 4, async ([bamen, slug]) => {
      for (const width of [375, 1280]) {
        const { page, context } = await open(`/columns/${slug}`, { width, reducedMotion: "reduce" });
        await read(page); await page.addScriptTag({ path: axePath });
        const axe = async (label) => same(`${slug} ${width}px ${label} 自動検査の指摘なし`, await page.evaluate(() => window.axe.run(".tanomu-card").then((r) => r.violations.map((v) => `${v.id} ${v.nodes[0].html.slice(0, 80)}`))), []);
        await axe("1段目");
        /* 見出しの字が、サイトの書体に全部ある(端末の書体がまざらない) */
        const cdp = await context.newCDPSession(page); await cdp.send("DOM.enable"); await cdp.send("CSS.enable");
        const fonts = async () => { const { root } = await cdp.send("DOM.getDocument"); const { nodeId } = await cdp.send("DOM.querySelector", { nodeId: root.nodeId, selector: ".tanomu-card .nayami-title" }); return (await cdp.send("CSS.getPlatformFontsForNode", { nodeId })).fonts.filter((f) => !f.isCustomFont).map((f) => `${f.familyName}×${f.glyphCount}`); };
        await page.evaluate(() => document.fonts.ready); same(`${slug} ${width}px 1段目の見出しの書体`, await fonts(), []);
        same(`${slug} ${width}px 見た目の値`, await page.evaluate(() => { const c = document.querySelector(".tanomu-card"), s = getComputedStyle, t = s(c.querySelector(".nayami-title")), r = s(c.querySelector(".nayami-row")), k = s(c); return [t.fontSize, t.fontWeight, t.lineHeight, r.fontSize, r.fontWeight, r.borderTopWidth, r.borderTopColor, r.borderRadius, r.padding, s(c.querySelector(".nayami-list")).rowGap, k.padding, k.borderTopLeftRadius, k.borderTopWidth, k.boxShadow, k.animationName]; }),
          ["19px", "700", "28.5px", "15px", "700", "1px", "rgb(185, 207, 191)", "10px", "12px 14px", "6px", "14px 18px 18px", "18px", "1px", "rgba(34, 51, 43, 0.16) 0px -8px 28px 0px", "none"]);
        for (const { shurui, text } of gyouFor(bamen)) {
          await row(page, shurui).click(); await page.waitForTimeout(60);
          ok(`${slug} ${width}px ${shurui} 動きを減らす設定では、動かさない`, await page.evaluate(() => document.querySelector(".tanomu-card").getAnimations({ subtree: true }).length === 0));
          await axe(text); same(`${slug} ${width}px ${shurui} 2段目の見出しの書体`, await fonts(), []);
          if (sakiFor(bamen, shurui).length) same(`${slug} ${width}px ${shurui} 先の1行の値`, await page.evaluate(() => { const s = (q) => getComputedStyle(document.querySelector(`.tanomu-saki ${q}`)); return [s(".tanomu-name").fontSize, s(".tanomu-name").fontWeight, s(".tanomu-setsumei").fontSize, s(".tanomu-setsumei").color, s("b").fontSize, s("b").fontWeight, s("small").fontSize, s("small").borderTopWidth]; }), ["15px", "700", "13px", "rgb(82, 102, 91)", "13px", "700", "11px", "1px"]);
          await page.locator(".tanomu-modoru").click(); await page.waitForTimeout(60);
        }
        same(`${slug} ${width}px 補足の領域として名前が付く`, await page.evaluate(() => { const c = document.querySelector(".tanomu-card"); return [c.tagName, c.getAttribute("aria-label"), c.getAttribute("aria-modal")]; }), ["ASIDE", BAMEN[bamen].midashi, null]);
        await context.close();
      }
    });
  },

  async "確認用の一覧(?tanomu=kakunin)"() {
    const { page, context } = await open(`/columns/${REI.moushitate}?tanomu=kakunin`);
    await read(page); await settle(page); await row(page, "miru").click(); await settle(page);
    await page.locator(".kakunin li").nth(1).waitFor({ timeout: 5000 }).catch(() => {});
    const list = await texts(page, ".kakunin li");
    ok("送ったイベントが、順に並ぶ", list.length === 2 && list[0].includes("tanomu_card_show") && list[1].includes('"saki_ari":"true"'), list);
    ok("カードにかぶらない", await page.evaluate(() => document.querySelector(".tanomu-card").getBoundingClientRect().bottom <= document.querySelector(".kakunin").getBoundingClientRect().top + 1));
    await context.close();
    const plain = await open(`/columns/${REI.moushitate}`); await read(plain.page);
    same("印が無ければ、出ない", await visible(plain.page, ".kakunin"), 0); await plain.context.close();
  },
};

const only = process.argv[3];
const chosen = Object.entries(parts).filter(([name]) => !only || name.includes(only));
const run = async ([name, part]) => { const t = Date.now(); try { await part(); } catch (error) { ok(`${name}: 途中で止まった`, false, error.stack.split("\n").slice(0, 4).join(" ")); } console.log(`・${name} ${Math.round((Date.now() - t) / 1000)}秒`); };
/* 混みすぎると、時間を計る検査がずれる。ページをたくさん開く3つは順番に、ほかはその横で2つずつ動かす */
const heavy = chosen.filter(([name]) => /全コラム|2段目|見た目/.test(name)), light = chosen.filter((part) => !heavy.includes(part));
const line = async (list) => { while (list.length) await run(list.shift()); };
try { await Promise.all([line(heavy), line(light), line(light)]); } finally { await browser.close(); }

const bad = results.filter((r) => !r.pass);
for (const r of bad) console.log(`NG  ${r.label}  ${r.note}`);
const sorted = sortBrowserErrors(errors, origin);
for (const kind of ["ng", "ask", "ad"]) for (const e of sorted[kind]) console.log(`ブラウザのエラー(${kind})  ${e.path}  ${e.text}  ${e.url}`);
console.log(`tanomu: ${results.length - bad.length} / ${results.length} 合格。ブラウザのエラー 不合格 ${sorted.ng.length}・迷うもの ${sorted.ask.length}`);
process.exit(bad.length || sorted.stop ? 1 : 0);
