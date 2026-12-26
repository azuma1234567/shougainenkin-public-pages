import { existsSync } from "node:fs";
import { COLUMN_HUB_ASSIGNMENTS, HUBS, PUBLISHED_CONTENT_HUBS } from "../lib/hubs.ts";

const origin = process.argv[2] ?? "http://localhost:3000";
const assignedSlugs = Object.keys(COLUMN_HUB_ASSIGNMENTS).sort();
const articleSlugs = assignedSlugs;
const missingPages = articleSlugs.filter((slug) => !existsSync(`app/columns/${slug}/page.tsx`));
const published = HUBS.filter((hub) => hub.published);
const reachable = new Set(published.flatMap((hub) => hub.relatedSlugs));
const isolated = articleSlugs.filter((slug) => !reachable.has(slug));

/* 2026-09-13: 「働く」「作業所」8本を足したハブを更新(/nayami/koushin 4→6、/joukyou/hatarakinagara 3→5、
   /erabu/jibun-ka-irai →5)。/erabu/jibun-ka-irai は作業前から実数4で、表の3と食い違っていた。
   /nayami/fushikyu は 93d8265(2026-09-08、fushikyu-85ken を追加)から実数5で、表の4を 5 に直した。 */
/* 2026-12-26: 初診日のコラム2本を /nayami/shoshinbi-karute にまとめたので、7→5。 */
const expectedCounts = new Map(Object.entries({
  "/nayami/shoshinbi-karute": 5, "/nayami/shindansho-komatta": 8, "/nayami/fushikyu": 5,
  "/nayami/koushin": 6, "/nayami/shikyuu-teishi": 2, "/nayami/sokyuu": 3,
  "/joukyou/hatarakinagara": 5, "/joukyou/hatachi-mae": 2, "/joukyou/hitorigurashi": 2,
  "/joukyou/shoubyou-teatekin-kara": 2, "/byoki/utsu-soukyoku": 7, "/byoki/tekiou-fuan": 3,
  "/byoki/hattatsu": 2, "/okane/ikura": 6, "/erabu/jibun-ka-irai": 5,
}));
const countMismatches = [...expectedCounts].flatMap(([path, expected]) => {
  const actual = HUBS.find((hub) => hub.path === path)?.relatedSlugs.length ?? -1;
  return actual === expected ? [] : [{ path, expected, actual }];
});

const starPaths = PUBLISHED_CONTENT_HUBS.map((hub) => hub.path);
const routeResults = await Promise.all(starPaths.map(async (path) => ({ path, status: (await fetch(`${origin}${path}`)).status })));
const routeFailures = routeResults.filter((item) => item.status !== 200);

const sitemap = await (await fetch(`${origin}/sitemap.xml`)).text();
const sitemapPaths = [...sitemap.matchAll(/<loc>https?:\/\/[^/]+([^<]*)<\/loc>/g)].map((match) => match[1] || "/");
const pages = [...new Set([...sitemapPaths, ...starPaths])];
const hrefs = [];
const pageFailures = [];
for (const path of pages) {
  const response = await fetch(`${origin}${path}`);
  if (response.status !== 200) pageFailures.push({ path, status: response.status });
  const html = await response.text();
  const main = (html.match(/<main[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? html)
    .replace(/<nav[^>]*class="(?:breadcrumb|p-breadcrumb)"[\s\S]*?<\/nav>/g, "");
  for (const match of main.matchAll(/href="([^"#]+(?:#[^"]*)?)"/g)) {
    const href = match[1];
    if (href.startsWith("/") && !href.startsWith("//")) hrefs.push({ from: path, href });
  }
}
const normalizedTargets = [...new Set(hrefs.map(({ href }) => href.split("#")[0].split("?")[0] || "/"))];
const broken = [];
for (const path of normalizedTargets) {
  const status = (await fetch(`${origin}${path}`)).status;
  if (status >= 400) broken.push({ path, status });
}
const reservedPaths = new Set(HUBS.filter((hub) => !hub.published).map((hub) => hub.path));
const reservedLinks = hrefs.filter(({ href }) => reservedPaths.has(href.split("#")[0].split("?")[0]));
const incoming = new Map();
for (const { from, href } of hrefs) {
  const path = href.split("#")[0].split("?")[0];
  if (path.startsWith("/_next/") || /^\/(?:icon\d?\.png|apple-icon\.png|favicon\.ico)$/.test(path)) continue;
  const sources = incoming.get(path) ?? new Set();
  sources.add(from);
  incoming.set(path, sources);
}
// 一覧へ戻る導線を持つ個票が48本ある /gokai は、ハブの過剰な相互リンクとは
// 性質が異なるため集中上限の対象外にする。
// /jitsurei も同じ理由(裁決を引用した記事・誤解カードが文末で一覧へ戻す)で対象外。
// prelaunch-check.mjs の B-2 の LINK_HUBS と同じ扱いにそろえる(2026-09-04)。
const LINK_HUBS = {
  "/gokai": "誤解カード48本が文末で戻す導線",
  "/jitsurei": "裁決事例集。裁決を引用した記事・誤解カードが文末で戻す導線",
  "/shinsei": "申請クラスタの柱ページ。記事末尾の「このテーマの全体像」から戻る導線で、記事が増えるほど増える(2026-09-13 ユーザー承認)",
  "/check": "セルフチェックの入口。障害年金の記事の足元に置く「いまの状態を、数字で確かめる」の枠から集まる(2026-12-18 サイト刷新・運営者の指示)",
};
const overFifty = [...incoming].map(([path, sources]) => [path, sources.size]).filter(([path, count]) => !Object.hasOwn(LINK_HUBS, path) && count > 50).sort((a, b) => b[1] - a[1]);
const linkHubs = Object.entries(LINK_HUBS).map(([path, reason]) => [path, incoming.get(path)?.size ?? 0, reason]);

const result = {
  articles: articleSlugs.length, assignments: assignedSlugs.length, missingPages, isolated,
  publishedHubRoutes: starPaths.length, routeFailures, countMismatches,
  checkedPages: pages.length, pageFailures, checkedInternalTargets: normalizedTargets.length, broken,
  reservedLinks: reservedLinks.length, overFifty, linkHubs,
};
console.log(JSON.stringify(result, null, 2));
if (missingPages.length || isolated.length || routeFailures.length || countMismatches.length || pageFailures.length || broken.length || reservedLinks.length || overFifty.length) process.exitCode = 1;
