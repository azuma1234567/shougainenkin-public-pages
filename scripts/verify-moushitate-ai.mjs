// 申立書の道具で AI を使う所の、画面の検査(2026-12-28)。
//   npm run verify:moushitate-ai -- http://localhost:3000 [名前の一部]      SHOTS=<フォルダ> を付けると、絵も残す
//   NEXT_PUBLIC_TURNSTILE_SITE_KEY を付けて組み立てたものに流す(鍵が無いと、AI のボタンが出ない)。
// 中継サーバーと Turnstile は、ブラウザの中でにせものに置きかえる。外へは何も出ない。答えは架空。
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
import { asProductionSite } from "./lib/production-host.mjs";
import { sortBrowserErrors } from "./lib/browser-errors.mjs";
import { each, seki } from "./lib/seki.mjs";
import { emptyState } from "../data/moushitatesho/types.ts";
import { AI, AI_KOMATTA, DOUI, DOUI_VERSION } from "../data/moushitatesho/ai-doui.ts";

const origin = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, ""), only = process.argv[3], shots = process.env.SHOTS;
if (shots) mkdirSync(shots, { recursive: true });
const site = asProductionSite(origin), axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const PATH = "/dougu/moushitatesho", DRAFT = "shougainenkin-note:moushitatesho:v3", KEY_DOUI = `shougainenkin-note:moushitatesho:ai-doui`;
const NASHI = "AIを使わずに、文にする", ATTEIRU = "合っている（用紙に入れる）", KAKUNIN = "できた文を、確かめてください";
const results = [], errors = [];
const ok = (label, pass, note = "") => results.push({ label, pass: Boolean(pass), note: pass ? "" : typeof note === "string" ? note : JSON.stringify(note) });
const same = (label, got, want) => ok(label, JSON.stringify(got) === JSON.stringify(want), `${JSON.stringify(got)} ≠ ${JSON.stringify(want)}`);
await seki(4);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: [...site.args, "--lang=ja-JP"], env: { ...process.env, LANG: "ja_JP.UTF-8" } });

/* 請求者の欄・ほかの期間には、送られてはいけない目印を入れておく */
const HIMITSU = ["見本 花子", "東京都見本区", "090-0000-1111", "09000001111", "ほかの期間の文", "べつの病院"];
const waku = (id, more) => ({ id, from: "2019-04", to: "2021-03", jushin: true, kikan: "みほんクリニック", text: "", ...more });
const draft = (more = {}, first = {}) => ({
  ...emptyState(),
  byoumei: "うつ病", hatsubyou: "2018-04-10", shoshin: "2019-02-05",
  waku: [waku("a", { kotae: { tsuuin: { erabi: ["月に1回くらい"], hitokoto: "" }, tasuke: { erabi: ["食事のしたく"], hitokoto: "母が週に3回来て、作りおきをしてくれた" } }, ...first }), waku("b", { from: "2021-04", to: "", kikan: "べつの病院", text: "ほかの期間の文です。" })],
  seikyuusha: { name: "見本 花子", address: "東京都見本区1-2-3", tel: "090-0000-1111" }, ...more,
});
const BUN = "通院は月に1回くらいでした。食事のしたくは、母が週に3回来て、作りおきをしてくれました。";

