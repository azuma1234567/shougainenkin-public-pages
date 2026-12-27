/* サイトの2つの入口(2026-12-18 サイト刷新。design/site-2026-12/Flow.html)。
   - トップ(/): こころチェックの入口。セルフチェック、相談・受診、アプリ、運営者情報などのパンくずの先頭
   - 障害年金の入口(/shougainenkin): 障害年金のページ全部(コラム・ツール・病気別など)と /app のパンくずの先頭
   障害年金のページの頭のサイト名とパンくずは、トップではなく、障害年金の入口へつなぐ。 */
export const NENKIN_PATH = "/shougainenkin";
export const NENKIN_TOOLS_HREF = `${NENKIN_PATH}#tools`;
/* /tsuin の、メニュー・パンくず・ほかのページからの行に出す名前(2026-12-27 に「通院ガイド」から変えた) */
export const TSUIN_NAME = "初めて病院へ検討中の方へ";

export const TOP_CRUMB = { href: "/", label: "トップ" };
export const NENKIN_CRUMB = { href: NENKIN_PATH, label: "障害年金" };

/* 構造化データ(BreadcrumbList)用。lib/seo.ts の breadcrumbJsonLd に渡す形 */
export const TOP_ROOT = { name: TOP_CRUMB.label, path: TOP_CRUMB.href };
export const NENKIN_ROOT = { name: NENKIN_CRUMB.label, path: NENKIN_CRUMB.href };
