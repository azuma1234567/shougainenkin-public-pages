// フォントの検査(docs/perf-fonts-2026-09-15-instructions.md §1-4。2026-12-18 に見出しだけの Noto Serif JP へ入れ替え。本文は端末の書体)。
//
//   node scripts/verify-fonts.mjs http://localhost:3200
//
// 1. public/fonts/ の woff2 1本と charset-serif.txt があり、app/layout.tsx が next/font/local で参照する woff2 が存在する
// 2. sitemap の全ページで、見出し(Noto Serif JP)の自前サブセットで描かれる要素の文字が、
//    すべて charset-serif.txt に含まれる。含まれない文字はシステムフォントに落ちるので、
//    新しい記事を足したときにここで気づく(直すのは npm run build:fonts)
// 3. 各ページで読み込まれるフォントファイルは、見出しの1本だけ(本文は端末の書体。重くしないため)
import { existsSync, readFileSync, statSync } from "node:fs";
import { chromium } from "playwright";
import { seki } from "./lib/seki.mjs";

const origin = (process.argv[2] ?? process.env.VERIFY_ORIGIN ?? "http://localhost:3200").replace(/\/$/, "");
const failures = [];

const WOFF2 = ["noto-serif-jp-700.woff2"];
for (const f of [...WOFF2, "charset-serif.txt"]) if (!existsSync(`public/fonts/${f}`)) failures.push(`public/fonts/${f} が無い(npm run build:fonts)`);
/* コメント(next/font/google をやめた経緯を書いてある)は検査から外す */
const layout = readFileSync("app/layout.tsx", "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
for (const m of layout.matchAll(/path:\s*"\.\.\/public\/fonts\/([^"]+)"/g)) if (!existsSync(`public/fonts/${m[1]}`)) failures.push(`layout.tsx が参照する public/fonts/${m[1]} が無い`);
if (!/next\/font\/local/.test(layout)) failures.push("app/layout.tsx が next/font/local を使っていない");
if (/next\/font\/google/.test(layout)) failures.push("app/layout.tsx に next/font/google が残っている");

/* 見出しの書体に入っている文字(scripts/build-font-subset.mjs が書く) */
const readSet = (name) => new Set(existsSync(`public/fonts/${name}`) ? [...readFileSync(`public/fonts/${name}`, "utf8").replace(/\n/g, "")] : []);
const charset = { serif: readSet("charset-serif.txt") };
const sizes = WOFF2.filter((f) => existsSync(`public/fonts/${f}`)).map((f) => [f, statSync(`public/fonts/${f}`).size]);

const sitemap = await (await fetch(`${origin}/sitemap.xml`)).text();
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(/^https?:\/\/[^/]+/, "") || "/");

await seki(1); /* 1枚ずつ開く */
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const missingByPage = [];
let maxFonts = 0, maxFontsPage = "", headingChars = 0, styledPages = 0;
for (const url of urls) {
  await page.goto(origin + url, { waitUntil: "load" });
  const r = await page.evaluate(async () => {
    await document.fonts.ready;
    /* 自前サブセットで描かれる要素 = 算出 font-family の先頭が next/font の生成名(__notoSerifJP_…) */
    const family = (el) => {
      const ff = getComputedStyle(el).fontFamily;
      if (/^\s*['"]?(__notoSerifJP|noto ?serif ?jp)/i.test(ff)) return "serif";
      return null;
    };
    const chars = { serif: new Set() };
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const el = node.parentElement;
      if (!el || ["SCRIPT", "STYLE", "NOSCRIPT", "TEXTAREA", "INPUT"].includes(el.tagName)) continue;
      const k = family(el);
      if (!k) continue;
      for (const ch of node.textContent) if (!/\s/.test(ch)) chars[k].add(ch);
    }
    const fonts = performance.getEntriesByType("resource").filter((e) => /\.woff2?(\?|$)/.test(e.name)).map((e) => e.name.split("/").pop());
    return { chars: { serif: [...chars.serif] }, fonts };
  });
  const count = r.chars.serif.length;
  if (count) styledPages += 1;
  headingChars += count;
  for (const k of ["serif"]) {
    const missing = r.chars[k].filter((c) => !charset[k].has(c));
    if (missing.length) missingByPage.push(`${url} (${k}): ${missing.join("")}`);
  }
  if (r.fonts.length > maxFonts) { maxFonts = r.fonts.length; maxFontsPage = `${url} (${r.fonts.join(", ")})`; }
  if (r.fonts.length > 1) failures.push(`${url}: フォントの読み込みが ${r.fonts.length} 本`);
}
await browser.close();
if (missingByPage.length) failures.push(`書体の charset に無い文字 ${missingByPage.length} 件:\n  ${missingByPage.join("\n  ")}`);

console.log(`フォント: ${sizes.map(([f, s]) => `${f} ${(s / 1024).toFixed(0)}KB`).join(" / ")}、charset 見出し ${charset.serif.size} 字`);
console.log(`${urls.length} ページ中 ${styledPages} ページに見出しフォントの要素、文字の延べ ${headingChars}。読み込みが最多のページ: ${maxFonts} 本 ${maxFontsPage}`);
if (failures.length) { console.error(`×\n${failures.join("\n")}`); process.exit(1); }
console.log("○ verify:fonts: 見出しの文字はすべて charset にあり、フォントの読み込みは全ページ見出しの1本だけ");
