// サイトの2書体を、サイトに出る文字だけの woff2 に作り直す(docs/perf-fonts-2026-09-15-instructions.md §1 の方法)。
//
//   npm run build:fonts
//
// 2026-12-18 サイト刷新(design/site-2026-12/README.md): 見出し(h1〜h3・頭のサイト名)は Noto Serif JP 700、本文は Noto Sans JP。
// 元フォント: Google Fonts の GitHub(OFL)の可変フォントを scripts/fonts-src/ に置く(.gitignore 済み。無ければこのスクリプトが取りに行く)。
// 出力:
//   public/fonts/noto-serif-jp-700.woff2 … 見出しの文字だけ。可変フォントから 700 を切り出す
//   public/fonts/noto-sans-jp.woff2      … 本文の文字(ソースの文字列に出る字すべて)。400〜700 の可変のまま1本(400・500・700 を使う)
//   public/fonts/charset-serif.txt / charset-sans.txt … 入れた文字の一覧。scripts/verify-fonts.mjs がこれと実際の表示をくらべる
// 文字が増えたら再実行する。入っていない字はシステムフォントに落ちる。
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

const root = process.cwd();
const srcDir = resolve(root, "scripts/fonts-src");
const outDir = resolve(root, "public/fonts");
mkdirSync(srcDir, { recursive: true });
mkdirSync(outDir, { recursive: true });

/* [元の可変フォント, 出力, 文字の集合, 太さ(fonttools varLib.instancer の指定)] */
const FONTS = [
  ["notoserifjp/NotoSerifJP[wght].ttf", "noto-serif-jp-700.woff2", "serif", "wght=700"],
  ["notosansjp/NotoSansJP[wght].ttf", "noto-sans-jp.woff2", "sans", "wght=400:700"],
];
const GOOGLE_FONTS_RAW = "https://raw.githubusercontent.com/google/fonts/main/ofl/";

/* ---------- 文字を集める ---------- */
/* 明朝(--font-display)は .platform でないページ(コラム記事・法務ページ)の h1/h2、
   ゴシック(--font-platform-heading)は .platform のページ(トップ・ハブ・誤解・道具・一覧)の h1〜h3 とラベルに使う。
   書体ごとに要る文字が違うので、集合も分けて作る(1本に全部入れると明朝が 150KB を大きく超える)。 */
const mincho = new Set();
const gothic = new Set();
let chars = mincho;
const add = (text) => { for (const ch of text ?? "") if (!/\s/.test(ch)) chars.add(ch); };
const both = (fn) => { chars = mincho; fn(); chars = gothic; fn(); };
const walk = (dir, test) => readdirSync(dir).flatMap((name) => {
  const p = join(dir, name);
  if (name === "node_modules" || name.startsWith(".")) return [];
  return statSync(p).isDirectory() ? walk(p, test) : test(p) ? [p] : [];
});
const unescape = (s) => s.replace(/\\n/g, " ").replace(/\\(.)/g, "$1");
/* `key: "…"` / `key="…"` の形の文字列(見出し・ラベルに使われるキーだけ) */
const KEYS = ["title", "metaTitle", "h1", "heading", "label", "shortLabel", "name", "question", "term", "misconception", "eyebrow"];
const keyed = (text) => {
  for (const key of KEYS) {
    for (const m of text.matchAll(new RegExp(`(?:^|[\\s{,(])"?${key}"?\\s*[:=]\\s*(?:"((?:[^"\\\\]|\\\\.)*)"|'((?:[^'\\\\]|\\\\.)*)'|\`([^\`]*)\`)`, "g"))) add(unescape(m[1] ?? m[2] ?? m[3]));
  }
};
/* JSX の <h1>〜<h3> の中身(タグと {式} を落とす) */
const jsxHeadings = (text) => {
  for (const m of text.matchAll(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/g)) add(m[1].replace(/<[^>]+>/g, " ").replace(/\{[^}]*\}/g, " "));
  for (const m of text.matchAll(/const TITLE\s*=\s*"((?:[^"\\]|\\.)*)"/g)) add(unescape(m[1]));
};
const sources = [];
const note = (label, before) => sources.push([label, chars.size - before]);

