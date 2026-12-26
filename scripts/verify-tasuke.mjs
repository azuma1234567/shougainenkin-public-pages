// 申立書の道具の「書くときの助け」(/dougu/moushitatesho)の、画面の検査。手元のサーバー(next build のあとの next start)に向けて動かす。
//   npm run verify:tasuke -- http://localhost:3000               全部
//   npm run verify:tasuke -- http://localhost:3000 仕事          名前に「仕事」が入る検査だけ
//   SHOTS=<フォルダ> を付けると、スマホの幅の絵も残す
// 書きこむのは架空の文だけ。外のサイトへは出ない。計測は、ブラウザの中でだけ本番の住所を手元へ向けて動かす(送信はしない)。
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
import { asProductionSite } from "./lib/production-host.mjs";
import { sortBrowserErrors } from "./lib/browser-errors.mjs";
import { each, seki } from "./lib/seki.mjs";
import { SAMPLES } from "./verify-moushitatesho/samples.mjs";
import * as T from "../data/moushitatesho/tasuke.ts";
import { DAILY_LEVELS_GENZAI, DAILY_LEVELS_NINTEI } from "../data/moushitatesho/types.ts";

const origin = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, ""), only = process.argv[3], shots = process.env.SHOTS;
if (shots) mkdirSync(shots, { recursive: true });
const site = asProductionSite(origin), axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const PATH = "/dougu/moushitatesho", DRAFT = "shougainenkin-note:moushitatesho:v3";
const results = [], errors = [];
const ok = (label, pass, note = "") => results.push({ label, pass: Boolean(pass), note: pass ? "" : typeof note === "string" ? note : JSON.stringify(note) });
const same = (label, got, want) => ok(label, JSON.stringify(got) === JSON.stringify(want), `${JSON.stringify(got)} ≠ ${JSON.stringify(want)}`);
await seki(5); /* 同時に開くのは 5 枚まで。ほかの検査と重なったら待つ */
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: site.args });

