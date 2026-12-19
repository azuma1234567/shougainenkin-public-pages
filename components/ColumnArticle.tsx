import Link from "next/link";
import ArticleToc from "@/components/ArticleToc";
import Breadcrumb from "@/components/Breadcrumb";
import { ColumnNext, ColumnReferences, NENKIN_REFERENCES, type Reference } from "@/components/ColumnFooter";
import MarkdownArticle, { articleHeadings } from "@/components/MarkdownArticle";
import { ArticleEnd, ArticlePage, Conclusion, rise } from "@/components/article/ArticleParts";
import {
  columnBreadcrumbParents,
  columnJsonLd,
  columnParentIsHub,
  formatDate,
  type Column,
} from "@/lib/columns";
import { DouguCards } from "@/components/platform/DouguCard";
import { PLACEMENTS } from "@/data/dougu";
import AdLabel from "@/components/AdLabel";

export default function ColumnArticle({
  column,
  source,
  relatedSlugs,
  references = [NENKIN_REFERENCES.seido],
  extraJsonLd = [],
}: {
  column: Column;
  source: string;
  relatedSlugs: string[];
  references?: Reference[];
  // 記事固有の構造化データ(ItemList / HowTo など)。同じ @graph に入る。
  // FAQPage は本文の「よくある質問」から columnJsonLd が自動で出す(docs/seo-aio-2026-09-16-instructions.md §2)。
  extraJsonLd?: Record<string, unknown>[];
}) {
  return (
    <ArticlePage>
      {/* 構造化データは1ページに script 1つ(Article ＋ BreadcrumbList ＋ FAQPage ＋ 記事固有 ＋ Person) */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(columnJsonLd(column, references, { source, extra: extraJsonLd })).replace(/</g, "\\u003c") }}
      />

      <div className="kz-box ar-top">
        <Breadcrumb
          current={column.title}
          parents={columnBreadcrumbParents(column)}
          showColumns={!columnParentIsHub(column)}
        />
        <h1 {...rise(0, true)}>{column.title}</h1>
        <p className="ar-date">
          公開日: {" "}
          <time dateTime={column.datePublished}>
            {formatDate(column.datePublished)}
          </time>{" "}
          / 最終確認日: {" "}
          <time dateTime={column.dateModified}>
            {formatDate(column.dateModified)}
          </time>
        </p>
        {column.lead && (
          <Conclusion count={column.lead.length - 1} first={<p>{column.lead[0]}</p>} more={column.lead.slice(1).map((line, index) => <p key={index}>{line}</p>)} />
        )}
        {column.jumpLink && (
          /* 素の <a href="#…"> ではなく next/link を使う(理由は components/ArticleToc.tsx) */
          <p className="ar-jump"><Link href={`#${column.jumpLink.hash}`}>{column.jumpLink.label}</Link></p>
        )}
        <ArticleToc headings={articleHeadings(source, { columnStyle: true })} />
      </div>

      <div className="kz-box ar-text">
        <DouguCards placements={PLACEMENTS.columns[column.slug]} position="before" />
        <div className="column-body"><MarkdownArticle
          columnStyle
          source={source}
          appCtaSlug={column.slug}
          leadNotice={
            column.affiliate ? (
              <p className="affiliate-notice" key="affiliate-notice">
                <AdLabel kind="PR" />
                <span>※本記事にはアフィリエイト広告(PR)を含みます</span>
              </p>
            ) : undefined
          }
        /></div>
        <DouguCards placements={PLACEMENTS.columns[column.slug]} position="after" />
        <ColumnReferences references={references} />
      </div>

      <ArticleEnd><ColumnNext column={column} relatedSlugs={relatedSlugs} /></ArticleEnd>
    </ArticlePage>
  );
}
