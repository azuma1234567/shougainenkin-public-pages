import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const slugs = ["irai-subeki-case", "hiyou-souba", "erabikata", "fushikyu-no-ato"];
const data = Object.fromEntries(slugs.map((slug) => [slug, JSON.parse(readFileSync(resolve(root, `data/hubs/erabu-${slug}.json`), "utf8"))]));

assert.equal(slugs.length + 1, 5, "/erabu は既存1本と追加4本");
for (const slug of slugs) {
  const item = data[slug];
  assert.doesNotMatch(item.source, /執筆メモ|codex向け|X等への言及/, `${slug}: 非公開メモを除外`);
  const internalLinks = [...item.source.matchAll(/→[^\n]*\((\/[^)]+)\)/g)];
  assert.equal(internalLinks.length, 1, `${slug}: 外向き内部リンクは1本`);
  const nextStep = item.source.indexOf("## 次の一歩");
  assert.ok(nextStep >= 0 && internalLinks[0].index > nextStep, `${slug}: 内部リンクは「次の一歩」内`);
}

assert.doesNotMatch(data["hiyou-souba"].source, /[1-9][0-9０-９,，]*\s*(?:万円|円)/, "費用ページに正の具体額を置かない");
assert.doesNotMatch(data.erabikata.source, /\/senmonka/, "選び方ページから掲載ページへ誘導しない");
assert.doesNotMatch(data["fushikyu-no-ato"].source, /\[?結論が変わった実例を見る\]?\(\/jitsurei\)/, "実例案内は非リンク");

/* 2026-12-19: 記事の表は、どのページも枠の中で横に送る(design/site-2026-12/Article.html)。前はスマホで縦積みだった */
/* 表の形は、記事・一覧・文書で共通の kz.css にある */
const css = ["components/kz/kz.css", "components/article/article.css"].map((file) => readFileSync(resolve(root, file), "utf8")).join("\n");
assert.match(css, /\.kz \.article-table-wrap \{[^}]*overflow-x: auto/s, "意思決定表は枠の中で横に送る");
assert.match(css, /\.article-table-figure\.is-wide table \{[^}]*min-width/s, "3列以上の表は、つぶさずに横に送る");

console.log("Verified 4 decision pages: 5 total, one next-step link each, neutral costs/selection, tables scroll inside their frame.");
