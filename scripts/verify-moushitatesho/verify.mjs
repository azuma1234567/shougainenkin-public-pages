/* 申立書ツールの、様式の位置以外の完了条件(設計 §14 / 指示書2 §3)。
     npm run build && node scripts/verify-moushitatesho/verify.mjs
   位置の検証は scripts/verify-moushitatesho-layout.mjs のほう。
   2026-09-04 に v2 用へ書き直した(旧版は v1 のデータと旧クラス名を前提にしていた)。 */
import { chromium, devices } from "playwright";
import { seki } from "../lib/seki.mjs";
import { execFileSync, spawn } from "node:child_process";
import { readFileSync } from "node:fs";
import { SAMPLES } from "./samples.mjs";

const PORT = process.env.MT_PORT ?? "3261";
const CHROME = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const TOOL_URL = `http://127.0.0.1:${PORT}/dougu/moushitatesho`;
const PRINT_URL = `${TOOL_URL}/insatsu`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const SOURCES = [
  "components/tools/MoushitateshoTool.tsx", "components/tools/MoushitateshoPrint.tsx",
  "components/tools/MoushitateshoSheet.tsx", "components/tools/MoushitateshoCapacity.tsx", "components/tools/MoushitateshoTasuke.tsx", "components/tools/MoushitateshoParts.tsx", "components/tools/MoushitateshoByouin.tsx", "components/tools/MoushitateshoShitsumon.tsx", "lib/moushitatesho-byouin.ts", "data/moushitatesho/shitsumon.ts", "components/tools/AutoText.tsx", "data/moushitatesho/tasuke.ts",
  "components/tools/MoushitateshoLive.tsx", "lib/moushitatesho-live.ts", "data/moushitatesho/mihon.ts",
  "lib/moushitatesho-pdf.ts", "lib/moushitatesho-storage.ts", "lib/moushitatesho-sheets.ts", "lib/moushitatesho-tel.ts", "lib/moushitatesho-periods.ts", "lib/moushitatesho-early.ts",
  "components/tools/MoushitateshoIriguchi.tsx", "components/tools/CopyPageLink.tsx", "lib/moushitatesho-track.ts", "lib/iriguchi.ts", "lib/copy-text.ts",
  "lib/wareki.ts", "data/moushitatesho/types.ts", "data/moushitatesho/layout.ts",
  "app/dougu/moushitatesho/page.tsx", "app/dougu/moushitatesho/insatsu/page.tsx",
  "components/tools/MoushitateshoGamen.tsx", "components/tools/MoushitateshoLiveCtx.ts", "components/tools/MoushitateshoTasukeCtx.ts", "data/moushitatesho/pdf-forms.ts",
  "components/tools/MoushitateshoAi.tsx", "lib/moushitatesho-tashita.ts", "data/moushitatesho/ai-doui.ts",
];
/* 段階3(2026-12-28): 送ってよいのは、このファイルの fetch 1か所だけ。同意して押したときだけ動く(中身と順番は verify-moushitate-ai が見る)。
   ここの検査では AI を使わないので、通信の0件は、今までどおり厳しいまま */
const AI_FILE = "lib/moushitatesho-ai.ts";
const src = (f) => readFileSync(f, "utf8");
const stripComments = (t) => t.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|[^:])\/\/[^\n]*/g, "$1 ");

const results = [];
const check = (id, label, fn) => {
  try { results.push({ id, label, ok: true, note: fn() ?? "" }); }
  catch (e) { results.push({ id, label, ok: false, note: e.message.split("\n")[0] }); }
};
const fail = (m) => { throw new Error(m); };

try { execFileSync("bash", ["-c", `lsof -ti tcp:${PORT} | xargs -r kill`], { stdio: "ignore" }); } catch { /* 居なければよい */ }
await sleep(400);
const server = spawn("npm", ["run", "start", "--", "-p", PORT], { stdio: "ignore" });
let ready = false;
for (let i = 0; i < 90; i += 1) {
  try { if ((await fetch(TOOL_URL)).ok) { ready = true; break; } } catch { /* まだ */ }
  await sleep(1000);
}
if (!ready) { server.kill("SIGTERM"); throw new Error("検証用サーバーが起動しない"); }
await seki(1); /* 1枚ずつ開く */
const browser = await chromium.launch({ headless: true, executablePath: CHROME });

