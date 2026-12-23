// sitemap の lastModified が、ページの中身より古くなっていないか(公開前チェック C-6、監査 §4-1)。
// サーバーは要らない。git の履歴と、lib/sitemap-static-dates.ts・data/hubs/*.json だけを見る。
// 使う所: scripts/prelaunch-check.mjs(C-6)と scripts/check-sitemap-dates.mjs(GitHub Actions)。
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";

/* そのファイルの中身が最後に変わった日。
   「dateModified の行だけを直したコミット」は中身の更新ではないので飛ばす
   (日付欄を足しただけで lastmod を今日にすると、sitemap が嘘をつくことになる)。
   metaTitle の行も同じ扱い。<title> だけを変え、画面の本文・h1 は変わらない(SEO 2026-09-15 §1)。
   metaDescription の行も同じ。meta description・og:description・Article.description だけで、本文・h1 には出ない
   (SEO・AIO 2026-09-23 §2)。 */
const lastContentCommit = (file) => {
  let shas = [];
  try { shas = execFileSync("git", ["log", "--format=%H %cs", "--", file], { encoding: "utf8" }).trim().split("\n").filter(Boolean); }
  catch { return ""; }
  for (const row of shas) {
    const [sha, date] = row.split(" ");
    let patch = "";
    try { patch = execFileSync("git", ["show", "--format=", "-U0", sha, "--", file], { encoding: "utf8" }); }
    catch { return date; }
    const changed = patch.split("\n")
      .filter((l) => (l.startsWith("+") || l.startsWith("-")) && !l.startsWith("+++") && !l.startsWith("---"));
    if (changed.some((l) => !/"(?:dateModified|metaTitle|metaDescription)"\s*:/.test(l))) return date;
  }
  return "";
};

export async function checkSitemapDates() {
  /* lib/hub-content.ts は `@/data` の別名を使うのでここからは読めない(別名ローダー無しで動かす)。
     ハブの日付は data/hubs/*.json から直接読む。 */
  const { SITEMAP_STATIC_DATES, sitemapStaticSource } = await import("../../lib/sitemap-static-dates.ts");
  const hubFiles = readdirSync("data/hubs").filter((f) => f.endsWith(".json"));
  const hubDates = hubFiles.map((f) => {
    const file = `data/hubs/${f}`;
    return { file, date: JSON.parse(readFileSync(file, "utf8")).dateModified };
  });
  const stale = [];
  for (const [path, date] of Object.entries(SITEMAP_STATIC_DATES)) {
    const file = sitemapStaticSource(path);
    const git = lastContentCommit(file);
    if (git && date < git) stale.push(`${path}: 表 ${date} < ${file} の中身が変わった日 ${git}`);
  }
  for (const { file, date } of hubDates) {
    if (!date) { stale.push(`${file}: dateModified が無い`); continue; }
    const git = lastContentCommit(file);
    if (git && date < git) stale.push(`${file}: JSON ${date} < 中身が変わった日 ${git}`);
  }
  const staticCount = Object.keys(SITEMAP_STATIC_DATES).length;
  const missing = staticCount === 0 ? ["表が空"] : [];
  return { stale, missing, staticCount, hubCount: hubDates.length };
}
