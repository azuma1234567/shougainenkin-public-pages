// 結果の下の「シェアする」を、画面で押して確かめる(2026-12-27)。
//   npm run verify:check-share -- http://localhost:3000
// 4つのチェックのすべての区分で答えを入れ、選ぶ所・出る文・X と LINE に渡る文・端末のシェア・計測・印刷・キーボードを見る。
// 外のサイトは開かない(window.open と navigator.share を、検査用のものに替える)。
import { chromium } from "playwright";
import { sortBrowserErrors } from "./lib/browser-errors.mjs";
import { seki } from "./lib/seki.mjs";

const origin = (process.argv[2] ?? process.env.VERIFY_ORIGIN ?? "http://localhost:3000").replace(/\/$/, "");
const HEAD = { stress: "こころのストレスチェックをやってみた。", utsu: "うつの症状のチェックをやってみた。", fuan: "不安の症状のチェックをやってみた。", jikokouteikan: "自己肯定感チェックをやってみた。" };
const TAIL = { stress: "無料・登録なしで、2〜4分。", utsu: "無料・登録なしで、約2分。", fuan: "無料・登録なしで、約1分。", jikokouteikan: "無料・登録なしで、約1分。" };
const NOTE = "シェアされるのは、このページのリンクと上の文だけです。点数や答えは入りません。";
const REVERSED = [1, 4, 5, 7, 8]; // 自己肯定感の、逆にする質問
const fill = (total, n) => Array.from({ length: n }, (_, i) => Math.min(3, Math.max(0, total - i * 3)));
const rse = (accept, reversed) => Array.from({ length: 10 }, (_, i) => 3 - (REVERSED.includes(i) ? reversed : accept));
const B25 = [1, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2];
/* pick: 質問ごとの、左から何番目(0〜)。"skip" は答えずに進む。choice: 選ぶ所が出るか */
const CASES = [
  { kind: "stress", pick: Array(11).fill(0), total: 11, band: "低い", choice: true },
  { kind: "stress", pick: B25, total: 25, band: "中くらい", choice: true },
  { kind: "stress", pick: Array(11).fill(2), total: 33, band: "高い", choice: true },
  { kind: "stress", work: true, pick: [0, 0, 0, 3, 3, 3, ...B25, 2, 2, 2, 2, 2, 2], total: 25, band: "中くらい", choice: true, note: "原因と支えで目安をこえた" },
  { kind: "utsu", pick: fill(0, 9), total: 0, band: "ごく軽い", choice: true },
  { kind: "utsu", pick: fill(5, 9), total: 5, band: "軽い", choice: true },
  { kind: "utsu", pick: fill(10, 9), total: 10, band: "中くらい", choice: true },
  { kind: "utsu", pick: fill(15, 9), total: 15, band: "やや重い", choice: true },
  { kind: "utsu", pick: [2, 2, 1, 0, 0, 0, 0, 0, "skip"], total: 5, band: "軽い", choice: true, note: "9問目は答えずに進む" },
  { kind: "utsu", pick: fill(20, 9), total: 20, band: "重い", choice: false },
  { kind: "utsu", pick: [2, 2, 0, 0, 0, 0, 0, 0, 1], total: 5, band: "軽い", choice: false, note: "9問目に1点" },
  { kind: "utsu", pick: [3, 3, 3, 0, 0, 0, 0, 0, 2], total: 11, band: "中くらい", choice: false, note: "9問目に2点" },
  { kind: "utsu", pick: [3, 3, 3, 3, 0, 0, 0, 0, 3], total: 15, band: "やや重い", choice: false, note: "9問目に3点" },
  { kind: "fuan", pick: fill(0, 7), total: 0, band: "ごく軽い", choice: true },
  { kind: "fuan", pick: fill(5, 7), total: 5, band: "軽い", choice: true },
  { kind: "fuan", pick: fill(10, 7), total: 10, band: "中くらい", choice: true },
  { kind: "fuan", pick: fill(15, 7), total: 15, band: "重い", choice: false },
  { kind: "jikokouteikan", pick: rse(0, 3), total: 0, band: "低め", choice: true },
  { kind: "jikokouteikan", pick: rse(1, 1), total: 15, band: "平均的", choice: true },
  { kind: "jikokouteikan", pick: rse(3, 0), total: 30, band: "高め", choice: true },
];