/* 1. 外部へ何も送らない */
const network = [];
{
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  page.on("request", (r) => {
    const u = r.url();
    network.push({ method: r.method(), url: u, body: r.postData() || "",
      /* 2026-09-05 に全ページへ入れた AdSense の読み込み。道具の入力とは無関係だが、入力文字が乗っていないかは下で全通信を見る */
      ads: /googlesyndication\.com|doubleclick\.net|adtrafficquality\.google|google\.com\/recaptcha/.test(u),
      /* 同じサーバーの静的ファイル・ページ自身・画面遷移の先読みは「送信」ではない。
         入力が外へ出ているかは、URL と本文に入力文字列が乗っているかで見る。 */
      sameOriginStatic: u.startsWith(`http://127.0.0.1:${PORT}/`)
        && (/\/_next\//.test(u) || /\.(png|svg|ico|jpg|css|js|woff2?)($|\?)/.test(u)
            || /[?&]_rsc=/.test(u) || u.split("?")[0] === TOOL_URL || u.split("?")[0] === `${TOOL_URL}/`
            || u.split("?")[0] === PRINT_URL) });
  });
  await page.addInitScript((v) => {
    try { localStorage.setItem("shougainenkin-note:moushitatesho:v3", JSON.stringify(v)); } catch { /* 無くても動く */ }
  }, SAMPLES.typical);
  await page.goto(TOOL_URL);
  await page.getByRole("button", { name: "続きから" }).click().catch(() => {});
  await sleep(500);
  /* 印刷画面まで行って、そこでも通信を見る */
  await page.goto(PRINT_URL);
  await sleep(1200);
  await ctx.close();
}
check(1, "外部へ何も送らない", () => {
  const BAD = ["fetch(", "XMLHttpRequest", "sendBeacon", "WebSocket", "EventSource", "new Image(", "<form", "gtag", "dataLayer", "alert(", "confirm("];
  for (const f of SOURCES) {
    const code = stripComments(src(f));
    for (const b of BAD) if (code.includes(b)) fail(`${f} に ${b}`);
  }
  const ai = stripComments(src(AI_FILE));
  for (const b of BAD.filter((b) => b !== "fetch(")) if (ai.includes(b)) fail(`${AI_FILE} に ${b}`);
  if (ai.split("fetch(").length !== 2 || !ai.includes("fetch(AI_URL,")) fail(`${AI_FILE} の fetch が、AI の受け口への1か所だけでない`);
  const outside = network.filter((n) => !n.sameOriginStatic && !n.ads);
  if (outside.length) fail(`同じサーバーの静的ファイル・広告以外への通信 ${outside.length}件: ${outside.slice(0, 3).map((n) => n.method + " " + n.url).join(" / ")}`);
  const posts = network.filter((n) => n.method !== "GET" || n.body);
  if (posts.length) fail(`本文つき・GET以外の通信 ${posts.length}件: ${posts.map((n) => `${n.method} ${n.url} 中身: ${n.body.slice(0, 1500)}`).join(" / ")}`);
  /* 入力した文字が URL や本文に乗っていないか */
  const secrets = ["うつ病", "年金 太郎", "さくら病院", "1234-5678", "西新宿"];
  for (const n of network) {
    const hay = decodeURIComponent(n.url) + n.body;
    for (const w of secrets) if (hay.includes(w)) fail(`入力「${w}」が ${n.url} に乗っている`);
  }
  const ads = network.filter((n) => n.ads).length;
  return `ソース ${SOURCES.length}本に送信コード0 / 通信 ${network.length}件は同じサーバーの静的ファイル ${network.length - ads}件と全ページ共通の広告 ${ads}件(いずれも GET・本文なし)で、入力文字は乗っていない`;
});

