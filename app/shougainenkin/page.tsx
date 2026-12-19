import { Fragment } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import AdLabel from "@/components/AdLabel";
import Motion from "@/components/kz/Motion";
import { Breakable, Chevron, EndBox, rise, StepCard } from "@/components/kz/Parts";
import VideoCard from "@/components/kz/VideoCard";
import { PageDate } from "@/components/platform/Platform";
import { TOOLS } from "@/data/dougu";
import { VIDEO_CARDS } from "@/data/videos";
import { SHOW_LISTINGS } from "@/lib/ads";
import { SITE_URL } from "@/lib/constants";
import { NENKIN_PATH, NENKIN_ROOT, TOP_ROOT } from "@/lib/entrance";
import { ABOUT_PUBLISHER_ID, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { SITEMAP_STATIC_DATES } from "@/lib/sitemap-static-dates";
import "./shougainenkin.css";

/* 障害年金の入口(2026-12-18 サイト刷新。design/site-2026-12/Nenkin.html)。言葉は下書きのまま(1字も変えない)。
   前のトップ(/)にあった障害年金の中身(6つの段階・ツール・病気別などへの入口)の引っこし先。
   障害年金のページの頭のサイト名とパンくずは、トップではなく、ここへつなぐ(lib/entrance.ts)。 */
const TITLE = "障害年金申請をサポート｜社労士に頼まず自分で申請する人の、初診日・診断書・申立書の進め方";
const DESCRIPTION = "通院していて、仕事や生活に支障が続いているときに使える障害年金。自分で申請する人のために、初診日の探し方、診断書の頼み方、申立書をスマホで作って印刷する機能、金額の計算まで、公的資料の根拠つきで案内します。";

export const metadata: Metadata = pageMetadata({ showAppBanner: true, title: TITLE, description: DESCRIPTION, path: NENKIN_PATH, absoluteTitle: true });

/* まず、知りたいことから。1と2はツール、3は、はじめての方へのページ */
const STEPS = [
  { href: TOOLS.mitate.path, feel: "「自分は、もらえるのだろうか」", title: "等級の目安をしらべる", text: "いまの生活のようすから、当てはまりそうな等級の目安を見ます。", go: "しらべる" },
  { href: TOOLS.kingaku.path, feel: "「いくら、もらえるのだろうか」", title: "金額を計算する", text: "加入していた年金と等級から、年金の額の目安を出します。", go: "計算する" },
  { href: "/hajimete", feel: "「何から、始めればいいのか」", title: "はじめての方へ", text: "申請の流れを、最初から順に案内します。", go: "読む" },
];

/* いまの段階。行き先は、その段階の「やり方」の記事 */
const STAGES = [
  ["初診日を確かめる", "/columns/shoshinbi-wakaranai"],
  ["診断書を頼む", "/columns/shindansho-tanomikata"],
  ["申立書を書く", "/columns/moushitatesho-kakikata"],
  ["書類をそろえて事務所に提出", "/columns/teishutsusaki-yuusou"],
  ["結果を待つあいだにできること", "/columns/shinsei-kikan"],
  ["結果が届いたあとのこと", "/jukyuugo"],
] as const;

/* 2つに分けてあるものは、その所で改行する */
const FREE_TOOLS = [
  [["申立書をつくる"], TOOLS.moushitatesho.path],
  [["必要書類をしらべる"], TOOLS.shorui.path],
  [["自分はあてはまるか", "等級を調べる"], TOOLS.mitate.path],
  [["もらえる金額を", "計算する"], TOOLS.kingaku.path],
] as const;

const TOPICS = [
  ["病気別", "うつ病、双極性障害、発達障害など", "/byoki"],
  ["状況別", "働いている、初診日が分からない、など", "/joukyou"],
  ["困りごと別", "診断書、申立書、不支給のとき", "/nayami"],
  ["お金", "いくらもらえるか、ほかの制度との関係", "/okane"],
  ["実例と数字", "ほかの人はどうだったか", "/jitsurei"],
  ["コラム", "当事者が書いた読みもの", "/columns"],
] as const;

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": `${SITE_URL}${NENKIN_PATH}#webpage`,
      url: `${SITE_URL}${NENKIN_PATH}`,
      name: TITLE,
      description: DESCRIPTION,
      inLanguage: "ja",
      publisher: { "@id": ABOUT_PUBLISHER_ID },
    },
    (({ "@context": _c, ...rest }) => rest)(breadcrumbJsonLd([TOP_ROOT, NENKIN_ROOT])),
  ],
};