let good = 0;
const bad = [];
const errors = [];
const check = (name, ok, detail = "") => { if (ok) good++; else { bad.push(name); console.log(`× ${name} ${detail}`); } };

/* share: "ari" 使える / "nashi" 使えない / "yameru" 本人が閉じた / "shippai" ほかの失敗 */
async function open(browser, c, share, width = 390) {
  const context = await browser.newContext({ viewport: { width, height: 844 }, reducedMotion: "reduce" });
  await context.addInitScript((mode) => {
    window.__events = []; window.__opened = []; window.__shared = []; window.__copied = [];
    window.gtag = (...args) => window.__events.push(args);
    window.open = (...args) => { window.__opened.push(args); return null; };
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (t) => { window.__copied.push(t); } } });
    Object.defineProperty(navigator, "share", { configurable: true, value: mode === "nashi" ? undefined : async (data) => { window.__shared.push(data); if (mode === "yameru") throw new DOMException("", "AbortError"); if (mode === "shippai") throw new DOMException("", "NotAllowedError"); } });
  }, share);
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push({ kind: "pageerror", page: c.kind, text: String(e) }));
  page.on("console", (m) => { if (m.type() === "error") errors.push({ kind: "console", page: c.kind, text: m.text(), url: m.location().url }); });
  await page.route(/googlesyndication|doubleclick|google-analytics|googletagmanager/, (r) => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  await page.goto(`${origin}/check/${c.kind}`, { waitUntil: "load" });
  await page.waitForFunction(() => { const e = document.querySelector(".ck-q input"); return e && Object.keys(e).some((k) => k.startsWith("__reactProps")); });
  await page.waitForTimeout(400);
  if (c.kind === "stress") { await page.locator(".ck-work label").nth(c.work ? 0 : 1).click(); await page.locator(".ck-cards .ck-q").first().waitFor(); }
  await page.evaluate((pick) => document.querySelectorAll(".ck-cards .ck-q").forEach((q, i) => (pick[i] === "skip" ? q.querySelector(".ck-skip input") : q.querySelectorAll(".ck-choices input")[pick[i]]).click()), c.pick);
  await page.locator(".ck-submit").click();
  await page.locator(".ck-result h1").waitFor({ timeout: 10000 });
  return { context, page };
}
const shown = (page) => page.locator(".ck-share-text p").first().innerText();
const params = (href) => { const u = new URL(href); return { host: u.host, text: u.searchParams.get("text"), url: u.searchParams.get("url") }; };