/* 2. 期間が6つ以上で続紙へ自動で送られる */
{
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.addInitScript((v) => { window.name = `moushitatesho:${JSON.stringify(v)}`; }, SAMPLES.seven);
  await page.goto(PRINT_URL);
  await page.getByLabel("A3原寸").check();
  await page.locator("[data-sheet]").first().waitFor();
  await sleep(400);
  const sheets = await page.evaluate(() => [...document.querySelectorAll("[data-sheet]")].map((e) => e.dataset.sheet));
  const seq = await page.evaluate(() => [...document.querySelectorAll('[data-sheet="cont-front"] .mt-slot-digits')].map((e) => e.textContent));
  await ctx.close();
  const has = sheets.includes("cont-front");
  results.push({ id: 2, label: "期間が6つ以上になると続紙へ自動で送られる", ok: has,
    note: has ? `紙: ${sheets.join(" / ")} / 続紙の数字 ${seq.join(",")}` : `続紙が出ない(${sheets.join(",")})` });
}

/* 3〜9 はブラウザで一気に見る */
{
  const ctx = await browser.newContext({ viewport: { width: 375, height: 800 } });
  const page = await ctx.newPage();
  await page.goto(TOOL_URL);
  await page.getByRole("button", { name: "はじめる" }).click();
  await sleep(300);

  const wide = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
  results.push({ id: 6, label: "375px で横スクロールが出ない", ok: !wide,
    note: wide ? "横スクロールが出ている" : "scrollWidth = clientWidth" });

  /* 3. 入力の気づきが消えていない */
  const notices = ["5年をこえています。3〜5年ごとに分けて書く決まりです。", "発病より前から始まっています", "開始の月は空欄のままでも進めます"];
  /* 2026-12-28: 期間の知らせは、病院の画面の決まり(lib/moushitatesho-byouin.ts)へ移した。5年の文は、年金機構の記入の決まりに合わせた。書く画面は MoushitateshoGamen.tsx に分けた */
  const toolSrc = src("components/tools/MoushitateshoTool.tsx") + src("components/tools/MoushitateshoGamen.tsx") + src("lib/moushitatesho-byouin.ts");
  check(3, "入力の気づき(期間の3つ+収まらない知らせ)が消えていない", () => {
    for (const n of notices) if (!toolSrc.includes(n)) fail(`「${n}」が無い`);
    if (!toolSrc.includes("Capacity")) fail("収まらない欄の知らせが無い");
    if (!src("components/tools/MoushitateshoCapacity.tsx").includes("この枠に収まりません")) fail("収まらない文言が無い");
    return `期間の気づき3つ + 各欄の「収まりません」`;
  });

  /* 4. localStorage に保存され、読み直しで戻る。
     2026-09-06 に v3 の画面へ合わせた: 最初の画面は 傷病名(text)→ 発病日・初診日(date と「日は分からない」)。
     はじめる → 入力 → 印刷まで通しで動くことを、年月日あり / 日は分からない の2ケースで見る。 */
  const { MAIN_FRONT } = await import("../../data/moushitatesho/layout.ts");
  const readDate = (row) => page.evaluate((r) => {
    const find = (slot) => [...document.querySelectorAll('[data-sheet="main-front"] .mt-slot-digits')]
      .find((e) => e.style.left === `${slot.cx}mm` && e.style.top === `${slot.cy}mm`)?.textContent ?? "";
    return { year: find(r.year), month: find(r.month), day: find(r.day) };
  }, row);
  const savedV3 = () => page.evaluate(() => localStorage.getItem("shougainenkin-note:moushitatesho:v3"));

  await page.evaluate(() => { localStorage.clear(); });
  await page.reload();
  await page.getByRole("button", { name: "はじめる" }).click();
  await page.getByLabel("傷病名(診断書に書かれている名前)").fill("テスト傷病");
  await page.locator('input[type="date"]').nth(0).fill("2020-01-15");
  await page.locator('input[type="date"]').nth(1).fill("2020-06-15");
  await sleep(900);
  const saved = await savedV3();
  await page.reload();
  await sleep(600);
  const resumed = await page.getByText("前回の続きがあります", { exact: false }).count();
  check(4, "localStorage に保存され、開き直すと続きから書ける", () => {
    if (!saved) fail("v3 のキーに保存されていない");
    const v = JSON.parse(saved);
    if (v.byoumei !== "テスト傷病") fail("傷病名が保存されていない");
    if (v.hatsubyou !== "2020-01-15" || v.shoshin !== "2020-06-15") fail(`年月日が保存されていない(${v.hatsubyou} / ${v.shoshin})`);
    if (!resumed) fail("開き直しても「前回の続き」が出ない");
    return "傷病名・発病日 2020-01-15・初診日 2020-06-15 を v3 のキーに保存 / 再訪で続きから";
  });

  /* 4.1 年月日あり → 紙に 令和2年1月15日 / 令和2年6月15日 */
  await page.goto(PRINT_URL);
  await page.locator('[data-sheet="main-front"]').first().waitFor();
  await sleep(500);
  const withDay = { hatsubyou: await readDate(MAIN_FRONT.hatsubyou), shoshin: await readDate(MAIN_FRONT.shoshin) };
  check(4.1, "発病日 2020-01-15・初診日 2020-06-15 が紙に 令和2年1月15日 / 令和2年6月15日 で出る", () => {
    const want = (d, m) => d.year === "2" && d.month === m && d.day === "15";
    if (!want(withDay.hatsubyou, "1")) fail(`発病日 ${JSON.stringify(withDay.hatsubyou)}`);
    if (!want(withDay.shoshin, "6")) fail(`初診日 ${JSON.stringify(withDay.shoshin)}`);
    return `発病日 {年 ${withDay.hatsubyou.year}, 月 ${withDay.hatsubyou.month}, 日 ${withDay.hatsubyou.day}} / 初診日 {年 ${withDay.shoshin.year}, 月 ${withDay.shoshin.month}, 日 ${withDay.shoshin.day}}`;
  });

  /* 4.2 「日は分からない」→ 保存は YYYY-MM、紙の日欄が空欄 */
  await page.goto(TOOL_URL);
  await page.getByRole("button", { name: "続きから" }).click();
  await page.locator(".mt-datefield .mt-check input").nth(0).check();
  await page.locator(".mt-datefield .mt-check input").nth(1).check();
  await sleep(900);
  const savedNoDay = JSON.parse((await savedV3()) ?? "{}");
  await page.goto(PRINT_URL);
  await page.locator('[data-sheet="main-front"]').first().waitFor();
  await sleep(500);
  const noDay = { hatsubyou: await readDate(MAIN_FRONT.hatsubyou), shoshin: await readDate(MAIN_FRONT.shoshin) };
  check(4.2, "「日は分からない」で年月だけ保存され、紙の日欄が空欄になる", () => {
    if (savedNoDay.hatsubyou !== "2020-01" || savedNoDay.shoshin !== "2020-06") fail(`保存が年月でない(${savedNoDay.hatsubyou} / ${savedNoDay.shoshin})`);
    const want = (d, m) => d.year === "2" && d.month === m && d.day === "";
    if (!want(noDay.hatsubyou, "1")) fail(`発病日 ${JSON.stringify(noDay.hatsubyou)}`);
    if (!want(noDay.shoshin, "6")) fail(`初診日 ${JSON.stringify(noDay.shoshin)}`);
    return `保存 2020-01 / 2020-06 → 紙の日欄 "" / ""(年 2・月 1 / 年 2・月 6 は出る)`;
  });
  await page.goto(TOOL_URL);
  await page.getByRole("button", { name: "続きから" }).click();
  await sleep(300);

  /* 8・9. 出してはいけない言葉 */
  const bodyText = await page.evaluate(() => document.body.innerText);
  check(8, "「様式第120号の4」が画面にも紙にも無い", () => {
    for (const f of SOURCES) if (src(f).includes("様式第120号の4")) fail(`${f} にある`);
    if (bodyText.includes("様式第120号の4")) fail("画面に出ている");
    return "ソース・画面とも0件";
  });
  check(9, "判定・評価・攻略の語が無い", () => {
    const WORDS = ["判定します", "あなたは○級", "評価します", "攻略", "通りやすく", "有利になります"];
    for (const f of SOURCES) for (const w of WORDS) if (src(f).includes(w)) fail(`${f} に「${w}」`);
    for (const w of WORDS) if (bodyText.includes(w)) fail(`画面に「${w}」`);
    return `${WORDS.length}語とも0件`;
  });
  await ctx.close();
}

