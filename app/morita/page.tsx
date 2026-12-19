import type { Metadata } from "next";
import MoritaArticle from "@/components/morita/MoritaArticle";
import { NextRows } from "@/components/article/ArticleParts";
import source, { faqs, lead } from "@/content/morita/morita";
import { MORITA_GROUP_LABELS, MORITA_HUB, moritaArticlesInGroup, moritaPath, moritaShortTitle, type MoritaGroup } from "@/lib/morita";
import { pageMetadata } from "@/lib/seo";

/* 森田療法のハブ(/morita/)。一覧の型(2026-12-19): 結論と「このページが向かない人」のすぐ下に、区分ごとの記事の行をならべ、
   本文はその下に続ける。区分の名前・記事の題は lib/morita.ts のまま。 */
export const metadata: Metadata = pageMetadata({
  title: MORITA_HUB.metaTitle ?? MORITA_HUB.title,
  description: MORITA_HUB.description,
  path: "/morita",
});

export default function MoritaHubPage() {
  const groups = (Object.keys(MORITA_GROUP_LABELS) as MoritaGroup[]).map((group) => ({ group, articles: moritaArticlesInGroup(group) })).filter(({ articles }) => articles.length > 0);
  return (
    <MoritaArticle
      article={MORITA_HUB}
      source={source}
      lead={lead}
      faqs={faqs}
      list={
        <nav className="morita-list" aria-label="森田療法の記事">
          {groups.map(({ group, articles }) => (
            <section key={group}>
              <p className="morita-group">{MORITA_GROUP_LABELS[group]}</p>
              <NextRows rows={articles.map((a) => ({ href: moritaPath(a), title: moritaShortTitle(a), note: a.title.split(/\s*—\s*/)[1] }))} />
            </section>
          ))}
        </nav>
      }
    />
  );
}