/* 1. コラム: title / metaTitle と、原稿の見出し行 */
let n = mincho.size; both(() => keyed(readFileSync(resolve(root, "lib/columns.ts"), "utf8"))); note("lib/columns.ts の title/metaTitle ほか(両方)", n);
n = mincho.size; chars = mincho;
for (const f of readdirSync(resolve(root, "docs/columns-rewrite-2026-09-03/articles")).filter((f) => f.endsWith(".md"))) {
  for (const line of readFileSync(resolve(root, "docs/columns-rewrite-2026-09-03/articles", f), "utf8").split("\n")) if (/^#{1,2} /.test(line)) add(line.replace(/^#+ /, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, ""));
}
note("コラム原稿の h1/h2 行(明朝)", n);
/* 2. ハブ: title / metaTitle と、本文の見出し行 */
n = gothic.size; chars = gothic;
for (const f of readdirSync(resolve(root, "data/hubs")).filter((f) => f.endsWith(".json"))) {
  const hub = JSON.parse(readFileSync(resolve(root, "data/hubs", f), "utf8"));
  add(hub.title); add(hub.metaTitle); add(hub.breadcrumb?.join(""));
  for (const line of hub.source.split("\n")) if (/^#{1,6} /.test(line)) add(line.replace(/^#+ /, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, ""));
}
note("data/hubs の title と見出し行(ゴシック)", n);
/* 3. 誤解カード・用語・道具・ハブ一覧などのデータ */
n = gothic.size; chars = gothic;
for (const f of ["data/gokai.ts", "data/gokai-bodies.ts", "data/yougo.ts", "data/dougu.ts", "lib/hubs.ts", "lib/hub-index.tsx", "lib/saiketsu.ts", "lib/jukyuugo-index.ts"]) {
  if (existsSync(resolve(root, f))) keyed(readFileSync(resolve(root, f), "utf8"));
}
note("data/gokai・yougo・dougu・lib/hubs ほかのラベル(ゴシック)", n);
/* 3b. 誤解カードの本文の小見出し(h3)と FAQ の質問(h3 で描く)、実例カードの見出し(傷病名 ── 要旨の1文目)、アプリの法務ページの節見出し */
n = gothic.size; chars = gothic;
{
  const bodies = readFileSync(resolve(root, "data/gokai-bodies.ts"), "utf8");
  for (const m of bodies.matchAll(/"type": "h3",\s*"text": "((?:[^"\\]|\\.)*)"/g)) add(unescape(m[1]));
  for (const m of bodies.matchAll(/"type": "faq",\s*"q": "((?:[^"\\]|\\.)*)"/g)) add(unescape(m[1]));
  for (const f of readdirSync(resolve(root, "data")).filter((f) => /^saiketsu-cases-.*\.json$/.test(f))) {
    const json = JSON.parse(readFileSync(resolve(root, "data", f), "utf8"));
    for (const item of Array.isArray(json) ? json : json.cases ?? []) { add(item.shobyo); add((item.youshi ?? "").split("。")[0]); }
  }
}
note("誤解カードの h3・FAQ、実例カードの見出し(ゴシック)", n);
n = mincho.size; both(() => keyed(readFileSync(resolve(root, "lib/app-legal.ts"), "utf8"))); note("lib/app-legal.ts の節見出し(両方)", n);
/* 4. app/**.tsx と components/**.tsx の TITLE・h1〜h3・見出し系のキー */
n = mincho.size;
for (const f of [...walk(resolve(root, "app"), (p) => p.endsWith(".tsx")), ...walk(resolve(root, "components"), (p) => p.endsWith(".tsx")), ...walk(resolve(root, "lib"), (p) => p.endsWith(".tsx"))]) {
  const text = readFileSync(f, "utf8");
  both(() => {
    jsxHeadings(text); keyed(text);
    for (const m of text.matchAll(/^\s*\["((?:[^"\\]|\\.)*)", "/gm)) add(unescape(m[1]));
    for (const m of text.matchAll(/className="(?:kg-n|kg-y|md-n|sr-sec|mi-qtitle)"[^>]*>([^<{]+)</g)) add(m[1]);
  });
}
note("app/components/lib の TITLE・h1〜h3・title 属性(両方)", n);
/* 5. 固定の集合: 英数字・記号(ASCII)、ひらがな、カタカナ、よく使う約物・全角英数 */
n = mincho.size;
both(() => {
for (let c = 0x20; c <= 0x7e; c++) chars.add(String.fromCharCode(c));
for (let c = 0x3041; c <= 0x309f; c++) chars.add(String.fromCharCode(c));
for (let c = 0x30a0; c <= 0x30ff; c++) chars.add(String.fromCharCode(c));
for (let c = 0xff10; c <= 0xff19; c++) chars.add(String.fromCharCode(c));
add("「」『』（）、。・…→←↑↓％〜～！？：；｜＆＋－＝＊＃＠￥°※々〆〇①②③④⑤⑥⑦⑧⑨⑩“”‘’〈〉《》【】［］－―‐−–—・￥¥×÷≒≠≧≦≥≤≪≫√∞℃");
});
note("固定の集合(英数字・かな・約物・両方)", n);
/* 頭のサイト名(2種類) */
both(() => add("こころチェック障害年金申請サポート"));
mincho.delete(" "); gothic.delete(" ");
/* 見出しは1書体(明朝)にまとめたので、2つの集合を合わせる */
const serif = new Set([...mincho, ...gothic]);
/* 記事・ハブ・森田療法の原稿の、見出し行(# 〜 ######)・太字だけの行(小見出し)・FAQ の質問の行(h3 で描く) */
{
  const before = serif.size;
  const addLine = (line) => {
    if (!/^\s*(#{1,6}\s|(\*\*)?Q[.．:：]?\s?)/.test(line) && !/^\s*\*\*.+\*\*\s*$/.test(line) && !/"(q|question|h3|h2|heading|title)"?\s*:/.test(line) && !/^\s*(q|question|h3|h2|heading|title)\s*:/.test(line)) return;
    for (const ch of line) if (!/\s/.test(ch)) serif.add(ch);
  };
  for (const dir of ["docs/columns-rewrite-2026-09-03/articles", "content"]) {
    for (const f of walk(resolve(root, dir), (p) => /\.(tsx?|json|mdx?)$/.test(p))) {
      for (const line of readFileSync(f, "utf8").replace(/\\n/g, "\n").split("\n")) addLine(line);
    }
  }
  for (const f of walk(resolve(root, "data/hubs"), (p) => p.endsWith(".json"))) {
    for (const line of (JSON.parse(readFileSync(f, "utf8")).source ?? "").split("\n")) addLine(line);
  }
  /* 森田療法の原稿は、見出しが配列の1要素目にあるので、全文の漢字を入れる(10本だけで、増えるのは少し) */
  for (const f of walk(resolve(root, "content/morita"), (p) => p.endsWith(".ts"))) for (const ch of readFileSync(f, "utf8")) if (/\p{Script=Han}/u.test(ch)) serif.add(ch);
  sources.push(["原稿の見出し行と FAQ の質問", serif.size - before]);
}

/* ---------- 本文の文字: ソースに出る字すべて(コメントは除く) ---------- */
const sans = new Set(serif);
for (const ch of "©®™±²³§¶·") sans.add(ch);
const BODY_DIRS = ["app", "components", "lib", "data", "content", "docs/columns-rewrite-2026-09-03/articles"];
const stripComments = (text) => text.replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/[^\n]*/g, "$1");
for (const dir of BODY_DIRS) {
  if (!existsSync(resolve(root, dir))) continue;
  for (const f of walk(resolve(root, dir), (p) => /\.(tsx?|mjs|json|mdx?|txt)$/.test(p))) {
    const raw = readFileSync(f, "utf8");
    const text = /\.(tsx?|mjs)$/.test(f) ? stripComments(raw) : raw;
    for (const ch of text) if (ch.codePointAt(0) >= 0x2000 && !/\s/.test(ch)) sans.add(ch);
  }
}
for (const ch of [...sans]) if (ch.codePointAt(0) > 0xffff && !/\p{Script=Han}/u.test(ch)) sans.delete(ch); /* 絵文字などは書体に無いので入れない */

const toText = (set) => [...set].sort((a, b) => a.codePointAt(0) - b.codePointAt(0)).join("");
const charsets = { serif: toText(serif), sans: toText(sans) };
writeFileSync(join(outDir, "charset-serif.txt"), charsets.serif + "\n");
writeFileSync(join(outDir, "charset-sans.txt"), charsets.sans + "\n");

/* ---------- サブセットを作る(文字を減らしてから太さを切り出すと速い) ---------- */
const bin = (name) => process.env[name.toUpperCase()] ?? (existsSync(`${process.env.HOME}/.local/bin/${name}`) ? `${process.env.HOME}/.local/bin/${name}` : name);
const pyftsubset = bin("pyftsubset");
const fonttools = bin("fonttools");
const results = [];
for (const [remote, out, set, axes] of FONTS) {
  const src = join(srcDir, remote);
  mkdirSync(resolve(src, ".."), { recursive: true });
  if (!existsSync(src)) {
    console.log(`取得: ${GOOGLE_FONTS_RAW}${remote}`);
    execFileSync("curl", ["-sfL", "-o", src, `${GOOGLE_FONTS_RAW}${remote.replace("[", "%5B").replace("]", "%5D")}`]);
  }
  const subset = join(srcDir, `${out}.subset.ttf`);
  const instanced = join(srcDir, `${out}.instanced.ttf`);
  const target = join(outDir, out);
  execFileSync(pyftsubset, [src, `--text-file=${join(outDir, `charset-${set}.txt`)}`, `--output-file=${subset}`, "--layout-features=kern,liga,calt,ccmp,locl", "--no-hinting", "--name-IDs=0,1,2,4,6,13,14"]);
  execFileSync(fonttools, ["varLib.instancer", subset, axes, "-o", instanced, "-q"]);
  /* 行の中での文字の高さ(ascent・descent)を、iPhone と Mac の標準の書体(ヒラギノ)と同じ値にそろえる。
     元のままだと、書体が届いた瞬間に文字が数 px 上下にずれる(CLS)。字の形は変わらない。2026-12-18 */
  const fea = `${src}.metrics.fea`;
  const aligned = `${src}.aligned.ttf`;
  writeFileSync(fea, "table hhea {\n  Ascender 880;\n  Descender -120;\n  LineGap 500;\n} hhea;\n");
  execFileSync(fonttools, ["feaLib", "-t", "hhea", "-o", aligned, fea, instanced]);
  execFileSync(fonttools, ["ttLib.woff2", "compress", "-o", target, aligned]);
  results.push([out, statSync(target).size]);
}

console.log(`文字数 見出し ${charsets.serif.length} / 本文 ${charsets.sans.length}(見出しの増分の内訳: ${sources.map(([l, c]) => `${l} +${c}`).join(" / ")})`);
for (const [out, size] of results) console.log(`${out}: ${(size / 1024).toFixed(1)} KB`);