/* 12. 入力画面の「収まりません」と文字数の目安は、紙に刷る書体の指定と同じ数で計っている(2026-12-19。前は、紙の行の高さだけが変わって、ずれていた) */
{
  const { TEXT_LETTER_SPACING, TEXT_LINE_HEIGHT } = await import("../../data/moushitatesho/layout.ts");
  const { capacityOf } = await import("../../lib/moushitatesho-periods.ts");
  const { CONT_FRONT: CF, MAIN_FRONT: MF } = await import("../../data/moushitatesho/layout.ts");
  const bad = [], notes = [];
  for (const pt of [10.5, 9]) {
    const ctx = await browser.newContext({ viewport: { width: 1400, height: 1000 } });
    const page = await ctx.newPage();
    await page.addInitScript((v) => { window.name = `moushitatesho:${JSON.stringify(v)}`; }, { ...SAMPLES.seven, fontPt: pt });
    await page.goto(PRINT_URL);
    await page.getByLabel("A3原寸").check();
    await page.locator("[data-sheet]").first().waitFor();
    const real = await page.evaluate(() => ["main-front", "cont-front"].map((kind) => {
      const el = document.querySelector(`[data-sheet="${kind}"] [data-field="期間の状況"]`), cs = getComputedStyle(el), size = parseFloat(cs.fontSize);
      let n = 1;
      for (; n < 900; n += 1) { el.textContent = "病".repeat(n); if (el.scrollHeight > el.clientHeight + 1) break; }
      return { fits: n - 1, line: parseFloat(cs.lineHeight) / size, spacing: parseFloat(cs.letterSpacing) / size };
    }));
    await ctx.close();
    real.forEach((r, i) => {
      const shown = capacityOf([MF, CF][i].rows[0].body, pt), name = `${["本紙", "続紙"][i]} ${pt}pt`;
      if (Math.abs(r.line - TEXT_LINE_HEIGHT) > 0.005 || Math.abs(r.spacing - TEXT_LETTER_SPACING) > 0.002) bad.push(`${name}: 紙は行 ${r.line.toFixed(3)}・字間 ${r.spacing.toFixed(3)}`);
      if (shown > r.fits || shown < r.fits - 10) bad.push(`${name}: 目安 約${shown}字 / 紙に入るのは ${r.fits}字`);
      notes.push(`${name} 約${shown}字(紙には ${r.fits}字)`);
    });
  }
  /* 「動きを減らす」の設定でも、収まっている文に「収まりません」を出さない */
  for (const reducedMotion of ["reduce", "no-preference"]) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion });
    const page = await ctx.newPage();
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), ["shougainenkin-note:moushitatesho:v3", JSON.stringify(SAMPLES.typical)]);
    await page.goto(TOOL_URL);
    await page.getByRole("button", { name: "続きから" }).click();
    let wrong = 0;
    while (!(await page.getByRole("link", { name: "印刷プレビューを開く" }).count())) {
      wrong += await page.getByText("この枠に収まりません").count();
      await page.getByRole("button", { name: /^(次へ|次の期間へ|印刷へ進む)$/ }).click();
    }
    await ctx.close();
    if (wrong) bad.push(`動きの設定 ${reducedMotion}: 収まっている文に注意が ${wrong}回`);
  }
  results.push({ id: 12, label: "文字数の目安が、紙に本当に入る数と合っている", ok: !bad.length, note: bad.join(" / ") || notes.join(" / ") });
}

