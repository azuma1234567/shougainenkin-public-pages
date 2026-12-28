// 申立書の道具の「かかった病院を入れる」(2 / 5)と「質問に答えて書く」(3 / 5)の、画面の検査(2026-12-28)。
//   npm run verify:shitsumon -- http://localhost:3000               全部
//   npm run verify:shitsumon -- http://localhost:3000 下書き         名前に「下書き」が入る検査だけ
//   SHOTS=<フォルダ> を付けると、絵も残す
// 書きこむのは架空の文だけ。外のサイトへは出ない。計測は、ブラウザの中でだけ本番の住所を手元へ向けて動かす(送信はしない)。
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
import { asProductionSite } from "./lib/production-host.mjs";
import { sortBrowserErrors } from "./lib/browser-errors.mjs";
import { each, seki } from "./lib/seki.mjs";
import { SAMPLES } from "./verify-moushitatesho/samples.mjs";
import * as S from "../data/moushitatesho/shitsumon.ts";

const origin = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, ""), only = process.argv[3], shots = process.env.SHOTS;
if (shots) mkdirSync(shots, { recursive: true });
const site = asProductionSite(origin), axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const PATH = "/dougu/moushitatesho", DRAFT = "shougainenkin-note:moushitatesho:v3";
const results = [], errors = [];
const ok = (label, pass, note = "") => results.push({ label, pass: Boolean(pass), note: pass ? "" : typeof note === "string" ? note : JSON.stringify(note) });
const same = (label, got, want) => ok(label, JSON.stringify(got) === JSON.stringify(want), `${JSON.stringify(got)} ≠ ${JSON.stringify(want)}`);
await seki(4);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: [...site.args, "--lang=ja-JP"], env: { ...process.env, LANG: "ja_JP.UTF-8" } });

