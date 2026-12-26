// node scripts/verify-columns.mjs http://localhost:3107
// 12項目をすべて実行し、失敗をまとめて報告する。失敗時は exit 1。
// 結論の箱は47本共通のデザイン要素で、記事の厚みではないため、字数の判定対象は本文に限る。
import assert from "node:assert/strict";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { parse } from "node-html-parser";
import ts from "typescript";
import { chromium } from "playwright";
import { seki } from "./lib/seki.mjs";
import { parseColumns, generatedColumn, plain } from "./import-columns.mjs";
import { explainAmount, contextAround } from "./lib/amounts-derive.mjs";
import { ASSUMED_EXAMPLE_AMOUNTS } from "./lib/amounts-assumed.mjs";
await import("./lib/ts-alias.mjs");
const { COLUMNS } = await import("../lib/columns.ts");
const { AMOUNTS_2026, REFERENCE_AMOUNTS, STATISTICS } = await import("../data/amounts.ts");
const amountSources = { reference: REFERENCE_AMOUNTS, statistics: STATISTICS };
const { SAIKETSU_CASES } = await import("../lib/saiketsu.ts");
const { isPublishedInternalPath } = await import("../lib/published-links.ts");
const { GOKAI } = await import("../data/gokai.ts");
const { TENSOU_COLUMNS } = await import("../lib/tensou.ts");

const origin = process.argv[2] ?? process.env.VERIFY_ORIGIN ?? "http://localhost:3107";
// 計算例の仮定値は scripts/lib/amounts-assumed.mjs(prelaunch-check.mjs の A-8 と共有)。
// 原稿に道具リンクが無い記事。原稿は変えない(2026-09-13 ユーザー承認)。原稿に道具リンクが入ったら外す。
const NO_TOOL_LINK = {
  "shindansho-shurojokyo": "働く・作業所8本(2026-09-13)の原稿に /dougu/ へのリンクが無い",
  "kousei-3kyu-hataraku": "働く・作業所8本(2026-09-13)の原稿に /dougu/ へのリンクが無い",
  "zaitaku-freelance-nenkin": "働く・作業所8本(2026-09-13)の原稿に /dougu/ へのリンクが無い",
  "sagyousho-hajimeru-tsutaeru": "働く・作業所8本(2026-09-13)の原稿に /dougu/ へのリンクが無い",
  "sagyousho-kayoenai": "働く・作業所8本(2026-09-13)の原稿に /dougu/ へのリンクが無い",
};
/* 新しい見せ方のコラム(components/column-compact/)。結論の箱・目次・本文の入れ物の作りがちがうので、
   検査1(結論の表示)・3(道具リンクを探す場所)・10(目次)だけ、この記事では見方を変える。ほかの検査は同じ。 */
const COMPACT = new Set([
  "teishutsusaki-yuusou", "moushitatesho-a4-insatsu", "shinsei-kikan",
  "jushinjokyo-shomeisho", "shinsatsu-mae-memo", "nichijo-seikatsu-7koumoku", "moushitatesho-kikan-kugiri",
  "koushin-kakuninhodo", "shindansho-kakunin", "shindansho-jittai-chigau",
  "shindansho-ishi-ni-tsutaeru",
  "moushitatesho-mijushin-kikan",
  "gaku-kaitei-seikyuu",
  "shindansho-tanomikata",
  "nenkin-jimusho-soudan",
  "hikazei-shuunyuu",
  "moushitatesho-kakikata",
  "shindansho-irai-timing",
  "hitsuyou-shorui-seishin",
  "shindansho-kaitekurenai",
  "hatarakinagara",
  "hattatsu-shougai",
  "kousei-3kyu-hataraku",
  "shindansho-shurojokyo",
  "kazoku-enjo-kakikata",
  "taishou-shoubyou-kyoukai",
  "kiso-kousei-chigai",
  "techou-to-nenkin",
  "sagyousho-hajimeru-tsutaeru",
  "fushikyu-85ken",
  "shoshinbi-haiin",
  "daisansha-shomei",
  "jibun-de-shinsei",
  "hatachi-mae",
  "ikura-moraeru",
  "koushin-hatarakinagara",
  "hitorigurashi-furi",
  "jukyuugo-tetsuduki",
  "kougin-nenkin-tedori",
  "muryou-soudan-psw",
  "ninteibi-jigojusho",
  "nofu-yoken",
  "sagyousho-kayoenai",
  "shakaiteki-chiyu",
  "sharoushi-kawaranai-koto",
  "shinsa-shikumi-nintei-i",
  "shinsei-shindoi",
  "shoubyou-teatekin",
  "shougaisha-koyou-nenkin",
  "sokyuu-seikyuu",
  "tekio-shogai-shogai-nenkin",
  "zaitaku-freelance-nenkin",
]);
const assumedAmounts = [];
const out = "docs/verification/columns-rewrite-2026-09-04";
mkdirSync(out, { recursive: true });
const baseline = JSON.parse(readFileSync(`${out}/baseline.json`, "utf8"));
const articles = Object.values(parseColumns());
const results = [];
const extra = [];
const failures = (number, label) => {
  const errors = [];
  const check = (condition, message) => { if (!condition) errors.push(message); };
  const finish = () => results.push({ number, label, ok: !errors.length, errors });
  return { check, finish };
};
const documents = new Map();
for (const a of articles) {
  const response = await fetch(`${origin}/columns/${a.slug}`);
  assert.equal(response.status, 200, a.slug);
  documents.set(a.slug, parse(await response.text()));
}

