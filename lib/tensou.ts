/* 別のページにまとめて、転送しているコラム(スラッグ → 行き先)。
   原稿(docs/columns-rewrite-2026-09-03/articles/ と content/columns/)は残してあるが、ページ・一覧・サイトマップ・関連記事には出さない。
   転送そのものは next.config.ts の redirects()。ここは、検査(verify-columns・prelaunch-check・import-columns)が見る表。 */
export const TENSOU_COLUMNS: Record<string, string> = {
  "shoshinbi-wakaranai": "/nayami/shoshinbi-karute",
  "shoshinbi-karute-nashi": "/nayami/shoshinbi-karute",
};
/* 別のページにまとめて、転送しているコラム以外のページ(住所 → 行き先)。prelaunch-check の C-5 が、1回の301で行き先へ移ることを見る。 */
export const TENSOU_PAGES: Record<string, string> = {
  "/tsuin/mayou": "/tsuin",
};
