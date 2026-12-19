import Link from "next/link";
import type { ReactNode } from "react";
import ArticleToc from "@/components/ArticleToc";
import Breadcrumb from "@/components/Breadcrumb";
import MarkdownArticle, { articleHeadings } from "@/components/MarkdownArticle";
import { ArticleEnd, ArticlePage, Conclusion, NextRead, rise } from "@/components/article/ArticleParts";
import MoritaSafetyNote from "@/components/morita/MoritaSafetyNote";
import { formatDate } from "@/lib/columns";
import { getMoritaArticle, moritaJsonLd, moritaPath, moritaShortTitle, type MoritaArticleMeta } from "@/lib/morita";
import "@/app/morita/morita.css";
import { TOP_ROOT } from "@/lib/entrance";

/* 森田療法の記事(ColumnArticle の森田版。docs/claude-code-morita-2026-10-06-instructions.md §5)。
   使わないもの: ColumnFooter(年金の参考リンク)・DouguCards・AppCta・AdLabel・ColumnThemeBlock・社労士導線。
   いちばん下の枠は、セルフチェックだけを出す。年金へ進む「次のステップ」は出さない(2026-12-19 の指示。2026-10-06 の決まりのとおり)。
   参照した資料名や URL の一覧は出さない(内部記録 docs/morita-2026-10-06/sources-internal.md のみ)。 */
export default function MoritaArticle({
  article,
  source,
  lead,
  faqs,
  list,
}: {
  article: MoritaArticleMeta;
  source: string;
  lead: string[];
  faqs: { question: string; answer: string }[];
  /* ハブ用: 記事の一覧。「このページが向かない人」のすぐ下に置く */
  list?: ReactNode;
}) {
  const isHub = article.group === "hub";
  const related = article.related.map((slug) => getMoritaArticle(slug)).slice(0, 3);
  /* skipYougo: 年金の用語辞典の自動リンク(YougoAutoLinker)をこの区画では走らせない(2026-10-06 の指示) */
  return (
    <ArticlePage className="morita-article" skipYougo>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(moritaJsonLd(article, faqs)).replace(/</g, "\\u003c") }}
      />
      <div className="kz-box ar-top">
        <Breadcrumb current={isHub ? "森田療法" : article.title} parents={isHub ? [] : [{ name: "森田療法", path: "/morita" }]} showColumns={false} root={TOP_ROOT} />
        <h1 {...rise(0, true)}>{article.title}</h1>
        <p className="ar-date">
          公開日: <time dateTime={article.datePublished}>{formatDate(article.datePublished)}</time>
          {" "}/ 最終確認日: <time dateTime={article.dateModified}>{formatDate(article.dateModified)}</time>
        </p>
        <Conclusion count={lead.length - 1} first={<p>{lead[0]}</p>} more={lead.slice(1).map((line, index) => <p key={index}>{line}</p>)} />
        <MoritaSafetyNote />
        {list}
        <ArticleToc headings={articleHeadings(source, { columnStyle: true })} />
      </div>

      <div className="kz-box ar-text">
        <div className="column-body">
          <MarkdownArticle source={source} appCtaSlug="morita" columnStyle />
        </div>
        <aside className="morita-author">
          <p>
            この記事は、運営者が、創始者の著作・医療機関・公益財団・学会の公開資料・公的統計などの一次資料をもとに書いています。医療監修はありません。両団体(東京慈恵会医科大学森田療法センター・生活の発見会)と当サイトは無関係で、推薦・監修・提携はありません。
          </p>
          <p><Link href="/about">運営者について</Link></p>
        </aside>
      </div>

      <ArticleEnd nenkin={false}>
        <NextRead rows={related.map((a) => ({ href: moritaPath(a), title: moritaShortTitle(a) }))} />
      </ArticleEnd>
    </ArticlePage>
  );
}