/* 5. JSON の書き出し→読み込みで往復する */
{
  const { normalize } = await import("../../lib/moushitatesho-storage.ts");
  const round = normalize(JSON.parse(JSON.stringify(SAMPLES.typical)));
  const same = JSON.stringify(round) === JSON.stringify(normalize(JSON.parse(JSON.stringify(round))));
  results.push({ id: 5, label: "JSON の書き出し→読み込みで往復して一致する", ok: same,
    note: same ? "typical を書き出して読み直しても同じ" : "往復で変わる" });
}

/* 7. キーボードだけで印刷まで行ける */
{
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto(TOOL_URL);
  let reached = false;
  for (let i = 0; i < 400; i += 1) {
    await page.keyboard.press("Tab");
    const el = await page.evaluate(() => {
      const a = document.activeElement;
      return { tag: a?.tagName, text: (a?.textContent || "").trim().slice(0, 20), href: a?.getAttribute?.("href") };
    });
    const isPrintLink = (e) => e.href === "/dougu/moushitatesho/insatsu";
    if (isPrintLink(el)) { reached = true; break; }
    if (["はじめる", "次へ", "次の期間へ", "続きから", "印刷へ進む"].includes(el.text)) {
      await page.keyboard.press("Enter");
      await sleep(250);
      /* 最後の画面は印刷リンクに自動でフォーカスが移る。Tab で通り過ぎる前に見る */
      const after = await page.evaluate(() => ({ href: document.activeElement?.getAttribute?.("href") }));
      if (isPrintLink(after)) { reached = true; break; }
    }
  }
  await ctx.close();
  results.push({ id: 7, label: "キーボードだけで印刷まで到達できる", ok: reached,
    note: reached ? "Tab と Enter だけで印刷プレビューのリンクに到達" : "400回の Tab で印刷まで届かなかった" });
}

