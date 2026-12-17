import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumb, PageDate } from "@/components/platform/Platform";
import { CHECK_UPDATED, FOLD, HUB, PAGES } from "@/data/check/texts";
import { CHECK_KINDS } from "@/lib/check";
import { SITE_URL } from "@/lib/constants";
import { KIZUKI_PATH } from "@/lib/kizuki/app";
import type { CheckLink } from "@/lib/check-track";
import { checkMetadata } from "@/lib/check-seo";
import { ABOUT_PUBLISHER_ID, breadcrumbJsonLd } from "@/lib/seo";
import YouTubeLite from "@/components/YouTubeLite";
import { PAGE_VIDEOS } from "@/data/videos";
import "./check.css";

const PATH = "/check";

export const metadata: Metadata = checkMetadata({ title: HUB.title, description: HUB.description, path: PATH });

/* 構造化データは1つにまとめる: このページ(CollectionPage)・3つのチェックの並び(ItemList)・パンくず。 */
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": `${SITE_URL}${PATH}#webpage`,
      url: `${SITE_URL}${PATH}`,
      name: HUB.title,
      description: HUB.description,
      inLanguage: "ja",
      isAccessibleForFree: true,
      publisher: { "@id": ABOUT_PUBLISHER_ID },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: CHECK_KINDS.map((kind, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: PAGES[kind].cardName,
          url: `${SITE_URL}${PAGES[kind].path}`,
        })),
      },
    },
    (({ "@context": _c, ...rest }) => rest)(breadcrumbJsonLd([{ name: "トップ", path: "/" }, { name: HUB.h1, path: PATH }])),
  ],
};

export default function Page() {
  return (
    <div className="platform ck-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="dougu-hero">
        <div className="p-container ck-width">
          <Breadcrumb items={[{ href: "/", label: "トップ" }, { label: HUB.h1 }]} currentPath={PATH} jsonLd={false} />
          <h1>{HUB.h1}</h1>
          <p className="ck-lead">{HUB.lead}</p>
          <ul className="ck-points">
            {HUB.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      </header>

      <main className="p-container ck-width ck-main">
        <ul className="ck-cards">
          {CHECK_KINDS.map((kind) => {
            const page = PAGES[kind];
            return (
              <li key={kind}>
                <Link className="ck-card" href={page.path}>
                  <b>{page.cardName}</b>
                  <small>{page.time}</small>
                  <span>{page.cardText}</span>
                  <i>{HUB.cardButton} →</i>
                </Link>
              </li>
            );
          })}
        </ul>
        {PAGE_VIDEOS.checkHub.map((video) => (
          <div key={video.id} className="yt-single">
            <YouTubeLite id={video.id} title={video.title} thumb={video.thumb} />
          </div>
        ))}
        <p className="ck-note">{HUB.note}</p>
        <p className="ck-app-line">
          {HUB.appText}
          <Link href={KIZUKI_PATH} data-check-link={"check_hub" satisfies CheckLink}>{HUB.appLink}</Link>
        </p>
        <p className="ck-nenkin">
          {HUB.nenkinText}
          <Link href="/shinsei">{HUB.nenkinLink}</Link>
        </p>
        {/* 3つのチェックのページと同じ「出典」と「更新日」(文は data/check/texts.ts のもの。ここで新しく書かない) */}
        <div className="ck-hub-sources">
          {CHECK_KINDS.map((kind) => (
            <p key={kind} className="ck-source">
              {FOLD.source}
              <a href={PAGES[kind].sourceUrl} rel="noopener">
                {PAGES[kind].sourceLabel}
              </a>
            </p>
          ))}
        </div>
        <PageDate updated={CHECK_UPDATED} />
      </main>
    </div>
  );
}