const today = new Date(), iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/* 架空の下書き。期間は1つ、裏面は空 */
const base = (patch = {}) => {
  const s = structuredClone(SAMPLES.typical), empty = { work: null, job: "", commuteMethod: "", commuteHours: "", commuteMinutes: "", daysPrev: "", daysPrevPrev: "", cond: "", reasons: [], reasonsOther: "", daily: {}, sonota: "" };
  return { ...s, waku: [{ id: "kari", from: "2021-04", to: "", jushin: true, kikan: "架空クリニック", work: null, text: "" }], seikyuuType: null, fontPt: 10.5, back: { nintei: structuredClone(empty), genzai: structuredClone(empty) }, ...patch };
};
async function open({ draft = base(), width = 390, measured = false, path = PATH, at = 1 } = {}) {
  const context = await browser.newContext({ viewport: { width, height: 844 }, deviceScaleFactor: shots ? 2 : 1, hasTouch: width < 700, isMobile: width < 700, reducedMotion: "reduce" });
  await context.route((url) => !["localhost", "127.0.0.1", "shougainenkin-note.net"].includes(url.hostname), (route) => (/googletagmanager\.com\/gtag/.test(route.request().url()) ? route.fulfill({ status: 200, contentType: "text/javascript", body: "" }) : route.abort()));
  if (measured) await context.addInitScript(() => { Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false, configurable: true }); if (!crypto.randomUUID) crypto.randomUUID = () => `kensa-${Math.random().toString(36).slice(2)}`; });
  await context.addInitScript(([k, v]) => { if (!sessionStorage.getItem("kensa")) { sessionStorage.setItem("kensa", "1"); localStorage.setItem(k, v); } }, [DRAFT, JSON.stringify(draft)]);
  const page = await context.newPage();
  page.setDefaultTimeout(6000);
  page.on("pageerror", (e) => errors.push({ text: e.message, url: page.url(), kind: "pageerror", path }));
  page.on("console", (m) => { if (m.type() === "error" && !/ERR_FAILED/.test(m.text())) errors.push({ text: m.text(), url: m.location().url, kind: "console", path }); });
  await page.goto((measured ? site.origin : origin) + path, { waitUntil: "load" });
  await page.getByRole("button", { name: "続きから" }).click();
  for (let i = 1; i < at; i += 1) { await page.locator(".mt-next").click(); await page.waitForTimeout(60); }
  return { page, context };
}
/* 画面の順: 1 はじめの3つ、2 分ける、3 期間、4 いまの生活、5 書きますか、6 請求者、7 見比べる(「書く」を選ぶと、6 その頃の生活が入る) */
const card = (page, name) => page.locator("fieldset.mt-q").filter({ has: page.locator("legend small", { hasText: new RegExp(`^${name}`) }) }).first();
const body = (scope) => scope.locator(".mt-tasuke-body:not([hidden])");
const answer = (scope, q, v) => scope.getByRole("radiogroup", { name: q, exact: true }).getByRole("radio", { name: v, exact: true }).check();
const picked = (scope) => scope.locator(".mt-choices.is-one > label.is-on .mt-choice small").allTextContents();
const sonota = (page) => page.locator('[data-lp$=":sonota"] textarea').first();
/* 保存は、少し待ってから書かれる */
const draftOf = async (page) => { await page.waitForTimeout(700); return page.evaluate((k) => JSON.parse(localStorage.getItem(k)), DRAFT); };
const shot = async (page, name, locator) => { if (!shots) return; const style = await page.addStyleTag({ content: ".mt-progress, .mt-bar { position: static !important; }" }); await (locator ?? page).screenshot({ path: `${shots}/${name}.png`, ...(locator ? {} : { fullPage: true }) }); await style.evaluate((e) => e.remove()); };
const axe = async (page, at) => {
  await page.addScriptTag({ path: axePath });
  const bad = await page.evaluate(async () => (await window.axe.run(".mt", { resultTypes: ["violations"] })).violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(" ")}`)));
  same(`${at}: 読み上げの検査(axe)`, bad.slice(0, 4), []);
};

const parts = {
  async "3つの問い: 4通り・番号は押すまで変わらない"() {
    const { page, context } = await open({ at: 4 }), box = card(page, "入浴"), item = T.KOUMOKU[3];
    await box.getByRole("button", { name: `入浴：${T.BUN.open3}` }).click();
    const at = () => box.locator(".mt-tasuke-at p").first().textContent({ timeout: 1000 }).catch(() => "");
    same("答える前は、何も出ない", await box.locator(".mt-tasuke-at").count(), 0);
    for (const [a, q, b, level] of [["はい", item.q2, "いいえ", 1], ["はい", item.q2, "はい", 2], ["いいえ", T.Q3, "はい", 3], ["いいえ", T.Q3, "いいえ", 4]]) {
      await answer(box, item.q1, a); await answer(box, q, b);
      same(`${a}→${b}`, await at(), T.ataruBun(level, DAILY_LEVELS_GENZAI[level - 1]));
      same(`${a}→${b}: まだ選ばれていない`, await picked(box), []);
    }
    await box.locator(".mt-choices.is-one > label").nth(1).click();
    same("先に選んだ番号は、答えても変わらない", await picked(box), [DAILY_LEVELS_GENZAI[1]]);
    await box.getByRole("button", { name: T.BUN.bangou }).click();
    same("「この番号にする」で変わる", await picked(box), [DAILY_LEVELS_GENZAI[3]]);
    same("下書きにも入る", (await draftOf(page)).back.genzai.daily, { 3: 4 });
    await context.close();
  },

  async "回数: 押すまで入らない・重ならない・大きすぎる数・トイレ"() {
    const { page, context } = await open({ draft: base({ back: { ...base().back, genzai: { ...base().back.genzai, sonota: "人混みがつらい" } } }), at: 4 }), box = card(page, "入浴");
    await box.getByRole("button", { name: `入浴：${T.BUN.open3}` }).click();
    const n = box.getByLabel(T.KOUMOKU[3].kaisuu.q), put = box.getByRole("button", { name: T.BUN.ireru }), no = box.getByRole("button", { name: T.BUN.irenai });
    same("空のときは、文もボタンも出ない", [await box.locator(".mt-tasuke-bun").count(), await put.count()], [0, 0]);
    await n.pressSequentially("100"); same("100 は入れられない", await n.inputValue(), "10");
    await n.fill("99"); same("99 も入れられない", await n.inputValue(), "10");
    await n.fill("２"); same("できあがる文", await box.locator(".mt-tasuke-bun").textContent(), "入浴は週2回ほど。");
    same("押すまで、欄は変わらない", await sonota(page).inputValue(), "人混みがつらい");
    await no.click(); same("「入れない」でも変わらない", await sonota(page).inputValue(), "人混みがつらい");
    const y = await put.evaluate((e) => e.getBoundingClientRect().top);
    await put.click(); await put.click();
    same("2回押しても1つ", await sonota(page).inputValue(), "人混みがつらい。入浴は週2回ほど。");
    ok("押したボタンの位置が動かない", Math.abs(await put.evaluate((e) => e.getBoundingClientRect().top) - y) < 2);
    await n.fill("0"); await put.click(); same("0回に入れかわる", await sonota(page).inputValue(), "人混みがつらい。入浴はしていない。");
    await sonota(page).fill("人混みがつらい。入浴はしていないが、体は拭いている。"); await n.fill("1"); await put.click();
    same("本人が直した文は残る", await sonota(page).inputValue(), "人混みがつらい。入浴はしていないが、体は拭いている。入浴は週1回ほど。");
    const toilet = card(page, "トイレ"); await toilet.getByRole("button", { name: `トイレ：${T.BUN.open3}` }).click();
    same("トイレに、回数のカードは無い", await toilet.locator(".mt-tasuke-card").count(), 0);
    await context.close();
  },

  async "欄がいっぱいのとき・あと何字"() {
    const filled = (count) => base({ back: { ...base().back, genzai: { ...base().back.genzai, sonota: "あ".repeat(count) } } });
    const { page, context } = await open({ draft: filled(0), at: 4 }), box = card(page, "入浴");
    await box.getByRole("button", { name: `入浴：${T.BUN.open3}` }).click();
    await box.getByLabel(T.KOUMOKU[3].kaisuu.q).fill("2");
    const room = async () => Number((await box.locator(".mt-tasuke-room").textContent()).match(/あと(\d+)字/)[1]), over = () => page.getByText("この枠に収まりません").count();
    const max = await room(); ok("空の欄の字数", max >= 110 && max <= 140, max);
    await sonota(page).fill("あ".repeat(max)); same("その字数ちょうどは、収まる(今の注意が出ない)", [await room(), await over()], [0, 0]);
    same("入らないときは押せない。わけも出る", [await box.getByRole("button", { name: T.BUN.ireru }).isDisabled(), await box.getByText(T.BUN.ippai).count()], [true, 1]);
    await shot(page, "ippai", box);
    await sonota(page).fill("あ".repeat(max + 1)); ok("1字こえると、今までの注意が出る", await over() > 0);
    await sonota(page).fill("あ".repeat(max - 10) + "。"); same("ちょうど入る長さなら押せる", [await room(), await box.getByRole("button", { name: T.BUN.ireru }).isDisabled()], [9, false]);
    /* 回数の文を9つ全部。1日の流れも足す */
    await sonota(page).fill("");
    for (const k of T.KOUMOKU.filter((x) => x.kaisuu)) {
      const c = card(page, k.name), opener = c.getByRole("button", { name: `${k.name}：${T.BUN.open3}`, exact: true });
      if (await opener.count()) await opener.click();
      await c.getByLabel(k.kaisuu.q).fill("2"); await c.getByRole("button", { name: T.BUN.ireru }).click();
    }
    const all = await sonota(page).inputValue();
    same("9つ全部が、欄に収まる", [all, await over()], [T.KOUMOKU.filter((k) => k.kaisuu).map((k) => T.kaisuuBun(k.kaisuu, 1, "2")).join(""), 0]);
    console.log(`  9つ全部で ${all.length}字、欄は全角 ${max}字、残り ${await room()}字`);
    await context.close();
  },

  async "仕事: 働いている・働いていない"() {
    const { page, context } = await open({ at: 4 }), work = page.locator("fieldset.mt-q").first();
    await work.getByRole("radio", { name: "働いている", exact: true }).check();
    await page.getByRole("button", { name: T.SITE.open2 }).click();
    const box = work.locator(".mt-tasuke").first(), cond = work.locator('[data-lp="b:1:cond"] textarea').first();
    await box.getByLabel(T.SHIGOTO.kitaku).fill("すぐ横になる");
    same("片方だけなら、その文だけ", await box.locator(".mt-tasuke-bun").textContent(), "帰宅後は、すぐ横になる。");
    await box.getByLabel(T.SHIGOTO.haryo).fill("電話に出なくてよい"); same("押すまで変わらない", await cond.inputValue(), "");
    const put = box.getByRole("button", { name: T.BUN.ireru }); await put.click();
    same("つながって入る", await cond.inputValue(), "職場では、電話に出なくてよい。帰宅後は、すぐ横になる。");
    await box.getByLabel(T.SHIGOTO.kitaku).fill("夕食もとらずに寝る"); await put.click();
    same("答えを直して、もう1度押すと入れかわる", await cond.inputValue(), "職場では、電話に出なくてよい。帰宅後は、夕食もとらずに寝る。");
    await shot(page, "shigoto-hai", work); await axe(page, "仕事を開いた画面");
    await work.getByRole("radio", { name: "働いていない", exact: true }).check();
    await page.getByRole("button", { name: T.SITE.open1 }).click();
    const no = work.locator(".mt-tasuke").first(); await no.getByLabel(T.SHIGOTO.sonota).fill("面接の日に起きられなかった");
    same("答えが、そのまま文になる", await no.locator(".mt-tasuke-bun").textContent(), "面接の日に起きられなかった。".slice(0, -1));
    ok("何字までか・しるしの知らせ", /^\d+字まで$/.test(await no.locator(".mt-field .mt-tasuke-room").textContent()) && await no.getByText(T.SHIGOTO.sonotaShirushi).count() === 1);
    same("押すまで「その他」は付かない", (await draftOf(page)).back.genzai.reasons, []);
    await no.getByRole("button", { name: T.BUN.ireru }).click();
    const d = (await draftOf(page)).back.genzai; same("「その他」にしるし、文も入る", [d.reasons, d.reasonsOther], [[4], "面接の日に起きられなかった"]);
    await shot(page, "shigoto-iie", work); await axe(page, "働いていない画面");
    await no.getByLabel(T.SHIGOTO.sonota).fill("あ".repeat(40)); ok("長すぎる答えは入れられない", await no.getByRole("button", { name: T.BUN.ireru }).isDisabled());
    await context.close();
  },

  async "不便: 1日の流れ・認定日ごろは過去の形・印刷"() {
    const nintei = iso(new Date(today.getFullYear() - 3, 0, 15));
    const { page, context } = await open({ draft: base({ ninteibi: nintei, seikyuuType: "sokyuu" }), at: 6 });
    const c = page.locator(".mt-card").filter({ has: page.locator('[data-lp="b:0:sonota"]') }).last();
    ok("欄の名前(認定日ごろ)", (await c.locator(".mt-label").first().textContent()).endsWith("不便に感じたこと"));
    await c.getByRole("button", { name: T.SITE.fubenOpen }).click();
    await c.getByLabel(T.NAGARE.okiru).fill("昼の11時ごろ"); await c.getByLabel(T.NAGARE.yoko).fill("6"); await c.getByLabel(T.NAGARE.hanasu).fill("ほとんどない");
    await c.getByRole("button", { name: T.BUN.ireru }).click();
    same("過去の形で入る", await sonota(page).inputValue(), "起床は昼の11時ごろ。昼は6時間ほど横になっていた。家族以外と話すのはほとんどない。");
    await shot(page, "fuben", c); await axe(page, "不便を開いた画面");
    const box = card(page, "入浴"); await box.getByRole("button", { name: `入浴：${T.BUN.open3}` }).click();
    ok("カードの中の欄の名前", (await box.locator(".mt-tasuke-ue").textContent()).includes("「不便に感じたこと」"));
    await answer(box, T.KOUMOKU[3].q1, "はい"); await answer(box, T.KOUMOKU[3].q2, "はい");
    same("様式の言葉(認定日ごろ)", await box.locator(".mt-tasuke-at p").first().textContent(), T.ataruBun(2, DAILY_LEVELS_NINTEI[1]));
    await box.getByRole("button", { name: T.BUN.bangou }).click(); await box.getByLabel(T.KOUMOKU[3].kaisuu.q).fill("0"); await box.getByRole("button", { name: T.BUN.ireru }).click();
    const text = await sonota(page).inputValue(); ok("0回も過去の形", text.endsWith("入浴はしていなかった。"), text);
    await page.waitForTimeout(700); await page.goto(`${origin}${PATH}/insatsu`); await page.locator('[data-sheet="main-back"]').first().waitFor();
    const paper = await page.evaluate(() => [...document.querySelectorAll('[data-sheet="main-back"] [data-slot="text"]')].map((e) => e.textContent));
    ok("用紙に、同じ文が出る", paper.includes(text), paper);
    await context.close();
  },

  async "期間: 問い・気持ちの言葉・うしろに足す・仕事の欄"() {
    const mine = base(); mine.waku[0].text = "前に書いた文。";
    const { page, context } = await open({ draft: mine, at: 3 });
    const text = page.getByLabel(/^この期間のようす/);
    ok("思い出せないときの枠は、いつも出ている。年は期間の始まり", (await page.locator(".mt-tasuke-waku").textContent()).includes("「2021年の春ごろ」"));
    await page.getByRole("button", { name: T.SITE.openKikan[0] }).click();
    const box = page.locator(".mt-tasuke-body");
    await box.getByLabel(T.KIKAN.kankaku).fill("2週間に1回"); await box.getByLabel(T.KIKAN.komatta).fill("食事が作れなかった");
    same("できなかったことが書いてあれば、聞かない", await box.getByLabel(T.KIKAN.dekinai).count(), 0);
    await box.getByLabel(T.KIKAN.komatta).fill("とにかく、つらかった"); same("気持ちの言葉だけなら、聞く", await box.getByLabel(T.KIKAN.dekinai).count(), 1);
    await box.getByLabel(T.KIKAN.dekinai).fill("朝、起きられなかった"); await box.getByLabel(T.KIKAN.shigoto).fill("休職していた");
    await shot(page, "kikan");
    same("押すまで変わらない", await text.inputValue(), "前に書いた文。");
    const put = box.getByRole("button", { name: T.KIKAN.ireru }); await put.scrollIntoViewIfNeeded(); const y = await put.evaluate((e) => e.getBoundingClientRect().top);
    await put.click(); await put.click(); ok("押したボタンの位置が動かない", Math.abs(await put.evaluate((e) => e.getBoundingClientRect().top) - y) < 2);
    same("うしろに足す。2回押しても1つ", await text.inputValue(), "前に書いた文。2週間に1回。とにかく、つらかった。朝、起きられなかった。");
    same("仕事の答えは、仕事の内容の欄に入る", (await draftOf(page)).waku[0].text, "前に書いた文。2週間に1回。とにかく、つらかった。朝、起きられなかった。\n\n【仕事のこと】\n休職していた。");
    await axe(page, "期間を開いた画面"); await context.close();
  },

  async "見比べ・全部1番目・1だけ書く"() {
    const one = Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i, 1]));
    const recent = base({ ninteibi: iso(new Date(today.getFullYear(), today.getMonth() - 3, 10)) }); recent.back.genzai.daily = one;
    const { page, context } = await open({ draft: recent, at: 4 });
    same("全部1番目なら、枠が出る", await page.getByText(T.SITE.zenbu[0]).count(), 1);
    await card(page, "散歩").locator(".mt-choices.is-one > label").nth(1).click(); same("1つ変えると、消える", await page.getByText(T.SITE.zenbu[0]).count(), 0);
    await card(page, "散歩").locator(".mt-choices.is-one > label").nth(0).click();
    await page.locator(".mt-next").click(); await page.waitForTimeout(80);
    await shot(page, "1dake"); await page.getByRole("button", { name: T.SITE.honrai }).click(); same("断り書き", await page.getByText(T.SITE.honraiNote).count(), 1);
    await page.locator(".mt-next").click(); await page.waitForTimeout(80); ok("「1」の欄を書く画面へ", (await page.locator("h2.mt-title").textContent()).includes("たった頃"));
    await page.locator(".mt-screen").waitFor(); await page.locator(".mt-bar").getByRole("button", { name: "戻る" }).click(); await page.waitForTimeout(80);
    await page.getByRole("button", { name: "あとで決める" }).click(); await page.locator(".mt-next").click(); await page.waitForTimeout(80); await page.locator(".mt-next").click(); await page.waitForTimeout(80);
    same("見出し", await page.locator("h2.mt-title").textContent(), T.SITE.mikurabe); same("5つ", await page.locator(".mt-tasuke-five label").allTextContents(), [...T.MIKURABE.itsutsu]);
    same("ここでも、枠が出る", await page.getByText(T.SITE.zenbu[0]).count(), 1);
    await page.locator(".mt-tasuke-five input").first().check(); await shot(page, "mikurabe"); await axe(page, "見比べる画面");
    await page.getByRole("button", { name: T.MIKURABE.ato }).click(); await page.waitForTimeout(80); same("どちらでも、印刷へ進む", await page.getByRole("link", { name: "印刷プレビューを開く" }).count(), 1);
    await page.locator(".mt-quiet").getByRole("button", { name: "戻る" }).click(); await page.waitForTimeout(80); same("戻ると、見比べる画面。しるしも残る", await page.locator(".mt-tasuke-five input").first().isChecked(), true);
    await page.getByRole("button", { name: T.MIKURABE.insatsu }).click(); await page.waitForTimeout(80); same("印刷へ進む", await page.getByRole("link", { name: "印刷プレビューを開く" }).count(), 1);
    await context.close();
    const old = await open({ draft: base({ ninteibi: iso(new Date(today.getFullYear() - 2, 0, 15)) }), at: 5 });
    same("1年以上はなれている人には「1だけ書く」を出さない", await old.page.getByRole("button", { name: T.SITE.honrai }).count(), 0); await old.context.close();
  },

  async "数える: 中身・番号・回数は送らない。見本は送らない"() {
    const { page, context } = await open({ measured: true, path: `${PATH}?tanomu=kakunin`, at: 4 }), box = card(page, "入浴");
    const opener = box.locator(".mt-tasuke > button"); await opener.click(); await opener.click(); await opener.click();
    await answer(box, T.KOUMOKU[3].q1, "はい"); await answer(box, T.KOUMOKU[3].q2, "はい"); await box.getByRole("button", { name: T.BUN.bangou }).click();
    await box.getByLabel(T.KOUMOKU[3].kaisuu.q).fill("23"); await box.getByRole("button", { name: T.BUN.irenai }).click(); await box.getByRole("button", { name: T.BUN.ireru }).click();
    for (let i = 0; i < 3; i += 1) { await page.locator(".mt-next").click(); await page.waitForTimeout(80); }
    await page.getByRole("button", { name: T.MIKURABE.ato }).click(); await page.waitForTimeout(200);
    const sent = await page.evaluate(() => (window.dataLayer ?? []).filter((e) => e?.[0] === "event" && /^moushitate_(tasuke|bun|bango|mikurabe)/.test(e[1])).map((e) => [e[1], { ...e[2] }]));
    const b = { basho: "nyuyoku" };
    same("送ったもの", sent, [["moushitate_tasuke_open", b], ["moushitate_tasuke_open", b], ["moushitate_bango", b], ["moushitate_bun", { ...b, ireta: "false" }], ["moushitate_bun", { ...b, ireta: "true" }], ["moushitate_mikurabe", { shurui: "ato" }]]);
    const list = (await page.locator(".kakunin li").allTextContents()).map((v) => v.replace(/\d+:\d+:\d+/, "")).join("\n");   // 時刻の数字を、回数と見まちがえない
    ok("確認用の一覧に並ぶ", ["moushitate_tasuke_open", "moushitate_bun", "moushitate_bango", "moushitate_mikurabe"].every((n) => list.includes(n)), list);
    ok("中身は入っていない", !/架空|23|援助|入浴/.test(JSON.stringify(sent) + list), list);
    await context.close();
    const c = await browser.newContext({ viewport: { width: 390, height: 844 } }); await c.route((u) => u.hostname !== "localhost", (r) => r.abort());
    const p = await c.newPage(); await p.goto(`${origin}${PATH}?mihon=1&tanomu=kakunin`); for (let i = 0; i < 6; i += 1) { await p.locator(".mt-next").click(); await p.waitForTimeout(60); }
    await p.locator(".mt-tasuke > button").first().click(); ok("見本では、助けを数えない", !(await p.locator(".kakunin").textContent()).includes("tasuke")); await c.close();
  },

  async "幅320〜430・パソコン: はみ出し・押せる高さ・画面が飛ばない"() {
    await each([320, 375, 390, 430, 1280], 3, async (width) => {
      const { page, context } = await open({ width, at: 3 });
      const look = async (at) => same(`${width}px ${at}: はみ出し・押せる高さ`, await page.evaluate(() => [
        document.documentElement.scrollWidth - innerWidth,
        ...[...document.querySelectorAll(".mt-tasuke *, .mt-tasuke-waku, .mt-tasuke-go")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 0.5 || r.left < -0.5 || (e.matches("button, input:not([type=radio]):not([type=checkbox]), textarea") && r.height < 43.9)); }).map((e) => `${e.className} ${e.textContent.slice(0, 12)}`)]), [0]);
      const openAll = async () => {
        const list = page.locator(".mt-tasuke > button"), jump = [];
        for (let i = 0; i < await list.count(); i += 1) {
          await list.nth(i).scrollIntoViewIfNeeded(); const y = () => list.nth(i).evaluate((e) => Math.round(e.getBoundingClientRect().top)), a = await y();
          await list.nth(i).click(); const b = await y(); await list.nth(i).click(); const c = await y(); await list.nth(i).click();
          if (Math.abs(a - b) > 1 || Math.abs(a - c) > 1) jump.push([i, a, b, c]);
        }
        same(`${width}px: 開いても閉じても、押した所が動かない`, jump, []);
      };
      await openAll(); await look("期間"); await page.locator(".mt-next").click(); await page.waitForTimeout(100);
      if (width === 390) { await shot(page, "tojita"); await axe(page, "閉じた画面"); }
      const work = page.locator("fieldset.mt-q").first(); await work.getByRole("radio", { name: "働いている", exact: true }).check(); await openAll();
      const bath = card(page, "入浴"); await answer(bath, T.KOUMOKU[3].q1, "はい"); await answer(bath, T.KOUMOKU[3].q2, "はい"); await bath.getByLabel(T.KOUMOKU[3].kaisuu.q).fill("2");
      await look("働き方と日常生活"); await shot(page, `nyuyoku-${width}`, bath);
      if (width === 390) await axe(page, "全部開いた画面");
      await work.getByRole("radio", { name: "働いていない", exact: true }).check(); await page.getByRole("button", { name: T.SITE.open1 }).click(); await look("働いていない");
      for (let i = 0; i < 3; i += 1) { await page.locator(".mt-next").click(); await page.waitForTimeout(80); } await look("見比べ");
      await context.close();
    });
  },
};

const names = Object.keys(parts).filter((n) => !only || n.includes(only)), started = Date.now();
/* 3つずつ並べて走らせる */
const queue = [...names];
await Promise.all(Array.from({ length: 3 }, async () => { for (let n; (n = queue.shift());) await parts[n]().catch((e) => ok(n, false, String(e.message).split("\n").slice(0, 3).join(" / "))); }));
await browser.close();
const sorted = sortBrowserErrors(errors, origin);
const failed = results.filter((r) => !r.pass);
for (const r of failed) console.log(`× ${r.label}\n    ${r.note}`);
console.log(`${results.length - failed.length} / ${results.length} 合格(${Math.round((Date.now() - started) / 1000)}秒)`);
for (const kind of ["ng", "ask", "ad"]) for (const e of sorted[kind]) console.log(`ブラウザのエラー(${kind})  ${e.path}  ${e.text}  ${e.url}`);
process.exit(failed.length || sorted.stop ? 1 : 0);
