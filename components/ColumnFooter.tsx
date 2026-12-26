import Link from "next/link";
import { NextRead, NextRows } from "@/components/article/ArticleParts";
import ColumnThemeBlock from "@/components/ColumnThemeBlock";
import { getColumn, parentPillar, relatedColumns, type Column } from "@/lib/columns";
import { siblingSlugs } from "@/lib/hubs";
import { SHORUI_URLS } from "@/data/shorui";

export type Reference = { label: string; href: string };

// 全記事共通で案内できる、実在確認済みの日本年金機構ページ。
export const NENKIN_REFERENCES = {
  seido: {
    label: "日本年金機構「障害年金の制度」",
    href: "https://www.nenkin.go.jp/service/jukyu/seido/shougainenkin/index.html",
  },
  jukyuYoken: {
    label: "日本年金機構「障害基礎年金の受給要件・請求時期・年金額」",
    href: "https://www.nenkin.go.jp/service/jukyu/seido/shougainenkin/jukyu-yoken/20150514.html",
  },
  moushitatesho: {
    label: "日本年金機構「病歴・就労状況等申立書を提出するとき」",
    href: "https://www.nenkin.go.jp/shinsei/jukyu/shougai/shindansho/20140516.html",
  },
  diagnosis: {
    label: "日本年金機構「障害年金の診断書を作成する医師の方へ」",
    href: "https://www.nenkin.go.jp/shinsei/jukyu/shougai/shindansho/sakusei.html",
  },
  firstVisit: {
    label: "日本年金機構「初診日」",
    href: "https://www.nenkin.go.jp/service/yougo/sagyo/syosinbi.html",
  },
  thirdParty: {
    label: "日本年金機構「障害年金を請求される皆様へ」",
    href: "https://www.nenkin.go.jp/service/pamphlet/kyufu.files/0326.pdf",
  },
  beforeTwenty: {
    label: "日本年金機構「20歳前の傷病による障害基礎年金にかかる支給制限等」",
    href: "https://www.nenkin.go.jp/service/jukyu/seido/shougainenkin/jukyu-yoken/20200805.html",
  },
  firstVisitProof: {
    label: "日本年金機構「20歳前障害基礎年金」",
    href: "https://www.nenkin.go.jp/service/riyoushabetsu/cooperator/kakehashi/bessatu.files/bessatu02.pdf",
  },
} as const satisfies Record<string, Reference>;

export const MHLW_REFERENCES = {
  seishinGuideline: {
    label: "日本年金機構（厚生労働省の通知）「精神の障害に係る等級判定ガイドライン」",
    href: "https://www.nenkin.go.jp/service/jukyu/seido/shougainenkin/ninteikijun/20160715.html",
  },
} as const satisfies Record<string, Reference>;

// 追加4件は2026-09-04に curl -I -L で最終HTTP 200を確認。
export const COLUMN_ADDITIONAL_REFERENCES = {
  report: { label: "令和6年度の障害年金の認定状況についての調査報告書", href: "https://www.mhlw.go.jp/content/12512000/001502249.pdf" },
  tenken: { label: "障害年金の認定状況について", href: "https://www.nenkin.go.jp/tokusetsu/tenken.html" },
  shien: { label: "障害年金生活者支援給付金の概要", href: "https://www.nenkin.go.jp/service/jukyu/seido/sonota-kyufu/shienkyufukin/syougai.html" },
  amounts: { label: "令和8年度の年金額", href: "https://www.nenkin.go.jp/tokusetsu/nenkingakutou_kaitei.html" },
} satisfies Record<string, Reference>;

// 資料名だけをリンク化し、原稿の発行者・確認日・説明はそのまま残す。
// 一致する資料を確認できない場合は、リンクを推測しない。
export const COLUMN_SOURCE_LINKS: Reference[] = [
  ...Object.values(NENKIN_REFERENCES).map(ref => ({ ...ref, label: ref.label.match(/「(.+)」/)![1] })),
  ...Object.values(MHLW_REFERENCES).map(ref => ({ ...ref, label: ref.label.match(/「(.+)」/)![1] })),
  ...Object.values(COLUMN_ADDITIONAL_REFERENCES),
  { label: "受診状況等証明書が添付できない申立書", href: SHORUI_URLS.jushinjokyo },
  { label: "受診状況等証明書", href: SHORUI_URLS.jushinjokyo },
  { label: "初診日に関する第三者からの申立書", href: SHORUI_URLS.daisansha },
  { label: "障害基礎年金を受けられるとき", href: SHORUI_URLS.kisoSeikyuu },
  { label: "障害厚生年金を受けられるとき", href: SHORUI_URLS.kouseiSeikyuu },
].sort((a, b) => b.label.length - a.label.length);