/* 10 と 11 で使う。その見本で出るはずの紙の大きさ(mm)と、PDF の各ページの大きさ */
const { planSheets } = await import("../../lib/moushitatesho-sheets.ts");
const FORMATS = ["A3原寸", "A4分割"];
const wantPages = (sample, label) => {
  const conts = planSheets(sample.waku).conts;
  const contPages = conts.length + conts.filter((c) => c.back.length).length;
  return label === "A3原寸" ? [...Array(2).fill("297x420"), ...Array(contPages).fill("210x297")] : Array((2 + contPages) * 2).fill("297x210");
};
const pdfPages = (text, perMm = 10) => [...text.matchAll(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/g)].map((m) => m.slice(1).map((v) => Math.round(v * 25.4 / 72 * perMm) / perMm).join("x"));

/* 10. iPhone では、印刷を通さず端末の中で原寸の PDF を作る(lib/moushitatesho-pdf.ts。2026-12-17)。
   iPhone の名乗りと画面の大きさで開き、できた PDF のページ数と大きさ、出ていった通信を見る。
   Safari そのものの動きはここでは見られないので、直したら iOS シミュレータでも確かめること。 */
{
  const bad = [], notes = [];
  try { execFileSync("node", ["scripts/build-moushitatesho-pdf-forms.mjs", "--check"], { stdio: "pipe" }); }
  catch (e) { bad.push(String(e.stderr).match(/Error: (.*)/)?.[1] ?? "pdf-forms.ts の確認に失敗"); }
  const { defaultBrowserType: _, ...iphone } = devices["iPhone 14"];
  for (const name of ["typical", "max"]) {
    const ctx = await browser.newContext(iphone);
    const page = await ctx.newPage();
    const sent = [];
    page.on("request", (r) => { if (r.method() !== "GET" || r.postData()) sent.push(`${r.method()} ${r.url()} 中身: ${(r.postData() ?? "").slice(0, 1500)}`); });
    await page.addInitScript((v) => {
      window.name = `moushitatesho:${JSON.stringify(v)}`;
      const make = URL.createObjectURL.bind(URL);
      URL.createObjectURL = (b) => { if (b.type === "application/pdf") window.__pdf = b; return make(b); };
    }, SAMPLES[name]);
    await page.goto(PRINT_URL);
    for (const label of FORMATS) {
      const want = wantPages(SAMPLES[name], label);
      await page.getByLabel(label).check();
      await page.getByRole("button", { name: "PDFをつくる" }).click();
      await page.getByRole("button", { name: "PDFを保存する" }).waitFor({ timeout: 60000 }).catch(() => {});
      const { text, size } = await page.evaluate(async () => {
        const b = window.__pdf; window.__pdf = undefined;
        return b ? { text: new TextDecoder("latin1").decode(await b.arrayBuffer()), size: b.size } : { text: "", size: 0 };
      });
      const got = pdfPages(text);
      if (got.join() !== want.join()) bad.push(`${name}/${label}: ${got.join(",") || "PDF ができない"}(正しくは ${want.join(",")})`);
      if (size > 10 * 1024 * 1024) bad.push(`${name}/${label}: ${(size / 1048576).toFixed(1)}MB(コンビニの登録の上限 10MB を超える)`);
      notes.push(`${name}/${label} ${got.length}ページ ${(size / 1048576).toFixed(1)}MB`);
    }
    if (sent.length) bad.push(`${name}: GET 以外の通信 ${sent[0]}`);
    await ctx.close();
  }
  results.push({ id: 10, label: "iPhone では、端末の中で原寸の PDF ができる", ok: !bad.length, note: bad.join(" / ") || notes.join(" / ") });
}

