/* 幹10「受給が始まってから」の検証。docs/codex-jukyuugo-2026-09-05-instructions.md §6 の 2〜9。
   使い方: PORT=3000 npm run start を上げてから node scripts/verify-jukyuugo.mjs
   3・4・7 のくらべる元は scripts/verify-jukyuugo-kijun.json(2026-12-28 のページの文・数字・/dougu/kougin へのリンク)。
   はじめは2026年9月の原稿とくらべていたが、そのあとページを何度も書き直し、くらべる意味がなくなったので置き直した。
   ページをわざと直したときだけ、消える文を見てから --kaku で元を書き直す。 */
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright";

const BASE = process.env.BASE ?? "http://localhost:3000";
const KIJUN = new URL("./verify-jukyuugo-kijun.json", import.meta.url);
const kaku = process.argv.includes("--kaku");
const URLS = ["/jukyuugo", "/jukyuugo/hataraku", "/jukyuugo/sagyousho", "/jukyuugo/nukedasu", "/jukyuugo/okane", "/jukyuugo/a-gata-heisa", "/gokai/hataraitara-make"];
const results = [];
const ok = (n, pass, detail) => results.push({ n, pass, detail });

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const page = await browser.newPage();

/* 2. 7 URL が 200・sitemap 収録・h1 が1つ */
const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text();
const two = [];
for (const url of URLS) {
  const res = await fetch(BASE + url);
  await page.goto(BASE + url, { waitUntil: "networkidle" });
  const h1 = await page.locator("h1").count();
  two.push(`${url}: ${res.status} sitemap=${sitemap.includes(`<loc>https://shougainenkin-note.net${url}</loc>`) ? "有" : "無"} h1=${h1}`);
}
ok(2, two.every((t) => t.includes(": 200") && t.includes("sitemap=有") && t.endsWith("h1=1")), two.join("\n  "));

/* 本文テキストを集める */
const bodyText = {};
for (const url of URLS) {
  await page.goto(BASE + url, { waitUntil: "networkidle" });
  /* 土台(復元後)のハブは FAQ を <details> で畳むので、innerText に答えが入らない。
     開いてから読む(文の有無を見る検査なので、畳まれているかは問わない)。 */
  await page.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }));
  /* 日付・パンくず・自動で並ぶ記事の一覧は、ほかのページを足すだけで変わるので、くらべる文に入れない。 */
  await page.addStyleTag({ content: "main nav, .platform nav, .p-page-date, .hub-theme-columns { display: none !important }" });
  bodyText[url] = await page.locator("main, .platform").first().innerText();
}

/* 3. くらべる元の文が、1つも消えていないこと */
/* 表は行ごとではなくセルごとに見る(描画では改行で分かれるため)。 */
const norm = (t) => t.replace(/\s+/g, "").replace(/→/g, "");
const splitSentences = (t) => [...new Set(t.split(/[\n\t]+/).flatMap((line) => line.split(/(?<=。)/)).map(norm).filter((s) => s.length >= 12 && !/^最終更新/.test(s)))];
/* 毎年変わる年金の額は、元には名前({{…}})で書き、data/amounts.ts の値に開いてから比べる(実装と同じ値)。 */
const TOKENS = [...readFileSync("data/amounts.ts", "utf8").matchAll(/(\w+):\s*"([\d,]{6,})"/g)].map((m) => [m[1], m[2]])
  .filter(([key], i, all) => all.every(([k], j) => i === j || k !== key)); // 名前が1つだけのもの(「value」のように同じ名前がいくつもある工賃などは、数字のまま比べる)
const fold = (t) => TOKENS.reduce((out, [key, value]) => out.replace(new RegExp(`(?<![\\d,])${value}(?![\\d,])`, "g"), `{{${key}}}`), t);
const open = (t) => t.replace(/\{\{(\w+)\}\}/g, (m, key) => TOKENS.find(([k]) => k === key)?.[1] ?? m);
const numbersOf = (t) => [...new Set(t.match(/[0-9][0-9,.]*[0-9](?:万|億)?|[0-9](?:万|億)/g) ?? [])].filter((n) => !/^[0-9]{1,2}$/.test(n));
const kouginOf = {};
for (const url of URLS) {
  await page.goto(BASE + url, { waitUntil: "networkidle" });
  kouginOf[url] = await page.$$eval('a[href^="/dougu/kougin"]', (as) => as.map((a) => `${a.getAttribute("href")} ${a.textContent.replace(/\s+/g, "")}`));
}
if (kaku) {
  const next = Object.fromEntries(URLS.map((url) => [url, { bun: splitSentences(bodyText[url]).map(fold), suuji: numbersOf(bodyText[url]).map(fold), kougin: kouginOf[url] }]));
  writeFileSync(KIJUN, `${JSON.stringify(next, null, 1)}\n`);
  console.log(`くらべる元を書いた: 文 ${Object.values(next).reduce((n, p) => n + p.bun.length, 0)}`);
}
const kijun = JSON.parse(readFileSync(KIJUN, "utf8"));
const three = URLS.map((url) => {
  const got = norm(bodyText[url]), want = kijun[url].bun.map(open), missing = want.filter((s) => !got.includes(s));
  return `${url}: 元の文 ${want.length}、ページに無い ${missing.length}${missing.length ? "\n    - " + missing.slice(0, 6).join("\n    - ") : ""}`;
});
ok(3, URLS.every((url) => kijun[url].bun.length >= 20) && three.every((t) => t.includes("ページに無い 0")), three.join("\n  "));

