/* sitemap の lastModified に使う、静的ページの最終更新日(監査 §4-1)。
   初期値は各ページの最終コミット日(`git log -1 --format=%cs -- app/<path>/page.tsx`)。
   **ページの中身を変えたら、この表の日付も同じ PR で更新すること。**
   忘れると公開前チェック C-6 が「表の日付 < page.tsx の最終コミット日」で警告する。

   ハブ(/byoki/utsu-soukyoku など)はここに置かない。data/hubs/*.json の dateModified を使う。 */
export const SITEMAP_STATIC_DATES: Record<string, string> = {
  "/": "2026-12-10",
  "/hajimete": "2026-09-06",
  "/shinsei": "2026-09-06",
  "/jitsurei": "2026-09-08",
  "/columns": "2026-09-06",
  "/about": "2026-12-17",
  "/support": "2026-09-08",
  "/privacy": "2026-12-18",
  "/terms": "2026-09-05",
  "/ads": "2026-09-16",
  "/ads/sharoushi": "2026-09-16",
  "/app": "2026-12-17",
  "/app/privacy": "2026-09-13",
  "/app/terms": "2026-09-13",
  "/kizuki": "2026-12-18",
  "/check": "2026-12-18",
  "/check/stress": "2026-12-18",
  "/check/utsu": "2026-12-18",
  "/check/fuan": "2026-12-18",
  "/quality": "2026-09-08",
  "/yougo": "2026-12-10",
  "/gokai": "2026-12-10",
  "/suuji": "2026-12-10",
  "/byoki": "2026-12-10",
  "/nayami": "2026-12-10",
  "/joukyou": "2026-12-10",
  "/okane": "2026-12-10",
  "/erabu": "2026-12-10",
  "/jukyuugo": "2026-12-10",
  "/dougu/mitate": "2026-12-10",
  "/dougu/kingaku": "2026-09-06",
  "/dougu/shorui": "2026-12-10",
  "/dougu/madoguchi": "2026-12-10",
  "/dougu/moushitatesho": "2026-12-17",
  "/dougu/kougin": "2026-09-08",
  "/dougu/koushin": "2026-12-10",
  /* 森田療法のハブ。sitemap では lib/morita.ts の dateModified を使うが、dateFor の表引きが落ちないように置く */
  "/morita": "2026-10-06",
};

/* この表が対応する page.tsx の場所。公開前チェックが git の日付と突き合わせるのに使う。
   3つのチェック(/check/stress など)は、1つの app/check/[kind]/page.tsx が出している。 */
export const sitemapStaticSource = (path: string): string =>
  path === "/" ? "app/page.tsx" : path.startsWith("/check/") ? "app/check/[kind]/page.tsx" : `app${path}/page.tsx`;