/* draft が無ければ、はじめての人 */
async function open({ draft, width = 390, measured = false, path = PATH, start = true } = {}) {
  const context = await browser.newContext({ locale: "ja-JP", viewport: { width, height: width < 700 ? 844 : 900 }, deviceScaleFactor: shots ? 2 : 1, hasTouch: width < 700, isMobile: width < 700, reducedMotion: "reduce" }), sent = [];
  await context.route((url) => !["localhost", "127.0.0.1", "shougainenkin-note.net"].includes(url.hostname), (route) => (/googletagmanager\.com\/gtag/.test(route.request().url()) ? route.fulfill({ status: 200, contentType: "text/javascript", body: "" }) : route.abort()));
  if (measured) await context.addInitScript(() => { Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false, configurable: true }); if (!crypto.randomUUID) crypto.randomUUID = () => `kensa-${Math.random().toString(36).slice(2)}`; });
  if (draft) await context.addInitScript(([k, v]) => { if (!sessionStorage.getItem("kensa")) { sessionStorage.setItem("kensa", "1"); localStorage.setItem(k, v); } }, [DRAFT, JSON.stringify(draft)]);
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  page.on("request", (r) => sent.push({ method: r.method(), url: r.url(), body: r.postData() ?? "" }));
  page.on("pageerror", (e) => errors.push({ text: e.message, url: page.url(), kind: "pageerror", path }));
  page.on("console", (m) => { if (m.type() === "error" && !/ERR_FAILED/.test(m.text())) errors.push({ text: m.text(), url: m.location().url, kind: "console", path }); });
  await page.goto((measured ? site.origin : origin) + path, { waitUntil: "load" });
  if (start) await page.getByRole("button", { name: draft ? "続きから" : "はじめる", exact: true }).click();
  return { page, context, sent };
}
const next = async (page, n = 1) => { for (let i = 0; i < n; i += 1) { await page.locator(".mt-next").click(); await page.waitForTimeout(70); } };
const btn = (scope, name) => scope.getByRole("button", { name, exact: true });
const group = (page, name) => page.getByRole("group", { name, exact: true });
/* 保存は、少し待ってから書かれる */
const draftOf = async (page) => { await page.waitForTimeout(700); return page.evaluate((k) => JSON.parse(localStorage.getItem(k)), DRAFT); };
const rows = (page) => page.locator(".mt-periods > li").evaluateAll((e) => e.map((x) => [x.querySelector(".mt-kikan").childNodes[0].textContent + [...x.querySelector(".mt-kikan").childNodes].slice(1).filter((n) => n.nodeType === 3).map((n) => n.textContent).join(""), x.querySelector(".mt-basho").textContent]));
const shot = async (page, name) => { if (!shots) return; const style = await page.addStyleTag({ content: ".mt-progress, .mt-bar { position: static !important; }" }); await page.waitForTimeout(250); await page.screenshot({ path: `${shots}/${name}.png`, fullPage: true }); await style.evaluate((e) => e.remove()); };
const axe = async (page, at) => {
  await page.addScriptTag({ path: axePath });
  same(`${at}: 読み上げの検査(axe)`, (await page.evaluate(async () => (await window.axe.run(".mt", { resultTypes: ["violations"] })).violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(" ")}`)))).slice(0, 4), []);
};
/* はみ出し・押せる高さ */
const look = async (page, at) => same(`${at}: はみ出し・押せる高さ`, await page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, ...[...document.querySelectorAll(".mt-screen *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 1 && !e.closest(".mt-lp-crop, .mt-kaita, .mt-capacity-probe, .p-visually-hidden") && (r.right > innerWidth + 0.5 || r.left < -0.5 || (e.matches("button, input:not([type=radio]):not([type=checkbox]), textarea, .mt-choice") && r.height < 43.9)); }).map((e) => `${e.className || e.tagName} ${e.textContent.slice(0, 12)}`).slice(0, 4)]), [0]);
const q = (page, text) => page.locator("fieldset.mt-toi").filter({ has: page.locator("legend", { hasText: text }) });
const Q = Object.fromEntries([...S.toiOf(true), ...S.toiOf(false)].map((t) => [t.id, t.q]));
const pick = (page, id, name) => q(page, Q[id]).getByLabel(name, { exact: true }).check();

/* 架空の人: 病院に行く前に不調 → A病院 → 1年半の中断 → B病院 */
async function hospitals(page) {
  await page.getByLabel("傷病名(診断書に書かれている名前)").fill("うつ病");
  await page.locator('input[type="date"]').nth(0).fill("2018-04-10"); await page.locator('input[type="date"]').nth(1).fill("2019-02-05");
  await next(page);
  await page.getByRole("radio", { name: "あった", exact: true }).check();
  const a = group(page, "1つ目の病院");
  await a.getByLabel("病院の名前").fill("みほん内科"); await a.getByLabel("通いはじめた月").fill("2019-02"); await a.getByLabel("通い終えた月").fill("2020-03");
  await btn(page, "病院を足す").click();
  const b = group(page, "2つ目の病院");
  await b.getByLabel("病院の名前").fill("みほんクリニック"); await b.getByLabel("通いはじめた月").fill("2021-10"); await b.getByLabel("いまも通っている").check();
  return { a, b };
}

const parts = {
  async "病院: 入れた病院から、期間ができる"() {
    const { page, context } = await open(); const { a, b } = await hospitals(page);
    same("見出し", await page.locator("h2.mt-title").textContent(), "かかった病院を、古い順に入れてください");
    same("発病の月が、前の時期の始まりに入っている", await page.getByLabel("いつごろから").inputValue(), "2018-04");
    same("あいだが空いているうちは、勝手に埋めない", await rows(page), [["2018年4月〜2019年1月", "病院に行っていない"], ["2019年2月〜2020年3月", "みほん内科"], ["2021年10月〜現在", "みほんクリニック"]]);
    const ask = page.locator(".mt-aki"); same("すき間の問い", await ask.locator(".mt-aki-q").textContent(), "2020年4月〜2021年9月この間は、病院に行っていませんでしたか");
    ok("問いは、あとの病院のカードの中", await b.locator(".mt-aki").count() === 1);
    if (shots) await shot(page, "byouin-aida-390");
    await btn(ask, "行っていた").click(); same("「行っていた」では、期間は増えない。案内が出る", [(await rows(page)).length, await ask.getByRole("status").count()], [3, 1]);
    await btn(ask, "行っていない").click();
    same("「行っていない」で、受診していない期間が入る", (await rows(page))[2], ["2020年4月〜2021年9月", "病院に行っていない"]);
    same("問いは消えて、入れたと知らせる", [await ask.count(), await b.getByRole("status").count()], [0, 1]);
    await a.getByLabel("通い終えた月").fill("2020-06"); same("病院の月を直すと、合わせて動く", (await rows(page))[2][0], "2020年7月〜2021年9月");
    await a.getByLabel("通い終えた月").fill("2020-03");
    const d = await draftOf(page); same("下書きの形は v3 のまま", [d.version, d.waku.map((x) => [x.from, x.to, x.jushin, x.kikan])], [3, [["2018-04", "2019-01", false, ""], ["2019-02", "2020-03", true, "みほん内科"], ["2020-04", "2021-09", false, ""], ["2021-10", "", true, "みほんクリニック"]]]);
    await axe(page, "病院の画面"); await context.close();
  },

  async "病院: 空のまま進む・5年・分ける・元に戻す・削除"() {
    const { page, context } = await open(); await next(page);
    same("はじめは、病院のカードが1つ。答えはまだ選ばれていない", [await page.locator(".mt-byouin").count(), await page.locator(".mt-q input:checked").count(), await page.locator(".mt-ichiran").count()], [1, 0, 0]);
    same("「いまも通っている」に、勝手にしるしを付けない", await page.getByLabel("いまも通っている").isChecked(), false);
    await page.getByLabel("病院の名前").fill("みほん病院"); await page.getByLabel("通いはじめた月").fill("2010-01"); await page.getByLabel("通い終えた月").fill("2021-12");
    same("最後の病院から今までのすき間も聞く", (await page.locator(".mt-aki-q").textContent()).startsWith("2022年1月〜現在"), true);
    same("5年の案内", await page.locator(".mt-period .mt-warn").textContent(), "5年をこえています。3〜5年ごとに分けて書く決まりです。");
    await btn(page, "この期間を2つに分ける").click(); same("2つになる", (await rows(page)).map((r) => r[0]), ["2010年1月〜2015年12月", "2016年1月〜2021年12月"]);
    same("病院のカードは1枚のまま", await page.locator(".mt-byouin").count(), 1);
    await btn(page, "元に戻す").click(); same("元に戻る", (await rows(page)).map((r) => r[0]), ["2010年1月〜2021年12月"]);
    await btn(page, "この期間を2つに分ける").click(); await btn(group(page, "期間 2"), "月を直す").click().catch(() => {});
    if (!(await group(page, "期間 2").getByLabel("いつから").count())) await btn(group(page, "期間 2"), "月を直す").click();
    await group(page, "期間 2").getByLabel("いつから").fill("2014-04"); same("境目は、となりも一緒に動く", (await rows(page)).map((r) => r[0]), ["2010年1月〜2014年3月", "2014年4月〜2021年12月"]);
    await btn(page, "病院に行っていない時期を足す").click(); const y = group(page, "病院に行っていない時期"); await y.getByLabel("いつから").fill("2022-01"); await y.getByLabel("いまも続いている").check();
    same("行っていない時期も足せる", (await rows(page)).at(-1), ["2022年1月〜現在", "病院に行っていない"]);
    await btn(page, "病院に行っていない時期を削除").click(); same("削除", (await rows(page)).length, 2); await btn(page, "元に戻す").click(); same("元に戻せる", (await rows(page)).length, 3);
    await page.getByRole("radio", { name: "あった", exact: true }).check(); same("「あった」で、いちばん前に入る", (await rows(page))[0], ["時期未入力〜2009年12月", "病院に行っていない"]);
    await page.getByRole("radio", { name: "なかった", exact: true }).check(); same("「なかった」で外れる", (await rows(page)).length, 3);
    await context.close();
    const blank = await open(); await next(blank.page, 2); same("何も入れなくても、次へ進める", await blank.page.locator("h2.mt-title").textContent(), "時期未入力〜時期未入力のこと"); await blank.context.close();
  },

  async "質問: 答える → 文にする → 確かめる → 用紙に入る"() {
    const { page, context, sent } = await open(); await hospitals(page); await btn(page.locator(".mt-aki"), "行っていない").click(); await next(page);
    same("行っていない期間では、通院と治療を聞かない", await page.locator("fieldset.mt-toi legend").evaluateAll((e) => e.map((x) => x.childNodes[0].textContent)), S.toiOf(false).map((t) => t.q));
    same("どの問いにも「わからない・とばす」", await page.locator(".mt-tobasu").count(), 4);
    ok("思い出せないときの枠", (await page.locator(".mt-tasuke-waku").first().textContent()).includes("「2018年の春ごろ」"));
    await btn(page, "AIを使わずに、文にする").click(); ok("答えが無いときは、わけを出す", await page.getByText("まだ答えがありません").count() === 1);
    await pick(page, "riyuu", "病気だと思っていなかった"); await pick(page, "riyuu", "行く気力や体力がなかった"); await pick(page, "shoujou", "つらい日と、そうでない日があった");
    await shot(page, "shitsumon-yasumi-390"); await axe(page, "行っていない期間の質問"); await next(page);
    same("通っていた期間の問い", await page.locator("fieldset.mt-toi legend").evaluateAll((e) => e.map((x) => x.childNodes[0].textContent)), S.toiOf(true).map((t) => t.q));
    await pick(page, "tsuuin", "2週間に1回くらい"); await pick(page, "chiryou", "薬を飲んでいた"); await q(page, Q.chiryou).getByLabel("くわしく（ひとことでも）").fill("薬は2回変わった");
    await q(page, Q.shoujouKotoba).getByRole("textbox").fill("夜に3時間ほどしか眠れなかった"); same("残りの字数", await q(page, Q.shoujouKotoba).locator(".mt-tasuke-room").textContent(), `あと${200 - "夜に3時間ほどしか眠れなかった".length}字`);
    await pick(page, "shigoto", "休みがちだった"); await pick(page, "ie", "いつもどおり過ごせていた"); await pick(page, "ie", "横になっていることが多かった");
    same("一緒に選べないものは、外れる", await q(page, Q.ie).locator("input:checked").count(), 1);
    await q(page, Q.komatta).getByRole("textbox").first().fill("とにかく、つらかった"); await page.getByLabel("そのとき、何ができませんでしたか。").fill("食事が作れなかった");
    await pick(page, "tasuke", "食事のしたく"); await page.getByRole("group", { name: "だれに助けてもらいましたか？" }).getByLabel("家族", { exact: true }).check();
    await page.getByLabel(/^書き足したいこと/).fill("2020年3月に引っこした"); await shot(page, "shitsumon-kayotta-390"); await axe(page, "通っていた期間の質問");
    const want = "通院は、2週間に1回くらいだった。薬を飲んでいた。薬は2回変わった。夜に3時間ほどしか眠れなかった。仕事や学校は、休みがちだった。家では、横になっていることが多かった。とにかく、つらかった。食事が作れなかった。家族に、食事のしたくで助けてもらった。2020年3月に引っこした。";
    await btn(page, "AIを使わずに、文にする").click();
    const text = page.getByRole("textbox", { name: "できた文を、確かめてください" });
    same("できた文", await text.inputValue(), want);
    ok("見出しから見える", await page.locator(".mt-kakunin h3").evaluate((e) => { const y = e.getBoundingClientRect().top; return document.activeElement === e && y > 60 && y < 300; }));
    let d = await draftOf(page); same("「合っている」を押すまで、用紙の文は空のまま", [d.waku[1].text, d.waku[1].kouho.bun], ["", want]);
    await shot(page, "kakunin-390"); await axe(page, "できた文の画面");
    await text.fill(`${want}母が付きそった。`); await btn(page, "答えを直す").click(); same("答えは残っている", await page.getByLabel(/^書き足したいこと/).inputValue(), "2020年3月に引っこした");
    await btn(page, "AIを使わずに、文にする").click(); same("作り直しても、本人が直した文は残る", [await text.inputValue(), await btn(page, "前の文に戻す").count()], [want, 1]);
    await btn(page, "前の文に戻す").click(); same("戻せる", await text.inputValue(), `${want}母が付きそった。`);
    await btn(page, "合っている（用紙に入れる）").click(); d = await draftOf(page); same("用紙に入る", [d.waku[1].text, d.waku[1].kouho], [`${want}母が付きそった。`, undefined]);
    await shot(page, "haitta-390"); await axe(page, "用紙に入れた画面");
    await btn(page, "答えを直す").click(); await page.getByLabel(/^書き足したいこと/).fill(""); await btn(page, "AIを使わずに、文にする").click(); ok("入れかわることを、先に知らせる", await page.getByText("いま用紙に入っている文と、入れかわります。").count() === 1);
    await btn(page, "合っている（用紙に入れる）").click(); await btn(page, "前の文に戻す").click(); d = await draftOf(page); same("入れかえたあとも、前の文に戻せる", d.waku[1].text, `${want}母が付きそった。`);
    await page.goto(`${origin}${PATH}/insatsu`); await page.getByLabel("A3原寸").check(); await page.locator('[data-sheet="main-front"]').first().waitFor();
    ok("用紙に、同じ文が出る", (await page.locator('[data-sheet="main-front"] [data-field="期間の状況"]').allTextContents()).includes(`${want}母が付きそった。`));
    const own = (r) => r.url.startsWith(origin) && r.method === "GET" && !r.body, bad = sent.filter((r) => !own(r) && !/googlesyndication|doubleclick|googletagmanager|adtrafficquality/.test(r.url));
    same("どこにも送っていない(中身のある通信が無い)", [bad.map((r) => r.url), sent.filter((r) => r.body || /眠れなかった|みほん/.test(decodeURIComponent(r.url))).map((r) => r.url)], [[], []]);
    await context.close();
  },

  async "切りかえ・今日はここまで・見本"() {
    const { page, context } = await open(); await hospitals(page); await next(page, 2);
    same("はじめは「質問に答えて書く」", await page.locator('.mt-kakikata [aria-pressed="true"]').textContent(), "質問に答えて書く");
    await pick(page, "tsuuin", "月に1回くらい"); await btn(page, "自分で書く").click(); await page.getByLabel(/^この期間のようす/).fill("自分で書いた文。"); await shot(page, "jibun-390"); await axe(page, "自分で書く");
    await next(page); same("次の期間も、選んだ書き方で開く", await page.locator('.mt-kakikata [aria-pressed="true"]').textContent(), "自分で書く");
    await btn(page, "質問に答えて書く").click(); await pick(page, "tsuuin", "週に1回くらい"); await btn(page, "今日はここまで（書いた所は残ります）").click();
    ok("はじめの画面に戻る", await page.getByText("前回の続きがあります").count() === 1); await page.reload(); await btn(page, "続きから").click();
    ok("続きは、その期間から。答えも残っている", (await page.locator("h2.mt-title").textContent()).startsWith("2021年10月") && await q(page, Q.tsuuin).getByLabel("週に1回くらい", { exact: true }).isChecked());
    await page.locator(".mt-bar").getByRole("button", { name: "戻る" }).click(); await page.waitForTimeout(80); same("自分で書いた文も残っている", await page.getByLabel(/^この期間のようす/).inputValue(), "自分で書いた文。");
    await btn(page, "質問に答えて書く").click(); ok("切りかえても、書いた文は用紙に入ったまま", (await page.locator(".mt-haitta-bun").textContent()) === "自分で書いた文。");
    await btn(page, "病院や月を直す").click(); ok("病院の画面へ戻れる", (await page.locator("h2.mt-title").textContent()).startsWith("かかった病院"));
    await context.close();
    const m = await open({ path: `${PATH}?mihon=1&tanomu=kakunin`, start: false }); await next(m.page); same("見本でも、期間の一覧が出る", (await rows(m.page)).length, 4); await next(m.page);
    same("見本は、書いた文から見せる", await m.page.locator('.mt-kakikata [aria-pressed="true"]').textContent(), "自分で書く"); await btn(m.page, "質問に答えて書く").click();
    await btn(m.page, "質問に答えて書く").last().click(); same("見本では「今日はここまで」を出さない", await btn(m.page, "今日はここまで（書いた所は残ります）").count(), 0);
    await m.page.waitForTimeout(700); same("見本は、端末に何も残さない", await m.page.evaluate(() => Object.keys(localStorage).filter((k) => k.includes("moushitatesho"))), []);
    ok("見本では、書き方を数えない", !(await m.page.locator(".kakunin").textContent()).includes("kakikata")); await m.context.close();
  },

  async "下書き: 前の画面で書いた v3 が、そのまま開いて、最後まで変わらない"() {
    for (const name of ["typical", "seven", "max"]) {
      const old = SAMPLES[name], { page, context } = await open({ draft: old }), seen = []; await next(page);
      same(`${name}: 期間の数`, (await rows(page)).length, old.waku.length); if (name === "typical") await shot(page, "v3-byouin-390"); await next(page);
      for (let i = 0; i < old.waku.length; i += 1) { seen.push([await page.locator('.mt-kakikata [aria-pressed="true"]').textContent(), await page.getByLabel(/^この期間のようす/).inputValue()]); if (name === "typical" && i === 0) await shot(page, "v3-kaku-390"); await next(page); }
      same(`${name}: どの期間も、書いた文がそのまま入っている`, seen, old.waku.map((w) => ["自分で書く", w.text]));
      const { updatedAt: _a, ...now } = await draftOf(page), { updatedAt: _b, ...was } = old; same(`${name}: 開いて全部の期間を通っても、下書きは1字も変わらない`, now, was);
      const paper = async () => { await page.goto(`${origin}${PATH}/insatsu`); await page.getByLabel("A3原寸").check(); await page.locator('[data-sheet="main-front"]').first().waitFor(); return page.locator('[data-field="期間の状況"]').allTextContents(); };
      same(`${name}: 用紙の文も同じ`, (await paper()).filter(Boolean), old.waku.map((w) => w.text)); await context.close();
    }
  },

  async "数える: 書き方は1回ずつ。中身は送らない"() {
    const { page, context } = await open({ measured: true, path: `${PATH}?tanomu=kakunin` }); await hospitals(page); await next(page);
    await pick(page, "shoujou", "落ち着いていた"); await btn(page, "AIを使わずに、文にする").click(); await btn(page, "合っている（用紙に入れる）").click(); await next(page); await btn(page, "自分で書く").click(); await btn(page, "質問に答えて書く").click(); await next(page); await page.waitForTimeout(200);
    const sent = await page.evaluate(() => (window.dataLayer ?? []).filter((e) => e?.[0] === "event" && /^moushitate_(kakikata|bun|tasuke)/.test(e[1])).map((e) => [e[1], { ...e[2] }]));
    same("送ったもの", sent, [["moushitate_kakikata", { erabi: "shitsumon" }], ["moushitate_bun", { basho: "kikan", ireta: "true" }], ["moushitate_kakikata", { erabi: "jibun" }]]);
    ok("中身は入っていない", !/みほん|うつ|落ち着|2018|2019|2021/.test(await page.evaluate(() => JSON.stringify([...(window.dataLayer ?? [])].map((e) => [...e])))) ); await context.close();
  },

  async "幅320〜430・パソコン"() {
    await each([320, 375, 390, 430, 1280], 2, async (width) => {
      const { page, context } = await open({ width }); await hospitals(page); await look(page, `${width}px 病院`); if (shots && [390, 1280].includes(width) === false) await shot(page, `byouin-${width}`);
      await btn(page.locator(".mt-aki"), "行っていない").click(); if (shots && width !== 320) await shot(page, `byouin-dekita-${width}`);
      const y = async (el) => el.evaluate((e) => Math.round(e.getBoundingClientRect().top)), from = group(page, "2つ目の病院").getByLabel("通いはじめた月");
      await from.scrollIntoViewIfNeeded(); const before = await y(from); await from.fill("2022-06"); same(`${width}px: 月を打っても、欄が動かない`, await y(from), before); await from.fill("2021-10");
      await next(page, 1); if (width === 1280) await shot(page, "shitsumon-yasumi-1280"); await look(page, `${width}px 行っていない期間`); await next(page);
      for (const [id, name] of [["tsuuin", "2〜3か月に1回くらい"], ["chiryou", "デイケアや訪問看護を使っていた"], ["tasuke", "お金や手続きのこと"]]) await pick(page, id, name);
      await q(page, Q.shoujouKotoba).getByRole("textbox").fill("夜に3時間ほどしか眠れなかった"); await q(page, Q.komatta).getByRole("textbox").first().fill("つらかった");
      await look(page, `${width}px 質問`); await shot(page, `shitsumon-${width}`);
      await btn(page, "AIを使わずに、文にする").click(); await look(page, `${width}px できた文`); if (width === 1280 || width === 320) await shot(page, `kakunin-${width}`);
      await btn(page, "合っている（用紙に入れる）").click(); await look(page, `${width}px 用紙に入れた`); if (width === 1280) await shot(page, "haitta-1280");
      await context.close();
    });
  },
};

const names = Object.keys(parts).filter((n) => !only || n.includes(only)), started = Date.now(), queue = [...names];
/* 幅の検査は2枚、ほかは1枚ずつ。同時に4枚まで */
await Promise.all(Array.from({ length: 3 }, async () => { for (let n; (n = queue.shift());) await parts[n]().catch((e) => ok(n, false, String(e.message).split("\n").slice(0, 4).join(" / "))); }));
await browser.close();
const sorted = sortBrowserErrors(errors, origin), failed = results.filter((r) => !r.pass);
for (const r of failed) console.log(`× ${r.label}\n    ${r.note}`);
console.log(`${results.length - failed.length} / ${results.length} 合格(${Math.round((Date.now() - started) / 1000)}秒)`);
for (const kind of ["ng", "ask", "ad"]) for (const e of sorted[kind]) console.log(`ブラウザのエラー(${kind})  ${e.path}  ${e.text}  ${e.url}`);
process.exit(failed.length || sorted.stop ? 1 : 0);