export default function Page() {
  return (
    <div className="kz kz-narrow" data-yougo-skip="">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Motion />

      <section>
        <div className="kz-box kz-entry">
          <h1 {...rise(0, true)}><Breakable text="障害年金申請をサポート" at="障害年金申請を" /></h1>
          <p>通院していて、仕事や生活に支障が続いているときに使える制度です。お金の不安をへらして、治療に集中できるように。申請する手順を紹介いたします。</p>
          <h2 className={`kz-h2-plain kz-choose ${rise(1, true).className}`} style={rise(1, true).style}>まず、知りたいことから</h2>
          <div className="kz-stack">
            {STEPS.map((step, i) => <StepCard key={step.href} n={i + 1} i={i + 2} now {...step} />)}
          </div>
        </div>
      </section>

      <section className="kz-band">
        <div className="kz-box">
          <h2 className={`kz-h2 ${rise().className}`}><Breakable text="いまの段階を選びましょう" at="いまの段階を" /></h2>
          <div className="nk-stages">
            {STAGES.map(([label, href], i) => (
              <Link key={href} className={`kz-stage ${rise(i + 1).className}`} style={rise(i + 1).style} href={href}><span className="kz-stage-n">{i + 1}</span><span className="kz-stage-text">{label}</span><Chevron /></Link>
            ))}
          </div>
          <h2 id="tools" className={`kz-h2-plain kz-choose ${rise().className}`}>無料のツール</h2>
          <div className="nk-grid">
            {FREE_TOOLS.map(([lines, href], i) => (
              <Link key={href} className={`kz-tool ${rise(i + 1).className}`} style={rise(i + 1).style} href={href}><span>{lines.map((line, n) => <Fragment key={line}>{n > 0 ? <br /> : null}{line}</Fragment>)}</span></Link>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="kz-box"><VideoCard video={VIDEO_CARDS.nenkin} /></div>
      </section>

      <section className="kz-band">
        <div className="kz-box">
          <h2 className={`kz-h2 ${rise().className}`}>知りたいことから、さがす</h2>
          <div className="nk-grid nk-topics">
            {TOPICS.map(([title, text, href], i) => (
              <Link key={href} className={`kz-topic ${rise(i + 1).className}`} style={rise(i + 1).style} href={href}><b>{title}</b><span>{text}</span></Link>
            ))}
          </div>
          {/* 掲載(広告)の入口。lib/ads.ts の SHOW_LISTINGS が true のときだけ(前のトップの Listings の引っこし先) */}
          {SHOW_LISTINGS ? (
            <p className="kz-note nk-listing"><AdLabel kind="掲載(広告)" /> <Link href="/sharoushi">社労士を探す</Link> 当サイトは特定の事務所を推薦・選定しません。掲載の条件は<Link href="/ads">広告掲載について</Link>をご覧ください。</p>
          ) : null}
        </div>
      </section>

      <section id="bridge">
        <div className="kz-box nk-bridge">
          <EndBox title="いまの状態を、数字に落とし込む" text="通院中の方も使えます。結果は、診察で今の状態を伝える材料になります。" href="/check" go="セルフチェックをする" />
          <PageDate updated={SITEMAP_STATIC_DATES[NENKIN_PATH]} />
        </div>
      </section>
    </div>
  );
}