/* kaeru: にせの中継サーバーの返事。turnstile: "ok" | "ng" | "yobenai" */
async function open({ d = draft(), width = 390, kaeru = () => ({ status: 200, body: { bun: BUN, kiken: false, nokori: 19 } }), turnstile = "ok", douiZumi = false, measured = false, path = PATH, slow = 0, matsu = AI.tsunagu, tsuraiMiru = false } = {}) {
  const context = await browser.newContext({ locale: "ja-JP", viewport: { width, height: width < 700 ? 844 : 900 }, deviceScaleFactor: shots ? 2 : 1, hasTouch: width < 700, isMobile: width < 700, reducedMotion: "reduce" });
  const soto = [], okutta = [];
  await context.route((url) => !["localhost", "127.0.0.1", "shougainenkin-note.net"].includes(url.hostname), async (route) => {
    const r = route.request(), url = r.url();
    if (/googletagmanager\.com\/gtag/.test(url)) return route.fulfill({ status: 200, contentType: "text/javascript", body: "" });
    if (/challenges\.cloudflare\.com/.test(url)) {
      soto.push("turnstile");
      if (turnstile === "yobenai") return route.abort();
      return route.fulfill({ status: 200, contentType: "text/javascript", body: `window.turnstile={render:(el,o)=>{window.__ts=(window.__ts||0)+1;setTimeout(()=>${turnstile === "ok" ? 'o.callback("shirushi-"+window.__ts)' : 'o["error-callback"]("300010")'},20);return "x"},remove(){}}` });
    }
    if (/\/api\/web\/statement/.test(url)) {
      const headers = { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type", "access-control-allow-methods": "POST" };
      if (r.method() === "OPTIONS") return route.fulfill({ status: 204, headers });
      soto.push("chuukei"); okutta.push({ body: r.postDataJSON(), headers: r.headers() });
      if (slow) await new Promise((x) => setTimeout(x, slow));
      const a = kaeru(okutta.length); if (a === "kireru") return route.abort().catch(() => {});
      return route.fulfill({ status: a.status, headers, contentType: "application/json", body: JSON.stringify(a.body) }).catch(() => {});
    }
    return route.abort();
  });
  if (measured) await context.addInitScript(() => { Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false, configurable: true }); if (!crypto.randomUUID) crypto.randomUUID = () => `00000000-0000-4000-8000-${Math.random().toString().slice(2, 14).padEnd(12, "0")}`; });
  await context.addInitScript(([k, v, dk, dv]) => { if (sessionStorage.getItem("kensa")) return; sessionStorage.setItem("kensa", "1"); if (v) localStorage.setItem(k, v); if (dv) localStorage.setItem(dk, dv); }, [DRAFT, d && JSON.stringify(d), KEY_DOUI, douiZumi ? JSON.stringify({ version: douiZumi === true ? DOUI_VERSION : douiZumi, at: "2026-12-28T00:00:00.000Z" }) : ""]);
  /* 画面が変わるたびに見る: 「合っている」があるのに、相談窓口の案内が無い瞬間が1度でもあったか */
  if (tsuraiMiru) await context.addInitScript(([atteiru, go]) => {
    const m = (window.__tsurai = { mita: 0, nai: 0 });
    new MutationObserver(() => { if (![...document.querySelectorAll(".mt-kakunin button")].some((e) => e.textContent === atteiru)) return; m.mita += 1; if (![...document.querySelectorAll(".mt-kakunin a")].some((e) => e.textContent === go)) m.nai += 1; }).observe(document, { childList: true, subtree: true });
  }, [ATTEIRU, AI.tsuraiGo]);
  const page = await context.newPage(); page.setDefaultTimeout(7000);
  page.on("pageerror", (e) => errors.push({ text: e.message, url: page.url(), kind: "pageerror", path }));
  page.on("console", (m) => { if (m.type() === "error" && !/ERR_FAILED|status of (4|5)\d\d/.test(m.text())) errors.push({ text: m.text(), url: m.location().url, kind: "console", path }); });
  await page.goto((measured ? site.origin : origin) + path, { waitUntil: "load" });
  if (d) { await page.getByRole("button", { name: "続きから", exact: true }).click(); await next(page, 2); await btn(page, matsu).waitFor(); }
  return { page, context, soto, okutta };
}
const next = async (page, n = 1) => { for (let i = 0; i < n; i += 1) { await page.locator(".mt-next").click(); await page.waitForTimeout(80); } };
const btn = (p, name) => p.getByRole("button", { name, exact: true }).first();
const h3 = (p, name) => p.getByRole("heading", { level: 3, name, exact: true });
const draftOf = async (page) => { await page.waitForTimeout(700); return page.evaluate((k) => JSON.parse(localStorage.getItem(k)), DRAFT); };
const shot = async (page, name) => { if (!shots) return; const s = await page.addStyleTag({ content: ".mt-progress, .mt-bar { position: static !important; }" }); await page.waitForTimeout(250); await page.screenshot({ path: `${shots}/${name}.png`, fullPage: true }); await s.evaluate((e) => e.remove()); };
const axe = async (page, at) => { await page.addScriptTag({ path: axePath }); same(`${at}: 読み上げの検査(axe)`, (await page.evaluate(async () => (await window.axe.run(".mt", { resultTypes: ["violations"] })).violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(" ")}`)))).slice(0, 4), []); };
const look = async (page, at) => same(`${at}: はみ出し・押せる高さ`, await page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, ...[...document.querySelectorAll(".mt-screen *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 1 && !e.closest(".mt-lp-crop, .mt-kaita, .mt-capacity-probe, .p-visually-hidden, pre") && (r.right > innerWidth + 0.5 || r.left < -0.5 || (e.matches("button, input:not([type=radio]):not([type=checkbox]), textarea, .mt-choice, summary") && r.height < 43.9)); }).map((e) => `${e.className || e.tagName} ${e.textContent.slice(0, 12)}`).slice(0, 4)]), [0]);
const aiOsu = async (page) => { await btn(page, AI.tsunagu).click(); };
const doui = async (page) => { await btn(page, DOUI.doui).click(); };

const parts = {
  async "同意の前: 何も送らない"() {
    const { page, context, soto, okutta } = await open();
    ok("AI のボタンがある", await btn(page, AI.tsunagu).isVisible()); ok("AI を使わないボタンもある", await btn(page, NASHI).isVisible());
    await aiOsu(page); await h3(page, DOUI.title).waitFor(); await page.waitForTimeout(400);
    same("同意の画面を開いても、外へ何も出ていない", soto, []);
    for (const [t, d] of DOUI.items) ok(`同意の文: ${t}`, (await page.locator(".mt-doui dl").innerText()).includes(d));
    ok("米国の制度を確かめる案内が、同意のボタンより前", await page.evaluate(() => !!(document.querySelector(".mt-doui-gaikoku a").compareDocumentPosition(document.querySelector(".mt-doui .kz-button")) & 4)));
    same("見出しへ移る(読み上げ)", await page.evaluate(() => document.activeElement?.id), "mt-doui-h");
    await page.locator(".mt-okuru summary").click(); const miseru = await page.locator(".mt-okuru pre").innerText();
    await axe(page, "同意"); await look(page, "同意"); await shot(page, "doui");
    same("同意の記録は、まだ無い", await page.evaluate((k) => localStorage.getItem(k), KEY_DOUI), null);
    await doui(page); await h3(page, KAKUNIN).waitFor();
    same("同意のあと、確認のしくみ → 中継サーバーの順に1回ずつ", soto, ["turnstile", "chuukei"]);
    const [{ body, headers }] = okutta;
    same("送る中身の項目", Object.keys(body).sort(), ["byouin", "byoumei", "doui", "from", "jushin", "kagi", "text", "to", "token"]);
    ok("見せた中身と、送った中身が同じ", miseru.startsWith(body.text) && miseru.includes(body.byouin) && miseru.includes(body.from), { miseru, body });
    for (const h of HIMITSU) ok(`送った中身に「${h}」が無い`, !JSON.stringify(body).includes(h));
    ok("クッキーを付けない", !headers.cookie); ok("匿名の番号は、でたらめな番号", /^[0-9a-f-]{36}$/.test(body.kagi), body.kagi);
    const rec = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)), KEY_DOUI); same("同意の記録は、版と日時だけ", [Object.keys(rec).sort(), rec.version], [["at", "version"], DOUI_VERSION]);
    await context.close();
  },
  async "できた文: 合っているまで用紙に入らない"() {
    const { page, context, okutta } = await open({ douiZumi: true, kaeru: (n) => ({ status: 200, body: { bun: n === 1 ? `${BUN}毎日泣いていました。` : BUN, kiken: false, nokori: 20 - n } }) });
    await aiOsu(page); await h3(page, KAKUNIN).waitFor();
    ok("2回目からは、同意をたずねない", !(await h3(page, DOUI.title).count()));
    await page.locator(".mt-tashita mark").first().waitFor();
    ok("足された言葉に色が付く", (await page.locator(".mt-tashita mark").allInnerTexts()).join("").includes("泣"), await page.locator(".mt-tashita").innerText());
    ok("残りの回数", (await page.locator(".mt-kakunin").innerText()).includes("今月あと19回"));
    await axe(page, "確かめる"); await look(page, "確かめる"); await shot(page, "kakunin");
    same("まだ用紙に入っていない", (await draftOf(page)).waku[0].text, "");
    await page.locator(".mt-kakunin textarea").fill(BUN); await page.waitForTimeout(100);
    ok("自分で消すと、色も消える", !(await page.locator(".mt-tashita mark").count()));
    await btn(page, AI.mouichido).click(); await page.waitForFunction(() => document.querySelector(".mt-kakunin")?.textContent.includes("今月あと18回"));
    same("もう一度で、2回目を送る。印は使い回さない", [okutta.length, new Set(okutta.map((x) => x.body.token)).size, new Set(okutta.map((x) => x.body.kagi)).size], [2, 2, 1]);
    await btn(page, ATTEIRU).click(); same("合っている → 用紙に入る", (await draftOf(page)).waku[0].text, BUN);
    same("ほかの期間は変わらない", (await draftOf(page)).waku[1].text, "ほかの期間の文です。");
    await context.close();
  },
  async "送る前に止める: 数字・長すぎ・答えなし"() {
    for (const [name, hito] of [["電話番号", "電話は090-1234-5678です"], ["年金番号", "番号は1234-567890"], ["全角の番号", "０９０１２３４５６７８へ"]]) {
      const { page, context, soto } = await open({ douiZumi: true, d: draft({}, { kotae: { shoujouKotoba: { erabi: [], hitokoto: hito } } }) });
      await aiOsu(page); await h3(page, AI_KOMATTA.bangou).waitFor(); await page.waitForTimeout(200); same(`${name}: 何も送らない`, soto, []);
      if (name === "電話番号") { await axe(page, "止めた"); await shot(page, "bangou"); }
      await btn(page, "答えを直す").click(); ok(`${name}: 答えに戻れて、答えが残る`, await page.locator("textarea").evaluateAll((e, v) => e.some((x) => x.value === v), hito)); await context.close();
    }
    const { page, context, soto } = await open({ douiZumi: true, d: draft({}, { kotae: {} }) });
    await aiOsu(page); ok("答えが無いときは、そう出す", await page.getByText("まだ答えがありません").first().isVisible()); same("何も送らない", soto, []); await context.close();
  },
  async "うまくいかないとき"() {
    const cases = [["tanmatsu", 429], ["moto", 429], ["zentai", 429], ["hito", 403], ["shippai", 502], ["tomatteiru", 503]];
    await Promise.all(cases.map(async ([error, status]) => {
      const { page, context } = await open({ douiZumi: true, kaeru: () => ({ status, body: { error } }) });
      await aiOsu(page); await h3(page, AI_KOMATTA[error]).waitFor(); ok(`${error}: 理由と、答えが残っていること`, await page.getByText(AI.nokotteiru).isVisible());
      if (error === "zentai") { await axe(page, "上限"); await look(page, "上限"); await shot(page, "jougen"); }
      await btn(page, NASHI).click(); await h3(page, KAKUNIN).waitFor(); ok(`${error}: AI を使わずに文にできる`, (await page.locator(".mt-kakunin textarea").inputValue()).length > 5);
      ok(`${error}: AI の知らせは出ない`, !(await page.locator(".mt-tashita").count())); await context.close();
    }));
    for (const [name, o, text] of [["通信が切れた", { kaeru: () => "kireru" }, AI_KOMATTA.tsuushin], ["確認が通らない", { turnstile: "ng" }, AI_KOMATTA.hito], ["確認のしくみを読めない", { turnstile: "yobenai" }, AI_KOMATTA.tsuushin]]) {
      const { page, context, okutta } = await open({ douiZumi: true, ...o }); await aiOsu(page); await h3(page, text).waitFor(); ok(`${name}: 理由が出る`, true);
      if (o.turnstile) same(`${name}: 中身は送らない`, okutta.length, 0); await context.close();
    }
    const { page, context } = await open({ douiZumi: true, slow: 3000 }); await aiOsu(page); await h3(page, AI.matsu).waitFor(); await axe(page, "待つ"); await shot(page, "matsu");
    await btn(page, AI.yameru).click(); await h3(page, AI.yameta).waitFor(); await page.waitForTimeout(3300); ok("やめたあとで、文が勝手に入らない", await h3(page, AI.yameta).isVisible()); await context.close();
  },
  async "同意: 取り消し・版が変わったとき・しない"() {
    { const { page, context, soto } = await open({ douiZumi: true }); await btn(page, AI.torikeshi).click(); ok("取り消したと出る", await page.getByText(AI.torikeshita).isVisible());
      same("記録が消える", await page.evaluate((k) => localStorage.getItem(k), KEY_DOUI), null); await aiOsu(page); await h3(page, DOUI.title).waitFor(); same("取り消したあとは、もう一度たずねる。送らない", soto, []); await context.close(); }
    { const { page, context, soto } = await open({ douiZumi: "web-0-claude" }); ok("古い版の同意は、同意していることにしない", !(await btn(page, AI.torikeshi).count())); await aiOsu(page); await h3(page, DOUI.title).waitFor(); same("版が変わったら、もう一度たずねる。送らない", soto, []); await context.close(); }
    { const { page, context, soto } = await open(); await aiOsu(page); await btn(page, DOUI.nashi).click(); await h3(page, KAKUNIN).waitFor(); await btn(page, ATTEIRU).click();
      ok("同意しなくても、用紙に入る", (await draftOf(page)).waku[0].text.length > 5); same("外へ何も出ていない", soto, []); same("同意の記録は無い", await page.evaluate((k) => localStorage.getItem(k), KEY_DOUI), null);
      await next(page, 1); await context.close(); }
  },
  async "つらい気持ち・見本"() {
    /* 案内は、文・「合っている」と同時に出す(あとから読みこむ部品に入れない)。最長2秒待っても出なければ不合格 */
    const TSURAI = "消えたいと思うことがありました。", annai = async (page, at) => {
      const link = page.getByRole("link", { name: AI.tsuraiGo });
      ok(`${at}: 相談窓口への案内が出る(最長2秒)`, await link.waitFor({ timeout: 2000 }).then(() => true, () => false));
      const m = await page.evaluate(() => window.__tsurai); ok(`${at}: 「合っている」があるのに案内が無い瞬間は、1度も無い`, m.mita > 0 && m.nai === 0, m);
      same(`${at}: 行き先`, await link.getAttribute("href", { timeout: 2000 }).catch(() => null), "/soudan#sos");
    };
    { const { page, context } = await open({ douiZumi: true, tsuraiMiru: true, kaeru: () => ({ status: 200, body: { bun: TSURAI, kiken: true, nokori: 3 } }) }); await aiOsu(page); await h3(page, KAKUNIN).waitFor();
      await annai(page, "つないだとき"); await btn(page, AI.mouichido).click(); await h3(page, KAKUNIN).waitFor(); await annai(page, "もう一度つないだとき"); await context.close(); }
    { const { page, context } = await open({ d: draft({}, { kouho: { bun: TSURAI, dekita: TSURAI, ai: true, tsurai: true } }), matsu: ATTEIRU, tsuraiMiru: true }); await annai(page, "下書きの続きから開いたとき"); await context.close(); }
    { const { page, context } = await open({ douiZumi: true }); await aiOsu(page); await h3(page, KAKUNIN).waitFor(); await page.locator(".mt-tashita").waitFor(); ok("つらい気持ちが無いときは、案内を出さない", !(await page.getByRole("link", { name: AI.tsuraiGo }).count())); await context.close(); }
    { const { page, context, soto } = await open({ d: null }); await page.getByRole("button", { name: /見本で試す/ }).first().click(); await page.waitForTimeout(400);
      for (let i = 0; i < 4 && !(await btn(page, AI.tsunagu).count()); i += 1) { const s = page.getByRole("radio", { name: "質問に答えて書く" }).or(page.getByRole("button", { name: "質問に答えて書く", exact: true })).or(page.getByRole("tab", { name: "質問に答えて書く" })); if (await s.count()) { await s.first().click(); await page.waitForTimeout(200); const back = page.getByRole("button", { name: /^(答えを直す|質問に答えて書く)$/ }); if (!(await btn(page, AI.tsunagu).count()) && await back.count()) await back.last().click(); } else await next(page); await page.waitForTimeout(200); }
      if (await btn(page, AI.tsunagu).count()) { await aiOsu(page); await page.waitForTimeout(900); ok("見本: 送っていないと出る", (await page.locator(".mt").innerText()).includes(AI.mihon) || (await page.getByText("まだ答えがありません").count()) > 0, (await page.locator(".mt").innerText()).slice(0, 300)); }
      else ok("見本: AI のボタンまで行ける", false, (await page.locator(".mt").innerText()).slice(0, 400));
      same("見本: 外へ何も出ていない", soto, []); same("見本: 同意の記録も作らない", await page.evaluate((k) => localStorage.getItem(k), KEY_DOUI), null); await context.close(); }
  },
  async "数えること: 中身は送らない"() {
    const { page, context } = await open({ measured: true }); await aiOsu(page); await doui(page); await h3(page, KAKUNIN).waitFor(); await btn(page, ATTEIRU).click(); await page.waitForTimeout(300);
    const ev = await page.evaluate(() => (window.dataLayer ?? []).map((x) => Array.from(x)).filter((x) => x[0] === "event" && String(x[1]).startsWith("moushitate_ai")).map((x) => { const { transport_type: _t, ...rest } = x[2] ?? {}; return [x[1], rest.erabi ?? rest.kekka]; }));
    same("3つの数え", ev, [["moushitate_ai_doui", "doui"], ["moushitate_ai_tsunagu", "seikou"], ["moushitate_ai_kakunin", "atteiru"]]);
    const all = await page.evaluate(() => JSON.stringify((window.dataLayer ?? []).map((x) => Array.from(x)))); for (const h of [...HIMITSU, "うつ病", "みほん", "食事", "週に3回"]) ok(`数えに「${h}」が無い`, !all.includes(h)); await context.close();
  },
  async "幅ごとの見え方"() {
    await Promise.all([320, 375, 430, 1280].map(async (width) => { const { page, context } = await open({ width }); await look(page, `${width} 質問`); await shot(page, `shitsumon-${width}`); await aiOsu(page); await h3(page, DOUI.title).waitFor(); await look(page, `${width} 同意`); await shot(page, `doui-${width}`); await doui(page); await h3(page, KAKUNIN).waitFor(); await look(page, `${width} 確かめる`); await shot(page, `kakunin-${width}`); await context.close(); }));
  },
  async "規約とプライバシーポリシー"() {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } }), page = await context.newPage(); await context.route((u) => u.hostname !== "localhost", (r) => r.abort());
    await page.goto(`${origin}/privacy`); const t = await page.locator("main").innerText();
    same("条の番号が、1から順", await page.locator("main h2").evaluateAll((e) => e.map((x) => +x.textContent.match(/^(\d+)\./)?.[1]).filter(Boolean)), Array.from({ length: 15 }, (_, i) => i + 1));
    for (const id of ["moushitate-ai", "moushitate-gaikoku"]) ok(`/privacy#${id} がある`, await page.locator(`#${id}`).count()); ok("送り先の文が、同意の画面と同じ", t.includes(DOUI.items.find(([k]) => k === "送り先")[1])); ok("問い合わせは第15条", /15\. .*(連絡|問い合わせ|お問い合わせ)/.test(t)); ok("はみ出さない", await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); if (shots) await page.screenshot({ path: `${shots}/privacy.png`, fullPage: true });
    await page.goto(`${origin}/terms`); same("規約の条の番号が、1から順", await page.locator("main h2").evaluateAll((e) => e.map((x) => +x.textContent.match(/^(\d+)\./)?.[1]).filter(Boolean)), Array.from({ length: 12 }, (_, i) => i + 1)); if (shots) await page.screenshot({ path: `${shots}/terms.png`, fullPage: true });
    await context.close();
  },
};
const names = Object.keys(parts).filter((n) => !only || n.includes(only));
await each(names, 4, async (n) => { try { await parts[n](); } catch (e) { ok(`${n}: 最後まで動く`, false, String(e.message).slice(0, 400)); } });
await browser.close();
const r = sortBrowserErrors(errors, origin); for (const e of [...r.ng, ...r.ask]) ok("ブラウザのエラーなし", false, e);
for (const e of r.ad) console.log("広告の枠の Report Only(不合格にしない):", JSON.stringify(e));
const bad = results.filter((x) => !x.pass); for (const x of bad) console.log(`× ${x.label}\n    ${x.note}`);
console.log(`${results.length - bad.length} / ${results.length} 合格`); process.exit(bad.length ? 1 : 0);