/* 4. 数字: 元の数字が消えていないこと、元に無い数字が増えていないこと(ページごと) */
const four = URLS.map((url) => {
  const want = kijun[url].suuji.map(open), got = numbersOf(bodyText[url]), gone = want.filter((n) => !got.includes(n)), extra = got.filter((n) => !want.includes(n));
  return `${url}: 数字 ${want.length}、消えた ${gone.length}${gone.length ? ` (${gone.join(" ")})` : ""}、増えた ${extra.length}${extra.length ? ` (${extra.join(" ")})` : ""}`;
});
ok(4, four.every((t) => t.includes("消えた 0") && t.includes("増えた 0")), four.join("\n  "));

/* 5. 金額トークン */
const tokenHits = Object.entries(bodyText).filter(([, t]) => t.includes("{{") || t.includes("[金額]"));
ok(5, tokenHits.length === 0, `{{ または [金額] が残るページ ${tokenHits.length}`);

/* 6. 描画後の ld+json */
const six = [];
for (const url of URLS) {
  await page.goto(BASE + url, { waitUntil: "networkidle" });
  const bad = await page.$$eval('script[type="application/ld+json"]', (nodes) =>
    nodes.filter((n) => n.childNodes.length !== 1 || n.childElementCount > 0).length);
  const parsed = await page.$$eval('script[type="application/ld+json"]', (nodes) =>
    nodes.map((n) => { try { JSON.parse(n.textContent); return "ok"; } catch (e) { return String(e); } }));
  six.push(`${url}: script ${parsed.length}、要素混入 ${bad}、JSON parse 失敗 ${parsed.filter((p) => p !== "ok").length}`);
}
ok(6, six.every((t) => t.includes("要素混入 0") && t.includes("失敗 0")), six.join("\n  "));

/* 7. リンク切れ 0・/dougu/kougin へのリンクは、くらべる元と同じものだけ */
const hrefs = new Set();
for (const url of URLS) {
  await page.goto(BASE + url, { waitUntil: "networkidle" });
  for (const h of await page.$$eval("a[href]", (as) => as.map((a) => a.getAttribute("href")))) {
    if (h.startsWith("/")) hrefs.add(h.split("#")[0] || url);
  }
}
const broken = [];
for (const h of hrefs) { const r = await fetch(BASE + h); if (r.status !== 200) broken.push(`${h} ${r.status}`); }
const kouginChigau = URLS.filter((url) => JSON.stringify(kouginOf[url]) !== JSON.stringify(kijun[url].kougin));
ok(7, broken.length === 0 && kouginChigau.length === 0, `リンク先 ${hrefs.size} 件、200以外 ${broken.length}${broken.length ? " (" + broken.join(", ") + ")" : ""}、/dougu/kougin へのリンク ${Object.values(kouginOf).flat().length}(元とちがうページ ${kouginChigau.length}${kouginChigau.length ? ": " + kouginChigau.join(" ") : ""})`);

/* 8. 幹10 の各ページが索引以外から2本以上 */
const ALL = sitemap.match(/<loc>https:\/\/shougainenkin-note\.net([^<]*)<\/loc>/g).map((m) => m.replace(/<\/?loc>/g, "").replace("https://shougainenkin-note.net", "") || "/");
const inbound = Object.fromEntries(URLS.slice(0, 6).map((u) => [u, []]));
for (const from of ALL) {
  await page.goto(BASE + from, { waitUntil: "domcontentloaded" });
  const links = await page.$$eval("a[href]", (as) => as.map((a) => a.getAttribute("href").split("#")[0]));
  for (const target of Object.keys(inbound)) {
    if (from === target || from === "/jukyuugo") continue;
    if (links.includes(target)) inbound[target].push(from);
  }
}
const eight = Object.entries(inbound).map(([t, list]) => `${t}: ${list.length}本 (${list.join(" ")})`);
ok(8, Object.values(inbound).every((l) => l.length >= 2), eight.join("\n  "));

/* 9. 390px で横スクロールなし */
await page.setViewportSize({ width: 390, height: 800 });
const nine = [];
for (const url of ["/jukyuugo", "/jukyuugo/hataraku", "/jukyuugo/sagyousho"]) {
  await page.goto(BASE + url, { waitUntil: "networkidle" });
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  nine.push(`${url}: はみ出し ${over}px`);
}
ok(9, nine.every((t) => t.endsWith("0px")), nine.join("\n  "));

await browser.close();
for (const r of results) console.log(`${r.pass ? "○" : "×"} ${r.n}: ${r.detail}`);
console.log(results.every((r) => r.pass) ? "\nすべて○" : `\n× ${results.filter((r) => !r.pass).map((r) => r.n).join(", ")}`);
process.exitCode = results.every((r) => r.pass) ? 0 : 1;