{
  /* 新しい見せ方のコラムの画面に、架空の人の名前を出さない(2026-12-24 に原稿から消した。戻っていないかを見る) */
  const { check, finish } = failures(21, "新しい見せ方のコラムに、架空の人の名前(ミナコ・タカシ・ケンジ・アキラ・ユカ・ソウタ・ヒロシ・アキ)が出ない");
  for (const slug of COMPACT) {
    const text = documents.get(slug).querySelector("body").textContent;
    for (const name of ["ミナコ", "タカシ", "ケンジ", "アキラ", "ユカ", "ソウタ", "ヒロシ", "アキ"]) check(!text.includes(name), `${slug}: 「${name}」`);
  }
  finish();
}
{
  const { check, finish } = failures(1, "55記事すべてにlead 3〜5項目・原稿との完全一致");
  check(articles.length === 55, "記事数");
  for (const a of articles) {
    check(a.lead.length >= 3 && a.lead.length <= 5, a.slug);
    check(readFileSync(`content/columns/${a.slug}.ts`, "utf8") === generatedColumn(a), `${a.slug}: 生成結果に差異`);
    const lead = documents.get(a.slug).querySelectorAll(".ar-conclusion p").map(p => p.textContent);
    /* 新しい見せ方では、冒頭はデザインの「まず、これだけ」。原稿の lead は画面に出さない */
    if (COMPACT.has(a.slug)) check(documents.get(a.slug).querySelectorAll(".ts-first p").length >= 2, `${a.slug}: 「まず、これだけ」の箱`);
    else check(JSON.stringify(lead) === JSON.stringify(a.lead), `${a.slug}: 結論の表示`);
  }
  finish();
}
{
  const { check, finish } = failures(2, "本文の文中太字0（段落頭・表・Q・裁決リードのみ）");
  for (const a of articles) for (const line of a.content.split("\n")) {
    if (!line.includes("**") || line.startsWith("|")) continue;
    /* 箇条書き・番号つきの項目の頭の太字(「1. **記録を始める。** …」)は段落頭と同じ扱い(2026-09-08) */
    check(/^(?:[-*] |\d+\. )?\*\*[^*]+\*\*[^*]*$/.test(line), `${a.slug}: ${line}`);
  }
  finish();
}
{
  const { check, finish } = failures(3, "道具リンク1本以上（指定3記事と、原稿に道具リンクが無い5記事を除く）");
  for (const a of articles) if (!baseline.special[a.slug] && !NO_TOOL_LINK[a.slug]) check(documents.get(a.slug).querySelectorAll(`${COMPACT.has(a.slug) ? ".cc-body" : ".column-body"} a[href^="/dougu/"]`).length > 0, a.slug);
  finish();
}
{
  const { check, finish } = failures(4, "裁決IDはverifiedのみ・PDFリンクとして表示");
  for (const a of articles) {
    for (const [id] of a.content.matchAll(/\b[hr]\d\d(?:_\d\d)?(?:_r\d\d)?-\d\d_\d\d\b/g)) check(SAIKETSU_CASES.some(item => item.id === id && item.verified), `${a.slug}: 未確認ID ${id}`);
    const cases = [...a.content.matchAll(/^\*\*[^*]*?\b([hr]\d\d(?:_\d\d)?(?:_r\d\d)?-\d\d_\d\d)\b[^*]*\*\*\s*—/gm)].map(match => match[1]);
    const pdfs = documents.get(a.slug).querySelectorAll(".column-body .gokai-case a").map(link => link.getAttribute("href"));
    for (const id of cases) {
      const item = SAIKETSU_CASES.find(item => item.id === id);
      check(Boolean(item?.verified), `${a.slug}: ${id}`);
      check(item && pdfs.includes(item.url), `${a.slug}: ${id} のPDFリンクなし`);
    }
  }
  finish();
}
{
  const { check, finish } = failures(5, "本文の内部リンクが公開済み・誤解カードの文言一致");
  const routes = new Set([
    ...Object.keys(JSON.parse(readFileSync(".next/prerender-manifest.json", "utf8")).routes),
    ...Object.keys(JSON.parse(readFileSync(".next/server/app-paths-manifest.json", "utf8"))).filter(path => !path.includes("[")).map(path => path.replace(/\/page$/, "")),
  ]);
  for (const a of articles) {
    for (const link of documents.get(a.slug).querySelectorAll('.column-body a[href^="/"]')) {
      const href = link.getAttribute("href");
      check(isPublishedInternalPath(href), `${a.slug}: 非公開判定 ${href}`);
      const pathname = href.split(/[?#]/)[0];
      check(routes.has(pathname), `${a.slug}: 実在しないパス ${pathname}`);
    }
    for (const m of a.content.matchAll(/^→ 「(.+)」は誤解です\(\/gokai\/([^()]+)\)$/gm)) check(GOKAI.some(card => card.slug === m[2] && card.misconception === `「${m[1]}」`), `${a.slug}: 誤解の文言 ${m[2]}`);
  }
  finish();
}
{
  const { check, finish } = failures(6, "10万円以上の金額がamounts-deriveまたは宣言済み仮定値で説明できる");
  const explained = [];
  const usedAssumptions = new Set();
  let unexplainedCount = 0;
  for (const a of articles) {
    // metaTitle・description・lead・本文を1行ずつ。文脈(月額・約・差)は contextAround で、表のセルなら見出し行も含む(2026-09-13)
    const column = COLUMNS.find(column => column.slug === a.slug);
    const text = [column.metaTitle ?? "", column.title, column.description, ...a.lead, a.content].join("\n");
    // 仕上げ指示§1の10万円以上。式中の円が省略された数も拾う(件数・人数などの単位が続くものは金額ではないので除く)。
    // 万円表記は入力値の宣言利用を検出する（約○万円などの丸め表示は重複検算しない）。
    const amounts = [...text.matchAll(/\d{1,3}(?:,\d{3})+(?:円)?/g)]
      .filter(m => !/^(件|人|回|日|か所|カ所|ヶ所|事業所|票|世帯)/.test(text.slice(m.index + m[0].length, m.index + m[0].length + 3)))
      .map(m => ({ text: m[0], value: Number(m[0].replace(/[,円]/g, "")), index: m.index }));
    for (const [value, reason] of Object.entries(ASSUMED_EXAMPLE_AMOUNTS)) {
      if (!reason.split("。").some(part => part.startsWith(`${a.slug}:`))) continue;
      const inYen = amounts.some(amount => amount.value === Number(value));
      const inMan = text.includes(`${Number(value) / 10000}万円`);
      if (inYen || inMan) usedAssumptions.add(Number(value));
    }
    for (const amount of amounts.filter(amount => amount.value >= 100000)) {
      const context = contextAround(text, amount.index);
      const reason = ASSUMED_EXAMPLE_AMOUNTS[amount.value];
      const assumption = reason?.split("。").some(part => part.startsWith(`${a.slug}:`)) ? reason : null;
      const expression = assumption ? `仮定値: ${assumption}` : explainAmount(amount.value, AMOUNTS_2026, context, amountSources);
      if (!expression) unexplainedCount += 1;
      check(Boolean(expression), `${a.slug}: ${amount.text} / ${context}`);
      if (expression) explained.push({ slug: a.slug, amount: amount.text, expression });
    }
    if (a.amounts) check(/const rawContent =/.test(readFileSync(`content/columns/${a.slug}.ts`, "utf8")) && /const content = apply2026Amounts\(rawContent\)/.test(readFileSync(`content/columns/${a.slug}.ts`, "utf8")), `${a.slug}: apply2026Amounts維持`);
  }
  for (const [value, reason] of Object.entries(ASSUMED_EXAMPLE_AMOUNTS)) {
    const used = usedAssumptions.has(Number(value));
    assumedAmounts.push({ value: Number(value), reason, used });
    console.log(`仮定値: ${Number(value).toLocaleString("en-US")}(${reason})`);
    if (!used) console.warn(`警告: 使われていない宣言 ${value} (${reason})`);
  }
  writeFileSync(`${out}/amounts.json`, JSON.stringify(explained, null, 2) + "\n");
  console.log(`未説明額: ${unexplainedCount}件`);
  finish();
}
{
  const { check, finish } = failures(7, "禁止文字列・変更コメントなし");
  const forbidden = /toip_hokkaido|youtube|note\.com|x\.com\/|twitter|経験として語られています|現場の肌感|<!--|\{\{[a-zA-Z]/i;
  for (const a of articles) check(!forbidden.test(a.content), a.slug);
  finish();
}
{
  const { check, finish } = failures(8, "URL・slug・h1・title・metaTitleが作業前と一致");
  for (const previous of baseline.columns) {
    if (Object.hasOwn(TENSOU_COLUMNS, previous.slug)) continue; /* 転送したコラムは、下の検査22で見る */
    const column = COLUMNS.find(column => column.slug === previous.slug);
    const dom = documents.get(previous.slug);
    check(Boolean(column), `${previous.slug}: slug`);
    check(column?.title === previous.title && (column?.metaTitle ?? null) === previous.metaTitle, `${previous.slug}: title/metaTitle`);
    check(dom.querySelectorAll("h1").length === 1 && dom.querySelector("h1").textContent === previous.h1, `${previous.slug}: h1`);
    check(dom.querySelector("title").textContent === previous.htmlTitle, `${previous.slug}: HTML title`);
    check(dom.querySelector('link[rel="canonical"]').getAttribute("href") === previous.canonical, `${previous.slug}: canonical`);
  }
  finish();
}
{
  const { check, finish } = failures(9, "47記事のFAQPageと画面のQ/Aが本文に一致");
  const compact = text => text.replace(/\s/g, "");
  for (const a of articles) {
    const dom = documents.get(a.slug);
    const schemas = dom.querySelectorAll('script[type="application/ld+json"]').map(el => JSON.parse(el.textContent)).flatMap(item => item["@graph"] ?? [item]);
    const faqs = schemas.filter(item => item["@type"] === "FAQPage");
    check(faqs.length === 1, `${a.slug}: FAQPage数`);
    check(JSON.stringify(faqs[0]?.mainEntity.map(q => ({ question: q.name, answer: q.acceptedAnswer.text }))) === JSON.stringify(a.faqs), `${a.slug}: FAQPageと本文`);
    const qs = dom.querySelectorAll(".faq-question");
    check(qs.length === a.faqs.length, `${a.slug}: Q数`);
    /* 新しい見せ方では、先に見せる質問が上に来るので、画面の順番は原稿とちがう。質問の文で原稿の組を探す(数・文の一致は同じに見る) */
    const seen = new Set();
    for (const [n, q] of qs.entries()) {
      const question = compact(q.textContent.replace(/^Q[.．]\s*/, ""));
      const i = COMPACT.has(a.slug) ? a.faqs.findIndex((faq, k) => !seen.has(k) && compact(faq.question) === question) : n;
      seen.add(i);
      check(question === compact(a.faqs[i]?.question ?? ""), `${a.slug}: Q${n + 1}`);
      const answerParts = [];
      let answer = q.nextElementSibling;
      while (answer && answer.tagName !== "H2" && answer.tagName !== "H3") {
        answerParts.push(answer.textContent);
        answer = answer.nextElementSibling;
      }
      check(compact(answerParts.join(" ").replace(/^A[.．]\s*/, "")) === compact(a.faqs[i]?.answer ?? ""), `${a.slug}: A${i + 1}`);
    }
  }
  finish();
}
{
  const { check, finish } = failures(10, "375pxでページ横スクロールなし・目次は閉じた状態");
  await seki(1); /* 1枚ずつ開く */
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 1 });
    for (const a of articles) {
      await page.goto(`${origin}/columns/${a.slug}`, { waitUntil: "networkidle" });
      const rejectAnalytics = page.getByRole("button", { name: "拒否する", exact: true });
      if (await rejectAnalytics.isVisible()) await rejectAnalytics.click();
      await page.locator(COMPACT.has(a.slug) ? ".ts-toc" : ".article-toc").waitFor();
      const measurements = await page.evaluate(() => ({
        viewport: innerWidth, width: document.documentElement.scrollWidth,
        tocOpen: document.querySelector(".article-toc")?.open ?? false,
        tables: [...document.querySelectorAll(".column-body table")].map(table => ({ width: table.scrollWidth, container: table.parentElement.clientWidth, overflow: getComputedStyle(table.parentElement).overflowX })),
      }));
      check(measurements.width <= measurements.viewport, `${a.slug}: ${JSON.stringify(measurements)}`);
      check(!measurements.tocOpen, `${a.slug}: 目次が開いている`);
      check(measurements.tables.every(table => table.overflow === "auto"), `${a.slug}: 表のスクロール容器`);
      if (["fushikyuu-shinsa-seikyu", "nichijo-seikatsu-7koumoku", "moushitatesho-a4-insatsu", "jibun-de-shinsei"].includes(a.slug)) {
        await page.screenshot({ path: `${out}/${a.slug}-375.png` });
        const table = page.locator(".column-body .article-table-figure").first();
        if (await table.count()) { await table.scrollIntoViewIfNeeded(); await page.screenshot({ path: `${out}/${a.slug}-table-375.png` }); }
      }
    }
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(`${origin}/columns/fushikyuu-shinsa-seikyu`, { waitUntil: "networkidle" });
    await page.screenshot({ path: `${out}/fushikyuu-shinsa-seikyu-1280.png` });
    const width = await page.locator(".column-body").evaluate(el => el.getBoundingClientRect().width);
    check(width >= 680 && width <= 720, `デスクトップ本文幅: ${width}`);
    await page.locator(".gokai-case").first().scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${out}/fushikyuu-shinsa-seikyu-case-1280.png` });
  } finally { await browser.close(); }
  finish();
}

{
  // SEO 2026-09-15 §2: AI の回答は冒頭を抜くので、lead の1行目は最初の句点(。を含む)までを80字以内の直答にする
  const { check, finish } = failures(11, "lead 1行目の最初の句点までが80字以内");
  for (const a of articles) {
    const first = plain(a.lead[0]);
    const sentence = first.includes("。") ? first.slice(0, first.indexOf("。") + 1) : first;
    check([...sentence].length <= 80, `${a.slug}: ${[...sentence].length}字 ${sentence}`);
  }
  finish();
}
{
  // SEO・AIO 2026-09-23 §3: Bing の「meta description が短すぎる」。55本すべて80字以上(上限は設けない。160字超の7本は削らない約束)
  const { check, finish } = failures(12, "description が80字以上・「*」なし・「道具」「個人で運営」「紹介料」なし");
  check(COLUMNS.length === 55, `記事数 ${COLUMNS.length}`);
  for (const column of COLUMNS) {
    const length = [...column.description].length;
    check(length >= 80, `${column.slug}: ${length}字 ${column.description}`);
    check(!column.description.includes("*"), `${column.slug}: 「*」`);
    for (const word of ["道具", "個人で運営", "紹介料"]) check(!column.description.includes(word), `${column.slug}: 「${word}」`);
  }
  console.log(`description: ${COLUMNS.length}本の最短 ${Math.min(...COLUMNS.map(column => [...column.description].length))}字`);
  finish();
}
{
  /* 2026-12-26: 初診日のコラム2本を、困りごと別の1本にまとめた。
     古い住所は1回の301で新しいページへ移り、一覧・サイトマップ・どのコラムの本文や関連記事にも残っていないこと。原稿は消していないこと */
  const { check, finish } = failures(22, "転送したコラム: 301で新しいページへ・一覧/サイトマップ/コラムのリンクに残っていない・原稿は残っている");
  const list = await (await fetch(`${origin}/columns`)).text();
  const sitemap = await (await fetch(`${origin}/sitemap.xml`)).text();
  const manuscripts = Object.entries(TENSOU_COLUMNS);
  check(manuscripts.length === 2, `転送したコラム ${manuscripts.length}本`);
  for (const [slug, to] of manuscripts) {
    const old = `/columns/${slug}`;
    const response = await fetch(`${origin}${old}`, { redirect: "manual" });
    const location = new URL(response.headers.get("location") ?? "/", origin).pathname;
    check(response.status === 301 && location === to, `${old}: ${response.status} → ${location}`);
    check((await fetch(`${origin}${to}`, { redirect: "manual" })).status === 200, `${to}: 200でない`);
    check(!COLUMNS.some(column => column.slug === slug), `${slug}: 一覧の表に残っている`);
    check(!list.includes(old), `${slug}: /columns に残っている`);
    check(!sitemap.includes(old), `${slug}: サイトマップに残っている`);
    check(sitemap.includes(to), `${to}: サイトマップに無い`);
    for (const a of articles) check(!documents.get(a.slug).toString().includes(old), `${a.slug}: ${old} へのリンクが残っている`);
    check(readFileSync(`content/columns/${slug}.ts`, "utf8").includes("export default content"), `${slug}: 原稿`);
  }
  finish();
}

// §3-8 / §6: ★3記事。新しい見出しとリンクの追加は許可する。
for (const [slug, before] of Object.entries(baseline.special)) {
  const dom = documents.get(slug).querySelector("article");
  const after = dom.querySelectorAll("h2").map(el => el.textContent);
  let cursor = 0;
  const missingHeadings = before.h2.filter(heading => {
    const index = after.indexOf(heading, cursor);
    if (index < 0) return true;
    cursor = index + 1;
    return false;
  });
  const links = new Set(dom.querySelectorAll('a[href^="/"]').map(el => el.getAttribute("href")));
  /* パンくずの先頭は、2026-12-18 のサイト刷新でトップ(/)から障害年金の入口(/shougainenkin)に変わった */
  const missingLinks = before.links.map(href => href === "/" ? "/shougainenkin" : href).filter(href => !links.has(href));
  const cta = dom.querySelectorAll(".app-cta").map(el => el.textContent.replace(/\s/g, ""));
  const ctaOk = before.cta.every(text => cta.includes(text));
  const oldSource = execFileSync("git", ["show", `${baseline.baseRef}:content/columns/${slug}.ts`], { encoding: "utf8" });
  const ast = ts.createSourceFile("article.ts", oldSource, ts.ScriptTarget.Latest, true);
  let original = "";
  const visit = node => {
    if (ts.isVariableDeclaration(node) && ["content", "rawContent"].includes(node.name.getText(ast)) && node.initializer && (ts.isStringLiteral(node.initializer) || ts.isNoSubstitutionTemplateLiteral(node.initializer))) original = node.initializer.text;
    ts.forEachChild(node, visit);
  };
  visit(ast);
  // 指示書§2と同じ測定: Markdown記法は残し、空白だけ除く。
  const length = text => text.replace(/\s/g, "").length;
  const article = articles.find(article => article.slug === slug);
  const current = article.rawContent;
  // 改稿で基準を置き直した記事は baseline.special[slug].baseChars(その時点の本文の字数)と比べる(baseNote に経緯)
  const oldCharacters = before.baseChars ?? length(original);
  const ratio = length(current) / oldCharacters;
  const leadCharacters = length(article.lead.join("\n"));
  const withLeadCharacters = length(current) + leadCharacters;
  extra.push({ slug, ok: !missingHeadings.length && !missingLinks.length && ctaOk && ratio >= .9 && ratio <= 1.1, missingHeadings, missingLinks, ctaOk, oldCharacters, newCharacters: length(current), ratio, leadCharacters, withLeadCharacters, withLeadRatio: withLeadCharacters / oldCharacters });
}
const report = { origin, baseline: baseline.baseRef, results, assumedAmounts, special: extra };
writeFileSync(`${out}/results.json`, JSON.stringify(report, null, 2) + "\n");
for (const result of results) console.log(`${result.number}. ${result.ok ? "○" : "×"} ${result.label}${result.errors.length ? ` (${result.errors.length}件)` : ""}`);
for (const result of extra) console.log(`★ ${result.ok ? "○" : "×"} ${result.slug}: ${JSON.stringify(result)}`);
if (results.some(result => !result.ok) || extra.some(result => !result.ok)) process.exitCode = 1;
