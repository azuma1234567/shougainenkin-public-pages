import type { Metadata } from "next";
import Link from "next/link";
import Motion from "@/components/kz/Motion";
import { Breakable, Chevron, EndBox, RowLink, rise, StepCard, Tick } from "@/components/kz/Parts";
import VideoCard from "@/components/kz/VideoCard";
import { PageDate } from "@/components/platform/Platform";
import SosContacts from "@/components/SosContacts";
import { CONSULT, DRAFT, ONLINE, ONLINE_CLINIC, SOUDAN_UPDATED, SOURCE_PREFIX, VISIT, type Faq, type Source } from "@/data/soudan/texts";
import { VIDEO_CARDS } from "@/data/videos";
import { videoJsonLd } from "@/lib/video-jsonld";
import { SITE_URL } from "@/lib/constants";
import { NENKIN_PATH, TOP_ROOT } from "@/lib/entrance";
import { KIZUKI_PATH } from "@/lib/kizuki/app";
import { ABOUT_PUBLISHER_ID, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { TSUIN_ROW } from "@/lib/tsuin";
import { AdCard, AdFrame, AdTop, Lines } from "@/components/ads/A8";
import "./soudan.css";

/* 相談・受診の入口(2026-12-18 サイト刷新。design/site-2026-12/Soudan.html)。文はすべて data/soudan/texts.ts。
   - #sos    : 今すぐ話せる場所。どのページの頭の「SOS」も、ここへ来る
   - #soudan : 相談できる場所(アプリの「相談の準備」)
   - #jushin : 受診の準備(アプリの「受診の準備」) */
const PATH = "/soudan";

export const metadata: Metadata = pageMetadata({ title: DRAFT.title, description: DRAFT.description, path: PATH, absoluteTitle: true });

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}${PATH}#webpage`,
      url: `${SITE_URL}${PATH}`,
      name: DRAFT.title,
      description: DRAFT.description,
      inLanguage: "ja",
      isAccessibleForFree: true,
      dateModified: SOUDAN_UPDATED,
      publisher: { "@id": ABOUT_PUBLISHER_ID },
    },
    (({ "@context": _c, ...rest }) => rest)(breadcrumbJsonLd([TOP_ROOT, { name: DRAFT.h1, path: PATH }])),
    ...videoJsonLd(VIDEO_CARDS.soudan),
  ],
};

/* アプリだけの機能に付ける札。アプリの紹介ページへつなぐ */
const AppTag = () => <Link className="kz-tag sd-tag" href={KIZUKI_PATH}>{DRAFT.appTag}</Link>;

const SourceNote = ({ source }: { source: Source }) => (
  <p className="kz-note sd-source">{SOURCE_PREFIX}<a href={source.url} rel="noopener">{source.label}</a>{source.about}</p>
);

/* 押すと答えが開く質問(形は、下書きの「よくある心配」の行と同じ) */
const FaqList = ({ list }: { list: Faq[] }) => (
  <div className="sd-faq">
    {list.map((item) => (
      <details key={item.q}>
        <summary><span>{item.q}</span><Chevron /></summary>
        <p>{item.a}{item.app ? <> <AppTag /></> : null}</p>
      </details>
    ))}
  </div>
);

const Points = ({ list }: { list: string[] }) => (
  <ul className="sd-points">{list.map((p) => <li key={p}><Tick /><span>{p}</span></li>)}</ul>
);

const PREPARE = [
  { href: "#jushin-faq", label: VISIT.faqTitle },
  { href: "#jushin-oya", label: VISIT.parentTitle },
  { href: "#jushin-byouin", label: VISIT.findTitle },
  { href: "#jushin-ichimai", label: VISIT.paperTitle },
  { href: "#jushin-yoyaku", label: VISIT.bookLabel },
];

