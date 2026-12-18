import type { Metadata } from "next";
import Link from "next/link";
import Motion from "@/components/kz/Motion";
import { Breakable, rise, Shield } from "@/components/kz/Parts";
import VideoCard from "@/components/kz/VideoCard";
import { PageDate } from "@/components/platform/Platform";
import { CHECK_UPDATED, HUB, PAGES, TRUST } from "@/data/check/texts";
import { CHECK_KINDS } from "@/lib/check";
import { SITE_URL } from "@/lib/constants";
import { checkMetadata } from "@/lib/check-seo";
import { ABOUT_PUBLISHER_ID, breadcrumbJsonLd } from "@/lib/seo";
import { VIDEO_CARDS } from "@/data/videos";
import { TOP_ROOT } from "@/lib/entrance";
import "./hub.css";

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
    (({ "@context": _c, ...rest }) => rest)(breadcrumbJsonLd([TOP_ROOT, { name: HUB.h1, path: PATH }])),
  ],
};

/* セルフチェックの入口(2026-12-18 サイト刷新。design/site-2026-12/Check.html)。文は data/check/texts.ts。
   下書きにパンくずの表示は無いので、構造化データだけに入れている。 */
export default function Page() {
  return (
    <div className="kz kz-wide" data-yougo-skip="">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Motion />

      <section>
        <div className="kz-box ckh-hero">
          <h1 {...rise(0, true)}><Breakable text={HUB.h1} at="こころの" /></h1>
          <p className="ckh-lead">{HUB.lead}<br />{HUB.terms}</p>
          <div className={`ckh-trustline ${rise(1, true).className}`} style={rise(1, true).style}>
            <Shield color="var(--teal)" />
            <span>{HUB.trustText}</span>
            <a href="#trust">{HUB.trustLink} →</a>
          </div>
          <div className="ckh-cards">
            {CHECK_KINDS.map((kind, i) => {
              const page = PAGES[kind];
              const motion = rise(i + 2, true);
              return (
                <div key={kind} className={`ckh-card ${motion.className}`} style={motion.style}>
                  <span className={`ckh-time ckh-time-${kind}`}><i className={`kz-dot-${kind}`} aria-hidden="true" />{page.time}</span>
                  <h2>{page.cardName}</h2>
                  <p>{page.cardText}</p>
                  <Link className="kz-button" href={page.path} aria-label={`${page.cardName}を${HUB.cardButton}`}>{HUB.cardButton}</Link>
                </div>
              );
            })}
          </div>
          <p className="kz-note ckh-note">{HUB.note}</p>
        </div>
      </section>

      <section id="story">
        <div className="kz-box ckh-story">
          <div className="ckh-video"><VideoCard video={VIDEO_CARDS.check} /></div>
          <div className="ckh-story-text">
            <h2 {...rise(1)}>{HUB.storyTitle}</h2>
            <p className="kz-muted">{HUB.storyText}</p>
          </div>
        </div>
      </section>

      <section id="trust" className="kz-band">
        <div className="kz-box">
          <h2 className={`kz-h2 ${rise().className}`}>{TRUST.title}</h2>
          <p className="kz-muted ckh-trust-lead">{TRUST.lead}</p>
          <div className="ckh-sheets">
            {TRUST.sheets.map((sheet, i) => {
              const motion = rise(i + 1);
              return (
                <div key={sheet.name} className={`ckh-sheet ${motion.className}`} style={motion.style}>
                  <div className="ckh-sheet-name">
                    <h3>{sheet.name}</h3>
                    {sheet.appOnly ? <span className="kz-tag">{TRUST.appTag}</span> : null}
                  </div>
                  <p className="ckh-sheet-about">{sheet.about}</p>
                  <ul>
                    {sheet.points.map((point) => <li key={point}><Shield color="var(--teal)" /><span>{point}</span></li>)}
                  </ul>
                  {sheet.extra ? <p className="ckh-sheet-small">{sheet.extra}</p> : null}
                  <p className="ckh-sheet-small">{sheet.source}</p>
                </div>
              );
            })}
          </div>
          <p className="kz-note ckh-trust-note">{TRUST.note}</p>
        </div>
      </section>

      <section id="next">
        <div className="kz-box ckh-next">
          <div className="ckh-next-text">
            <h2 {...rise()}>{HUB.nextTitle}</h2>
            <p className="kz-muted">{HUB.nextText}</p>
          </div>
          <div className={`ckh-next-button ${rise(1).className}`} style={rise(1).style}>
            <Link className="kz-button kz-button-outline" href="/soudan#soudan">{HUB.nextButton}</Link>
          </div>
          <PageDate updated={CHECK_UPDATED} />
        </div>
      </section>
    </div>
  );
}