async function one(browser, c) {
  const name = `${c.kind} ${c.band}${c.note ? `(${c.note})` : ""}`;
  const link = `https://shougainenkin-note.net/check/${c.kind}?utm_source=share&utm_medium=social`;
  const plain = HEAD[c.kind] + TAIL[c.kind], withBand = `${HEAD[c.kind]}結果は「${c.band}」だった。${TAIL[c.kind]}`;
  const { context, page } = await open(browser, c, "nashi");
  const events = () => page.evaluate(() => window.__events.filter((e) => e[1] === "check_share").map((e) => e[2]));
  check(`${name}: 点数`, Number(await page.locator(".ck-score b").first().innerText()) === c.total);
  check(`${name}: 押す前は、文もボタンも出ない`, !(await page.locator(".ck-share-panel").isVisible()));
  await page.getByRole("button", { name: "シェアする", exact: true }).click();
  const radios = page.locator(".ck-share-panel").getByRole("radio");
  check(`${name}: 選ぶ所`, (await radios.count()) === (c.choice ? 2 : 0));
  check(`${name}: はじめの文は結果なし`, (await shown(page)) === plain, await shown(page));
  check(`${name}: リンクも見える`, (await page.locator(".ck-share-url").innerText()) === link);
  check(`${name}: 注意書き`, (await page.locator(".ck-share-note").innerText()) === NOTE);
  check(`${name}: まだ何も送らない・開かない`, (await events()).length === 0 && (await page.evaluate(() => window.__opened.length)) === 0);
  const go = page.getByRole("button", { name: "この文でシェアする" });
  await go.click();
  const press = async (text, yesno) => {
    await page.evaluate(() => { window.__opened = []; window.__copied = []; window.__events = []; });
    for (const label of ["X", "LINE"]) await page.getByRole("button", { name: label, exact: true }).click();
    await page.locator(".ck-share-ways button").nth(2).click();
    const opened = await page.evaluate(() => window.__opened);
    const [x, line] = opened.map((o) => params(o[0]));
    const onScreen = await shown(page);
    check(`${name}: X と LINE の文が画面と同じ(${yesno})`, opened.length === 2 && onScreen === text && [x, line].every((p) => p.text === onScreen && p.url === link) && x.host === "x.com" && line.host === "social-plugins.line.me", JSON.stringify([x, line, onScreen]));
    check(`${name}: コピーはリンクだけ(${yesno})`, JSON.stringify(await page.evaluate(() => window.__copied)) === JSON.stringify([link]));
    check(`${name}: 計測は3つの値だけ(${yesno})`, JSON.stringify(await events()) === JSON.stringify(["x", "line", "copy"].map((method) => ({ check_kind: c.kind, method, with_result: yesno }))), JSON.stringify(await events()));
  };
  await press(plain, "no");
  if (c.choice) {
    check(`${name}: 選ぶ所の言葉`, (await radios.nth(0).isChecked()) && JSON.stringify(await page.locator(".ck-share-choices label").allInnerTexts()) === JSON.stringify(["結果は入れない", `結果を入れる（「${c.band}」）`]));
    /* キーボードだけで選ぶ */
    await radios.nth(0).focus(); await page.keyboard.press("ArrowDown");
    check(`${name}: 矢印のキーで選べる`, await radios.nth(1).isChecked());
    await press(withBand, "yes");
    await radios.nth(0).focus(); await page.keyboard.press("ArrowDown"); await page.keyboard.press("ArrowUp");
    check(`${name}: 戻すと結果なしの文`, (await shown(page)) === plain);
  }
  check(`${name}: 横にはみ出さない`, await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll(".ck-share *")].every((e) => e.getBoundingClientRect().right <= innerWidth)));
  await page.emulateMedia({ media: "print" });
  check(`${name}: 印刷に出ない`, !(await page.locator(".ck-share").isVisible()));
  await context.close();
}

/* 端末のシェアが使えるとき・本人が閉じたとき・ほかの失敗 */
async function native(browser, mode) {
  const c = CASES[2], { context, page } = await open(browser, c, mode, 375);
  await page.getByRole("button", { name: "シェアする", exact: true }).click();
  check(`端末のシェア(${mode}): 「シェアする」だけでは開かない`, (await page.evaluate(() => window.__shared.length)) === 0);
  await page.locator(".ck-share-panel").getByRole("radio").nth(1).check({ force: true });
  await page.getByRole("button", { name: "この文でシェアする" }).click();
  await page.waitForTimeout(100);
  const shared = await page.evaluate(() => window.__shared);
  check(`端末のシェア(${mode}): 画面の文とリンクだけを渡す`, shared.length === 1 && JSON.stringify(Object.keys(shared[0]).sort()) === '["text","url"]' && shared[0].text === (await shown(page)) && shared[0].text.includes("結果は「高い」だった。") && shared[0].url === (await page.locator(".ck-share-url").innerText()), JSON.stringify(shared));
  check(`端末のシェア(${mode}): 計測`, JSON.stringify(await page.evaluate(() => window.__events.filter((e) => e[1] === "check_share").map((e) => e[2]))) === '[{"check_kind":"stress","method":"native","with_result":"yes"}]');
  check(`端末のシェア(${mode}): 3つのボタン`, (await page.locator(".ck-share-ways").isVisible()) === (mode === "shippai"));
  await context.close();
}

await seki(4);
const browser = await chromium.launch();
const jobs = [...CASES.map((c) => () => one(browser, c)), ...["ari", "yameru", "shippai"].map((m) => () => native(browser, m))];
await Promise.all([0, 1, 2, 3].map(async () => { for (let job; (job = jobs.shift()); ) await job(); }));
await browser.close();
const sorted = sortBrowserErrors(errors, origin);
for (const e of [...sorted.ng, ...sorted.ask]) console.log("ブラウザのエラー", e);
check("ブラウザのエラー", !sorted.stop);
console.log(`check-share: ${good} / ${good + bad.length} 合格`);
if (bad.length) process.exitCode = 1;