/* 11. パソコンと Android の印刷で、最後に白紙が付かない(2026-12-17)。
   白紙も1ページなので、コンビニで印刷する人にはその分の料金がかかるおそれがある。
   本物の印刷と同じ経路(page.pdf)で出し、ページ数と大きさを順番どおりに見る。
   Chrome は紙の大きさを画素に丸める(420mm が 420.2mm になる)ので、大きさは 1mm 単位で比べる。 */
{
  const bad = [], notes = [];
  const { defaultBrowserType: _, ...pixel } = devices["Pixel 7"];
  for (const [device, opt] of [["パソコン", { viewport: { width: 1400, height: 1000 } }], ["Pixel 7", pixel]]) {
    const counts = [];
    for (const [name, sample] of Object.entries(SAMPLES)) {
      const ctx = await browser.newContext(opt);
      const page = await ctx.newPage();
      await page.addInitScript((v) => { window.name = `moushitatesho:${JSON.stringify(v)}`; }, sample);
      await page.goto(PRINT_URL);
      for (const label of FORMATS) {
        await page.getByLabel(label).check();
        await page.evaluate(() => document.fonts?.ready);
        const want = wantPages(sample, label);
        const got = pdfPages((await page.pdf({ printBackground: true, preferCSSPageSize: true })).toString("latin1"), 1);
        if (got.length !== want.length) bad.push(`${device}/${name}/${label}: ${got.length}ページ(正しくは ${want.length}ページ)`);
        else if (got.join() !== want.join()) bad.push(`${device}/${name}/${label}: ${got.join(",")}(正しくは ${want.join(",")})`);
        counts.push(`${name}/${label} ${got.length}`);
      }
      await ctx.close();
    }
    notes.push(`${device}: ${counts.join("・")}`);
  }
  results.push({ id: 11, label: "パソコンと Android の印刷で、最後に白紙が付かない", ok: !bad.length, note: bad.join(" / ") || notes.join(" / ") });
}

await browser.close();
server.kill("SIGTERM");

const ok = results.every((r) => r.ok);
console.log("# 申立書ツール 設計 §14 の完了条件(v2)\n");
for (const r of results.sort((a, b) => a.id - b.id)) console.log(`${r.ok ? "○" : "×"} ${r.id}. ${r.label}\n   ${r.note}`);
if (!ok) process.exitCode = 1;
