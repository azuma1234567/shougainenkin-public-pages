/* sitemap の lastModified に使う、静的ページの最終更新日(監査 §4-1)。
   初期値は各ページの最終コミット日(`git log -1 --format=%cs -- app/<path>/page.tsx`)。
   **ページの中身を変えたら、この表の日付も同じ PR で更新すること。**
   忘れると公開前チェック C-6 が「表の日付 < page.tsx の最終コミット日」で警告する。

   ハブ(/byoki/utsu-soukyoku など)はここに置かない。data/hubs/*.json の dateModified を使う。 */
export const SITEMAP_STATIC_DATES: Record<string, string> = {
  "/": "2026-12-20",
  "/shougainenkin": "2026-12-20",
  "/soudan": "2026-12-20",
  "/hajimete": "2026-12-19",
  "/shinsei": "2026-12-19",
  "/jitsurei": "2026-12-19",
  "/columns": "2026-12-20",
  "/about": "2026-12-20",
  "/support": "2026-12-19",
  "/privacy": "2026-12-19",
  "/terms": "2026-12-19",
  "/ads": "2026-12-19",
  "/ads/sharoushi": "2026-12-19",
  "/app": "2026-12-19",
  "/app/privacy": "2026-12-19",
  "/app/terms": "2026-12-19",
  "/kizuki": "2026-12-18",
  "/check": "2026-12-20",
  "/check/stress": "2026-12-20",
  "/check/utsu": "2026-12-20",
  "/check/fuan": "2026-12-20",
  "/quality": "2026-12-19",
  "/yougo": "2026-12-19",
  "/gokai": "2026-12-19",
  "/suuji": "2026-12-19",
  "/byoki": "2026-12-20",
  "/nayami": "2026-12-20",
  "/joukyou": "2026-12-20",
  "/okane": "2026-12-20",
  "/erabu": "2026-12-20",
  "/jukyuugo": "2026-12-19",
  "/dougu/mitate": "2026-12-19",
  "/dougu/kingaku": "2026-12-19",
  "/dougu/shorui": "2026-12-19",
  "/dougu/madoguchi": "2026-12-19",
  "/dougu/moushitatesho": "2026-12-19",
  "/dougu/kougin": "2026-12-19",
  "/dougu/koushin": "2026-12-19",
  /* 森田療法のハブ。sitemap では lib/morita.ts の dateModified と下の ARTICLE_LAYOUT_DATE を使うが、dateFor の表引きが落ちないように置く */
  "/morita": "2026-12-20",
};

/* 記事のページ(コラム・病気別などのハブ・よくある誤解・森田療法)の型を作り直した日(components/article)。
   中身の順番と見た目を変えたので、sitemap の lastModified はこの日より古くしない。
   画面の「最終確認日」と構造化データの dateModified は、中身を確かめた日なので、ここでは変えない。
   森田療法の 11 本は、2026-12-18 に文も直している(その日も、この日付に含まれる)。 */
export const ARTICLE_LAYOUT_DATE = "2026-12-19";
/* 2026-12-20 に、運営者についての文だけを直した記事(コラム1本と、森田療法の全部)。 */
const WORDING_DATE = "2026-12-20";
const wordingFixed = (path: string) => path === "/columns/shinsa-shikumi-nintei-i" || path === "/morita" || path.startsWith("/morita/");
export const articleSitemapDate = (dateModified: string, path = ""): string =>
  [dateModified, ARTICLE_LAYOUT_DATE, wordingFixed(path) ? WORDING_DATE : ""].sort().at(-1)!;

/* この表が対応する page.tsx の場所。公開前チェックが git の日付と突き合わせるのに使う。
   3つのチェック(/check/stress など)は、1つの app/check/[kind]/page.tsx が出している。 */
export const sitemapStaticSource = (path: string): string =>
  path === "/" ? "app/page.tsx" : path.startsWith("/check/") ? "app/check/[kind]/page.tsx" : `app${path}/page.tsx`;