export default function Page() {
  return (
    <div className="kz kz-narrow sd-page" data-yougo-skip="">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Motion />

      <div className="sd-urgent">
        <div className="sd-urgent-inner">
          <span>{DRAFT.urgentText}</span>
          <a href="#sos" className={rise(0, true).className}>{DRAFT.urgentButton} →</a>
        </div>
      </div>

      {/* 広告の表示(1か所目)。広告は #online と #jushin-online の2か所 */}
      <div className="sd-ad-top"><AdTop /></div>

      <section>
        <div className="kz-box kz-entry">
          <h1 {...rise(0, true)}><Breakable text={DRAFT.h1} at="相談する・" /></h1>
          <p>{DRAFT.lead}</p>
          <h2 className={`kz-h2-plain kz-choose ${rise(1, true).className}`} style={rise(1, true).style}>{DRAFT.chooseTitle}</h2>
          <div className="kz-stack">
            {DRAFT.cards.map((card, i) => <StepCard key={card.href} n={i + 1} i={i + 2} now {...card} />)}
          </div>
        </div>
      </section>

      <section className="kz-band">
        <div className="kz-box sd-video"><VideoCard video={VIDEO_CARDS.soudan} /></div>
      </section>

      {/* 1. 電話やSNSで相談する */}
      <section>
        <div className="kz-box">
          <SosContacts />
          <div className="kz-stack sd-after">
            <RowLink external href={CONSULT.text.url} title={CONSULT.text.title} note={CONSULT.text.note} />
          </div>
        </div>
      </section>

      {/* 2. 相談できる場所 */}
      <section id="soudan" className="kz-band">
        <div className="kz-box">
          <h2 className={`kz-h2 ${rise().className}`}>{CONSULT.title}</h2>
          <p className="kz-muted sd-lead">{CONSULT.lead}</p>

          <h3>{CONSULT.choicesTitle}</h3>
          <div className="kz-stack">
            <RowLink href="#soudan-gakkou" title={CONSULT.school.title} note={CONSULT.school.note} i={1} />
            <RowLink href="#soudan-center" title={CONSULT.center.title} note={CONSULT.center.note} i={2} />
            <RowLink external href={CONSULT.text.url} title={CONSULT.text.title} note={CONSULT.text.note} i={3} />
            <RowLink href="#sos" title={CONSULT.phone.title} note={CONSULT.phone.note} i={4} />
          </div>
          <p className="sd-small">{CONSULT.young}</p>

          <div id="soudan-gakkou" className={`kz-card sd-place ${rise().className}`}>
            <h3>{CONSULT.schoolTitle}</h3>
            <Points list={CONSULT.schoolPoints} />
          </div>

          <div id="soudan-center" className={`kz-card sd-place ${rise().className}`}>
            <h3>{CONSULT.centerTitle}</h3>
            <Points list={CONSULT.centerPoints} />
            <p className="sd-small">{CONSULT.centerText}</p>
            <a className="kz-button kz-button-outline sd-button" href={CONSULT.centerUrl} rel="noopener">{CONSULT.centerButton}</a>
            <p className="kz-note">{CONSULT.centerNote}</p>
            <SourceNote source={CONSULT.source} />
          </div>

          <h3 {...rise()}>{CONSULT.faqTitle}</h3>
          <FaqList list={CONSULT.faq} />

          <h3 {...rise()}>{CONSULT.scriptTitle}</h3>
          <p className="sd-small sd-tight">{CONSULT.scriptLead}</p>
          <div className="kz-stack">
            {CONSULT.scripts.map((script, i) => (
              <div key={script.label} className={`kz-card sd-script ${rise(i + 1).className}`} style={rise(i + 1).style}>
                <p className="sd-script-label">{script.label}</p>
                {script.lines.map((line) => <p key={line}>{line}</p>)}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2.5 オンラインカウンセリング(広告あり)。無料の窓口より下に置く */}
      <section id="online">
        <div className="kz-box sd-online">
          <h2 className={`kz-h2 ${rise().className}`}>{ONLINE.title}</h2>
          <p className="sd-lead">{ONLINE.lead}</p>

          <h3>{ONLINE.whatTitle}</h3>
          <Points list={ONLINE.whatPoints} />
          <div className="sd-online-fit"><Lines list={ONLINE.fit} /></div>

          <p className="sd-small"><a href="#soudan">{ONLINE.back}</a></p>
          <div className="sd-online-frame">
            <AdFrame title={ONLINE.adsTitle}>
              {ONLINE.ads.map((ad) => <AdCard key={ad.id} sub id={ad.id} name={ad.name} lines={[ad.text, ad.age]} />)}
            </AdFrame>
          </div>
        </div>
      </section>

      {/* 3. 受診の準備 */}
      <section id="jushin" className="kz-band">
        <div className="kz-box">
          <h2 className={`kz-h2 ${rise().className}`}>{VISIT.title}</h2>
          <p className="kz-muted sd-lead">{VISIT.lead}</p>

          <div className={`kz-card sd-place ${rise(1).className}`} style={rise(1).style}>
            <h3><Breakable text={VISIT.signsTitle} at="精神科・心療内科への" /></h3>
            <p className="sd-small">{VISIT.signsLead}</p>
            <p className="sd-small">{VISIT.signsText}</p>
            <ul className="sd-points">
              {VISIT.signs.map((sign) => <li key={sign.text}><Tick /><span>{sign.text}{sign.app ? <> <AppTag /></> : null}</span></li>)}
            </ul>
            <SourceNote source={VISIT.signsSource} />
          </div>

          <h3 {...rise()}>{VISIT.prepareTitle}</h3>
          <nav className="sd-jump" aria-label={VISIT.prepareTitle}>
            {PREPARE.map((item) => <a key={item.href} href={item.href}><span>{item.label}</span><Chevron /></a>)}
          </nav>

          <h3 id="jushin-faq" {...rise()}>{VISIT.faqTitle}</h3>
          <FaqList list={VISIT.faq} />
          <p className="sd-small">{VISIT.faqNote}</p>
          <SourceNote source={VISIT.faqSource} />

          <h3 id="jushin-oya" {...rise()}>{VISIT.parentTitle}</h3>
          <p className="sd-tight">{VISIT.parentText}</p>

          <h3 id="jushin-byouin" {...rise()}>{VISIT.findTitle}</h3>
          <p className="sd-tight">{VISIT.findLead}</p>
          <div className="kz-stack">
            <div className={`kz-card sd-find ${rise(1).className}`} style={rise(1).style}>
              <h4>{VISIT.navii.title}</h4>
              <p className="sd-small">{VISIT.navii.text}</p>
              <a className="kz-button kz-button-outline sd-button" href={VISIT.navii.url} rel="noopener">{VISIT.navii.button}</a>
            </div>
            <div className={`kz-card sd-find ${rise(2).className}`} style={rise(2).style}>
              <h4>{VISIT.ask.title}</h4>
              <p className="sd-small">{VISIT.ask.text}</p>
              <a className="kz-button kz-button-outline sd-button" href="#soudan">{VISIT.ask.button}</a>
            </div>
          </div>
          <p className="sd-small">{VISIT.findNote}</p>
          <SourceNote source={VISIT.findSource} />

          {/* オンライン診療(広告)。公的な探し方(ナビイ・相談窓口)より下に置く */}
          <div className="sd-clinic">
            <AdFrame id="jushin-online">
              <AdCard id="anycure" name={ONLINE_CLINIC.title} lines={[ONLINE_CLINIC.text, ONLINE_CLINIC.age]} />
            </AdFrame>
          </div>

          <h3 id="jushin-ichimai" {...rise()}>{VISIT.paperTitle}</h3>
          <div className="kz-card sd-paper">
            <p>{VISIT.paperText} <span className="kz-tag">{DRAFT.appTag}</span></p>
            <Link className="kz-go kz-end-go" href={KIZUKI_PATH}>{DRAFT.appGo} →</Link>
          </div>

          <h3 id="jushin-yoyaku" {...rise()}>{VISIT.bookTitle}</h3>
          <p className="sd-small sd-tight">{VISIT.bookLead}</p>
          <div className="kz-card sd-script"><p>{VISIT.bookScript}</p></div>
          <p className="sd-small">{VISIT.bookNote}</p>

          <p className="sd-small sd-check">まだ測っていない方は、<Link href="/check">セルフチェック</Link>から始められます。</p>
        </div>
      </section>

      <section>
        <div className="kz-box sd-end">
          <EndBox title={DRAFT.appTitle} text={DRAFT.appText} href={KIZUKI_PATH} go={DRAFT.appGo} />
          <EndBox plain title={DRAFT.nenkinTitle} text={DRAFT.nenkinText} href={NENKIN_PATH} go={DRAFT.nenkinGo} i={2} />
          <div style={{ marginTop: 12 }}><RowLink {...TSUIN_ROW} /></div>
          <PageDate updated={SOUDAN_UPDATED} />
        </div>
      </section>
    </div>
  );
}
