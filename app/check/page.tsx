import type { Metadata } from "next";
import Link from "next/link";
import Motion from "@/components/kz/Motion";
import { Breakable, EndBox, rise, RowLink, Shield } from "@/components/kz/Parts";
import VideoCard from "@/components/kz/VideoCard";
import { PageDate } from "@/components/platform/Platform";
import { CHECK_UPDATED, HUB, MAP, PAGES, TRUST } from "@/data/check/texts";
import CheckBadges from "@/components/tools/CheckBadges";
import { CHECK_KINDS } from "@/lib/check";
import { SITE_URL } from "@/lib/constants";
import { checkMetadata } from "@/lib/check-seo";
import { ABOUT_PUBLISHER_ID, breadcrumbJsonLd } from "@/lib/seo";
import { TSUIN_ROW } from "@/lib/tsuin";
import { VIDEO_CARDS } from "@/data/videos";
import { videoJsonLd } from "@/lib/video-jsonld";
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
    ...videoJsonLd(VIDEO_CARDS.check),
  ],
};

/* セルフチェックの入口(2026-12-18 サイト刷新。design/site-2026-12/Check.html)。文は data/check/texts.ts。
   スマホの幅が先の1列。いちばん上は、4つのチェックの順番の図(2026-12-23。カード全体が押せる)。
   下書きにパンくずの表示は無いので、構造化データだけに入れている。 */
export default function Page() {
  return (
    <div className="kz kz-narrow" data-yougo-skip="">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Motion />

      <section>
        <div className="kz-box kz-entry">
          <h1 {...rise(0, true)}><Breakable text={HUB.h1} at="こころの" /></h1>
          <p>{HUB.lead}</p>
          <p className="ckh-trustline">{HUB.trustLine}</p>
          <p className="ckh-terms">{HUB.terms}</p>
          {/* 順番の図(アプリの design/1.0.4/Map.html と同じ形)。カードを押すと、そのチェックが始まる */}
          <h2 className={`kz-h2-plain ckh-map-title ${rise(1, true).className}`} style={rise(1, true).style}>{MAP.title}</h2>
          <ol className="ckh-map">
            {MAP.steps.map((step, n) => {
              const motion = rise(n + 2, true);
              return (
                <li key={step.title} className={motion.className} style={motion.style}>
                  {step.when ? <p className="ckh-map-when"><span aria-hidden="true">↓</span>{step.when}</p> : null}
                  <div className="ckh-map-step">
                    <span className="ckh-map-n" aria-hidden="true">{n + 1}</span>
                    <h3>{step.title}</h3>
                    <span className="ckh-map-time">{step.time}</span>
                  </div>
                  <div className="ckh-map-sheets">
                    {step.kinds.map((kind) => (
                      /* カード全体が押せる(名前のリンクを、カードいっぱいに広げている)。札だけは、信頼性の段へ飛ぶ別のリンク */
                      <div key={kind} className={`ckh-map-sheet ckh-map-${kind}`}>
                        {n === 0 ? <span className="ckh-map-start">{MAP.start}</span> : null}
                        <Link href={PAGES[kind].path} className="ckh-map-go"><b>{MAP.sheets[kind].name}</b></Link>
                        <small>{MAP.sheets[kind].sub}</small>
                        <CheckBadges kind={kind} />
                        {/* 緑のボタン(入口を順番の図にする前の、カードのボタンと同じ見た目) */}
                        <span className="ckh-go" aria-hidden="true">{HUB.cardButton}</span>
                      </div>
                    ))}
                  </div>
                </li>
              );
            })}
          </ol>
          <p className="ckh-map-note">{MAP.note}</p>
          <p className="kz-note ckh-note">{HUB.note}</p>
        </div>
      </section>

      <section id="story" className="kz-band">
        <div className="kz-box">
          <h2 className={`kz-h2 ${rise().className}`}>{HUB.storyTitle}</h2>
          <p className="kz-muted ckh-story">{HUB.storyText}</p>
          <VideoCard video={VIDEO_CARDS.check} i={1} />
        </div>
      </section>

      <section id="trust">
        <div className="kz-box">
          <h2 className={`kz-h2 ${rise().className}`}>{TRUST.title}</h2>
          <p className="kz-muted ckh-trust-lead">{TRUST.lead}</p>
          <div className="ckh-sheets">
            {TRUST.sheets.map((sheet, i) => {
              const motion = rise(i + 1);
              return (
                <div key={sheet.name} id={`trust-${sheet.kind}`} className={`kz-card ckh-sheet ${motion.className}`} style={motion.style}>
                  <div className="ckh-sheet-name">
                    <h3>{sheet.name}</h3>
                    {sheet.appOnly ? <span className="kz-tag">{TRUST.appTag}</span> : null}
                  </div>
                  <p className="ckh-sheet-about">{sheet.about}</p>
                  <ul>
                    {sheet.points.map((point) => <li key={point}><Shield /><span>{point}</span></li>)}
                  </ul>
                  {sheet.extra ? <p className="ckh-sheet-small">{sheet.extra}</p> : null}
                  <p className="ckh-sheet-small">{sheet.source}</p>
                </div>
              );
            })}
          </div>
          <p className="kz-note ckh-trust-note">{TRUST.note}</p>
          {TRUST.notes.map((note) => <p key={note} className="kz-note ckh-trust-more">{note}</p>)}
        </div>
      </section>

      <section id="next">
        <div className="kz-box ckh-next">
          <EndBox title={HUB.nextTitle} text={HUB.nextText} href="/soudan#soudan" go={HUB.nextButton} />
          <div style={{ marginTop: 12 }}><RowLink {...TSUIN_ROW} /></div>
          <PageDate updated={CHECK_UPDATED} />
        </div>
      </section>
    </div>
  );
}
