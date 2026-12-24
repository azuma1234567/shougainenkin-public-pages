/* sitemap の lastModified に使う、静的ページの最終更新日(監査 §4-1)。
   初期値は各ページの最終コミット日(`git log -1 --format=%cs -- app/<path>/page.tsx`)。
   **ページの中身を変えたら、この表の日付も同じ PR で更新すること。**
   忘れると公開前チェック C-6 が「表の日付 < page.tsx の最終コミット日」で警告する。

   ハブ(/byoki/utsu-soukyoku など)はここに置かない。data/hubs/*.json の dateModified を使う。 */
export const SITEMAP_STATIC_DATES: Record<string, string> = {
  "/": "2026-12-23",
  "/shougainenkin": "2026-12-24",
  "/soudan": "2026-12-24",
  "/hajimete": "2026-12-22",
  "/shinsei": "2026-12-22",
  "/jitsurei": "2026-12-22",
  "/columns": "2026-12-22",
  "/about": "2026-12-22",
  "/support": "2026-12-21",
  "/privacy": "2026-12-21",
  "/terms": "2026-12-21",
  "/ads": "2026-12-19",
  "/ads/sharoushi": "2026-12-19",
  "/app": "2026-12-23",
  "/app/privacy": "2026-12-22",
  "/app/terms": "2026-12-22",
  "/kizuki": "2026-12-23",
  "/check": "2026-12-24",
  "/check/stress": "2026-12-23",
  "/check/utsu": "2026-12-23",
  "/check/fuan": "2026-12-23",
  "/check/jikokouteikan": "2026-12-23",
  "/quality": "2026-12-21",
  "/yougo": "2026-12-19",
  "/gokai": "2026-12-19",
  "/suuji": "2026-12-19",
  "/byoki": "2026-12-20",
  "/nayami": "2026-12-20",
  "/joukyou": "2026-12-20",
  "/okane": "2026-12-20",
  "/erabu": "2026-12-20",
  "/jukyuugo": "2026-12-22",
  "/dougu/mitate": "2026-12-21",
  "/dougu/kingaku": "2026-12-21",
  "/dougu/shorui": "2026-12-21",
  "/dougu/madoguchi": "2026-12-21",
  "/dougu/moushitatesho": "2026-12-24",
  "/dougu/kougin": "2026-12-21",
  "/dougu/koushin": "2026-12-21",
  /* 通院ガイド(2026-12-24)。日付は画面には出さない */
  "/tsuin": "2026-12-24",
  "/tsuin/mayou": "2026-12-24",
  "/tsuin/tsuinreki": "2026-12-24",
  "/tsuin/shinsatsu-jikan": "2026-12-24",
  "/tsuin/byoumei": "2026-12-24",
  "/tsuin/itsumade": "2026-12-24",
  "/tsuin/seido": "2026-12-24",
  "/tsuin/kyushoku": "2026-12-24",
  "/tsuin/fukushoku": "2026-12-24",
  "/tsuin/shindansho": "2026-12-24",
  "/tsuin/shirareru": "2026-12-24",
  "/tsuin/awanai": "2026-12-24",
  "/dougu/shoubyou": "2026-12-24",
  /* 森田療法のハブ。sitemap では lib/morita.ts の dateModified と下の ARTICLE_LAYOUT_DATE を使うが、dateFor の表引きが落ちないように置く */
  "/morita": "2026-12-20",
};

/* 記事のページ(コラム・病気別などのハブ・よくある誤解・森田療法)の型を作り直した日(components/article)。
   中身の順番と見た目を変えたので、sitemap の lastModified はこの日より古くしない。
   画面の「最終確認日」と構造化データの dateModified は、中身を確かめた日なので、ここでは変えない。
   森田療法の 11 本は、2026-12-18 に文も直している(その日も、この日付に含まれる)。 */
export const ARTICLE_LAYOUT_DATE = "2026-12-19";
/* 2026-12-20 に、運営者についての文だけを直した記事(森田療法の全部)。 */
const WORDING_DATE = "2026-12-20";
/* 前の版のアプリの案内を外した・直したコラム(アプリ 1.0.8 に合わせて、2026-12-21 に公開)。
   幹の2ページは data/hubs/*.json の dateModified。 */
const APP_TEXT_DATE = "2026-12-21";
const APP_TEXT_COLUMNS = new Set([
  "fushikyuu-shinsa-seikyu", "gaku-kaitei-seikyuu", "hatachi-mae", "hatarakinagara", "hattatsu-shougai",
  "hikazei-shuunyuu", "hitorigurashi-furi", "hitsuyou-shorui-seishin", "jibun-de-shinsei", "jukyuugo-tetsuduki",
  "jushinjokyo-shomeisho", "kazoku-enjo-kakikata", "koushin-kakuninhodo", "moushitatesho-a4-insatsu",
  "moushitatesho-kakikata", "moushitatesho-kikan-kugiri", "moushitatesho-mijushin-kikan", "nenkin-jimusho-soudan",
  "nichijo-seikatsu-7koumoku", "ninteibi-jigojusho", "nofu-yoken", "shakaiteki-chiyu", "shikyuu-teishi-fukkatsu",
  "shindansho-irai-timing", "shindansho-ishi-ni-tsutaeru", "shindansho-jittai-chigau", "shindansho-kaitekurenai",
  "shindansho-kakunin", "shindansho-tanomikata", "shinsa-shikumi-nintei-i", "shinsatsu-mae-memo", "shinsei-kikan",
  "shinsei-shindoi", "shoshinbi-haiin", "shoshinbi-karute-nashi", "shoshinbi-wakaranai", "shoubyou-teatekin",
  "shougaisha-koyou-nenkin", "sokyuu-seikyuu", "taishou-shoubyou-kyoukai", "techou-to-nenkin", "teishutsusaki-yuusou",
  "tekio-shogai-shogai-nenkin", "tokyu-hantei-guideline",
].map((slug) => `/columns/${slug}`));
const wordingDate = (path: string) => APP_TEXT_COLUMNS.has(path) ? APP_TEXT_DATE : path === "/morita" || path.startsWith("/morita/") ? WORDING_DATE : "";
export const articleSitemapDate = (dateModified: string, path = ""): string =>
  [dateModified, ARTICLE_LAYOUT_DATE, wordingDate(path)].sort().at(-1)!;

/* この表が対応する page.tsx の場所。公開前チェックが git の日付と突き合わせるのに使う。
   3つのチェック(/check/stress など)は、1つの app/check/[kind]/page.tsx が出している。 */
export const sitemapStaticSource = (path: string): string =>
  path === "/" ? "app/page.tsx" : path.startsWith("/check/") ? "app/check/[kind]/page.tsx" : `app${path}/page.tsx`;
