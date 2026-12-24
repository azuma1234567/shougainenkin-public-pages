import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumb, PageDate } from "@/components/platform/Platform";
import { GokaiNext, GokaiSection } from "@/components/platform/GokaiBody";
import ArticleToc from "@/components/ArticleToc";
import { headingId } from "@/components/MarkdownArticle";
import { ArticleEnd, ArticlePage, rise } from "@/components/article/ArticleParts";
import { RowLink } from "@/components/kz/Parts";
import { SHIRARERU_ROW } from "@/lib/tsuin";
import { GOKAI, GOKAI_UPDATED } from "@/data/gokai";
import { GOKAI_BODIES, GOKAI_BODIES_UPDATED } from "@/data/gokai-bodies";
import { gokaiCardBySlug } from "@/lib/gokai";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { NENKIN_CRUMB } from "@/lib/entrance";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() { return GOKAI.map(({ slug }) => ({ slug })); }

// og:imageは同じフォルダの opengraph-image.tsx(誤解の一文+「本当は」入り)が使われる。
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const card = gokaiCardBySlug(slug);
  if (!card) return {};
  const body = GOKAI_BODIES[slug];
  if (!body) throw new Error(`誤解カード本文なし: ${slug}`);
  const path = `/gokai/${slug}`;
  /* h1 と Article の headline は title のまま。<title> と OG だけ metaTitle があればそれ(columns と同じ) */
  const metaTitle = body.metaTitle ?? body.title;
  const fullTitle = `${metaTitle}｜${SITE_NAME}`;
  return {
    title: metaTitle,
    description: body.description,
    alternates: { canonical: `${SITE_URL}${path}` },
    openGraph: { title: fullTitle, description: body.description, type: "article", siteName: SITE_NAME, url: `${SITE_URL}${path}`, locale: "ja_JP" },
    twitter: { card: "summary_large_image", title: fullTitle, description: body.description },
    robots: { index: true, follow: true },
  };
}

export default async function GokaiDetailPage({ params }: Props) {
  const { slug } = await params;
  const card = gokaiCardBySlug(slug);
  if (!card) notFound();
  const body = GOKAI_BODIES[slug];
  if (!body) throw new Error(`誤解カード本文なし: ${slug}`);
  const faqs = body.sections.flatMap(section => section.blocks).filter(block => block.type === "faq").map(block => ({
    "@type": "Question", name: block.q,
    acceptedAnswer: { "@type": "Answer", text: block.a },
  }));
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article", headline: body.title, description: body.description,
        datePublished: GOKAI_UPDATED, dateModified: body.checkedOn,
        author: { "@type": "Organization", name: SITE_NAME },
        publisher: { "@type": "Organization", name: SITE_NAME },
        mainEntityOfPage: `${SITE_URL}/gokai/${slug}`,
      },
      /* FAQ を持たないカードでは FAQPage を出さない。中身のない FAQPage は
         構造化データの検査(prelaunch B-8)で不正になる。 */
      ...(faqs.length > 0 ? [{ "@type": "FAQPage", mainEntity: faqs }] : []),
    ],
  };
  /* 原稿の節の順は、結論 → … → よくある質問 → 次に読む → 出典。「次に読む」だけを、いちばん下の緑の帯へ送る */
  const truth = body.sections.find((section) => section.heading === "結論");
  const next = body.sections.find((section) => section.heading === "次に読む");
  const rest = body.sections.filter((section) => section !== truth && section !== next);
  return (
    <ArticlePage className="gokai-detail">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="kz-box ar-top">
        <Breadcrumb items={[NENKIN_CRUMB, { href: "/gokai", label: "よくある誤解" }, { label: card.category }]} currentPath={`/gokai/${card.slug}`} separator=" ＞ " />
        <h1 {...rise(0, true)}>{body.title}</h1>
        <PageDate updated={GOKAI_BODIES_UPDATED} checked={body.checkedOn} />
        {/* 「誤解 → 本当は」を、1枚の枠に */}
        <div className="gk-answer kz-rise kz-now">
          <p className="ar-quote"><span className="gk-label">よくある誤解</span><span className="gk-quote">{card.misconception}</span></p>
          <p className="gk-truth">本当は</p>
          {truth ? <GokaiSection section={truth} /> : null}
        </div>
        <ArticleToc headings={rest.map(({ heading }) => ({ id: headingId(heading), text: heading }))} />
      </div>
      <div className="kz-box ar-text">
        {rest.map((section) => <GokaiSection key={section.heading} section={section} />)}
      </div>
      <ArticleEnd>
        {next ? <GokaiNext section={next} /> : null}
        {/* 会社に知られるカードだけ、通院ガイドの同じ話題へつなぐ(原稿の外に足す行。原稿は変えない) */}
        {card.slug === "kaisha-ni-shirareru" ? <div style={{ marginTop: 12 }}><RowLink {...SHIRARERU_ROW} /></div> : null}
        <p className="ar-parent"><Link className="gokai-back" href="/gokai">よくある誤解の一覧へ戻る</Link></p>
      </ArticleEnd>
    </ArticlePage>
  );
}