// 本文の出典のあとに置く「参考リンク」。
export function ColumnReferences({ references }: { references: Reference[] }) {
  if (references.length === 0) return null;
  return (
    <section className="references">
      <h2>参考リンク</h2>
      <ul>
        {references.map((reference) => (
          <li key={reference.href}>
            <a href={reference.href} target="_blank" rel="noopener">
              {reference.label}
            </a>
          </li>
        ))}
      </ul>
      <p className="small-note">
        制度の正式な情報・最新の様式は、日本年金機構のホームページおよび
        年金事務所でご確認ください。
      </p>
    </section>
  );
}

/* 「次に読む」の表示名。title の「 — 」以降(副題)は落として 1 行に収める(app/columns/page.tsx の shortTitle と同じ規則)。 */
const shortTitle = (title: string) => title.split(/\s*—\s*/)[0];

const columnRow = (c: Column) => ({ href: `/columns/${c.slug}`, title: c.title, note: c.category });

/* 記事末尾の緑の帯に置く「次に読む」「特に関係が近い記事」「あわせて読みたい」「この記事が属するテーマ」。
   次に読む 1 本(docs/site-audit-2026-10-05.md §2・§5-2)は、記事ごとに lib/columns.ts の nextSlug で手で選び、無ければ relatedSlugs の先頭。
   2026-12-19 までは結論のすぐ下の 1 行だった(検査は .column-next の中のリンクが 1 本であることを見る)。
   すぐ上に出した記事は、下の一覧でくり返さない。 */
/* 新しい見せ方のコラム(components/column-compact/)用。「特に関係が近い記事」「あわせて読みたい」だけを出す。
   選び方は下の ColumnNext と同じ。nextSlug は、すぐ上の「次に読む」の箱に出した記事(くり返さない)。 */
export function ColumnRelated({ column, relatedSlugs, nextSlug }: { column: Column; relatedSlugs: string[]; nextSlug: string }) {
  const siblings = siblingSlugs(column.slug).filter((slug) => slug !== nextSlug).map(getColumn);
  const shown = new Set([nextSlug, ...siblings.map((c) => c.slug)]);
  const others = relatedColumns(column.slug, relatedSlugs).filter((c) => !shown.has(c.slug));
  return (
    <>
      {siblings.length > 0 && <section><h2>特に関係が近い記事</h2><NextRows rows={siblings.map((c) => columnRow(c))} /></section>}
      {others.length > 0 && <section><h2>あわせて読みたい</h2><NextRows rows={others.map((c) => columnRow(c))} /></section>}
    </>
  );
}

export function ColumnNext({ column, relatedSlugs }: { column: Column; relatedSlugs: string[] }) {
  const nextSlug = column.nextSlug ?? relatedSlugs[0];
  const siblings = siblingSlugs(column.slug).filter((slug) => slug !== nextSlug).map(getColumn);
  const shown = new Set([nextSlug, ...siblings.map((c) => c.slug)]);
  // 記事ごとに手で選んだ relatedSlugs を先頭に、足りない分を同じクラスタの記事で補う。
  const others = relatedColumns(column.slug, relatedSlugs).filter((c) => !shown.has(c.slug));
  // 親(柱)ページへの導線。柱ページが未公開の間はnullで、何も表示しない。
  const pillar = parentPillar(column);
  return (
    <>
      {nextSlug && <NextRead className="column-next" rows={[{ href: `/columns/${nextSlug}`, title: shortTitle(getColumn(nextSlug).title) }]} />}
      {siblings.length > 0 && <section><h2>特に関係が近い記事</h2><NextRows rows={siblings.map((c) => columnRow(c))} /></section>}
      {others.length > 0 && <section><h2>あわせて読みたい</h2><NextRows rows={others.map((c) => columnRow(c))} /></section>}
      <ColumnThemeBlock column={column} />
      {pillar && (
        <p className="ar-parent">
          このテーマの全体像は「
          <Link href={pillar.pillarPath}>{pillar.label}</Link>
          」にまとめています。
        </p>
      )}
    </>
  );
}
