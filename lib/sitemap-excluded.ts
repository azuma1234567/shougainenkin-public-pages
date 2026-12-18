/* sitemap.xml に**意図的に**入れないページ。
   入れ忘れと区別するための明示リスト。公開前チェック C-1 はここにあるパスを
   「未収録」ではなく「意図的な除外」として数え、ここに無いのに未収録なら×にする。
   あわせて、ここにあるページが本当に noindex になっているかも検査する
   (sitemap から外しているのに noindex でない、というちぐはぐな状態を防ぐ)。

   ページを公開するときは、page.tsx の noindex を外し、app/sitemap.ts へ足し、ここから消す。 */
export type SitemapExclusion = {
  path: string;
  reason: string;
  /* いつ解消するか。決まっていなければ書かない。 */
  until?: string;
};

export const SITEMAP_EXCLUDED: SitemapExclusion[] = [
  {
    path: "/soudan",
    reason: "相談・受診の入口。2026-12-18 サイト刷新の段階1 では「今すぐ話せる場所」の一覧だけの仮ページなので noindex。段階2 で中身を入れたら、app/soudan/page.tsx の noindex を外し、app/sitemap.ts へ足し、ここから消す",
    until: "サイト刷新の段階2",
  },
  {
    path: "/tokushoho",
    reason: "有料掲載を受け付けるまで未確定の項目が残るため noindex。app/tokushoho/page.tsx の DRAFT を false にするとき、ここと app/sitemap.ts から外す",
    until: "有料掲載の受付を始めるとき",
  },
  {
    path: "/dev/design",
    reason: "デザインシステムの部品の見本(docs/design-system.md)。運営者が見た目を確かめる用で、読者向けの内容ではないので noindex",
  },
  {
    path: "/kizuki/support",
    reason: "アプリ「こころのストレスチェック・メンタル日記」のサポート。アプリから開くページで、X-Robots-Tag で noindex(lib/kizuki/page.ts)。紹介ページ /kizuki からリンクしている",
  },
  {
    path: "/kizuki/privacy",
    reason: "アプリ「こころのストレスチェック・メンタル日記」のプライバシーポリシー。アプリから開くページで、X-Robots-Tag で noindex(lib/kizuki/page.ts)。紹介ページ /kizuki からリンクしている",
  },
  {
    path: "/kizuki/terms",
    reason: "アプリ「こころのストレスチェック・メンタル日記」の利用規約。アプリから開くページで、X-Robots-Tag で noindex(lib/kizuki/page.ts)。紹介ページ /kizuki からリンクしている",
  },
];

export const SITEMAP_EXCLUDED_PATHS = SITEMAP_EXCLUDED.map((e) => e.path);
