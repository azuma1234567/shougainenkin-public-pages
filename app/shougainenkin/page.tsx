import type { Metadata } from "next";
import Link from "next/link";
import AdLabel from "@/components/AdLabel";
import Motion from "@/components/kz/Motion";
import { Breakable, rise } from "@/components/kz/Parts";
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

/* いまの段階。行き先は、その段階の「やり方」の記事 */
const STAGES = [
  ["初診日を確かめる", "/columns/shoshinbi-wakaranai"],
  ["診断書を頼む", "/columns/shindansho-tanomikata"],
  ["申立書を書く", "/columns/moushitatesho-kakikata"],
  ["書類をそろえて事務所に提出", "/columns/teishutsusaki-yuusou"],
  ["結果を待つあいだにできること", "/columns/shinsei-kikan"],
  ["結果が届いたあとのこと", "/jukyuugo"],
] as const;

const FREE_TOOLS = [
  ["申立書をつくる", TOOLS.moushitatesho.path],
  ["必要書類をしらべる", TOOLS.shorui.path],
  ["等級の目安をしらべる", TOOLS.mitate.path],
  ["金額を計算する", TOOLS.kingaku.path],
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
    <div className="kz kz-wide" data-yougo-skip="">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Motion />

      <section>
        <div className="kz-box nk-hero">
          <div className="nk-hero-text">
            <h1 {...rise(0, true)}><Breakable text="障害年金申請をサポート" at="障害年金申請を" /></h1>
            <p>通院していて、仕事や生活に支障が続いているときに使える制度です。お金の不安をへらして、治療に集中できるように。申請する手順を紹介いたします。</p>
            <div className={`nk-buttons ${rise(1, true).className}`} style={rise(1, true).style}>
              <Link className="kz-button" href="/hajimete">はじめての方へ</Link>
              <Link className="kz-button kz-button-outline" href="/shinsei">申請の流れ</Link>
            </div>
          </div>
          <div className="nk-video"><VideoCard video={VIDEO_CARDS.nenkin} i={2} now /></div>
        </div>
      </section>

      <section className="kz-band">
        <div className="kz-box">
          <h2 className={`kz-h2 ${rise().className}`}><Breakable text="いまの段階を選びましょう" at="いまの段階を" /></h2>
          <div className="nk-stages">
            {STAGES.map(([label, href], i) => (
              <Link key={href} className={`kz-stage ${rise(i + 1).className}`} style={rise(i + 1).style} href={href}><span>{i + 1}</span>{label}</Link>
            ))}
          </div>
          <h2 id="tools" className={`nk-tools-title ${rise().className}`}>無料のツール</h2>
          <div className="nk-tools">
            {FREE_TOOLS.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
          </div>
        </div>
      </section>

      <section>
        <div className="kz-box">
          <h2 className={`kz-h2 ${rise().className}`}>知りたいことから、さがす</h2>
          <div className="nk-topics">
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

      <section id="bridge" className="kz-band">
        <div className="kz-box nk-bridge">
          <div className="nk-bridge-text">
            <h2 {...rise()}>いまの状態を、数字で確かめる</h2>
            <p>通院中の方も使えます。結果は、診察で今の状態を伝える材料になります。</p>
          </div>
          <div className={`nk-bridge-button ${rise(1).className}`} style={rise(1).style}>
            <Link className="kz-button kz-button-outline" href="/check">セルフチェックをする</Link>
          </div>
          <PageDate updated={SITEMAP_STATIC_DATES[NENKIN_PATH]} />
        </div>
      </section>
    </div>
  );
}
