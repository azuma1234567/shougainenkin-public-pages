import type { Metadata } from "next";
import Link from "next/link";
import AppStoreBadge from "@/components/AppStoreBadge";
import StoreBar from "@/components/kizuki/StoreBar";
import Motion from "@/components/kz/Motion";
import { Breakable, rise, Shield } from "@/components/kz/Parts";
import VideoCard from "@/components/kz/VideoCard";
import { PageDate } from "@/components/platform/Platform";
import { CHECK_PUBLISHED } from "@/data/check/texts";
import { VIDEO_CARDS } from "@/data/videos";
import type { CheckLink } from "@/lib/check-track";
import { SITE_URL } from "@/lib/constants";
import { TOP_ROOT } from "@/lib/entrance";
import { KIZUKI_APP, KIZUKI_PATH } from "@/lib/kizuki/app";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { SITEMAP_STATIC_DATES } from "@/lib/sitemap-static-dates";
import "./kizuki.css";

/* 運営者のもうひとつのアプリの紹介ページ。2026-12-18 サイト刷新 段階4: design/site-2026-12/App.html のとおり
   (下書きの言葉は変えない。アプリの画面の絵は public/img/kizuki/。もとは design/site-2026-12/img/)。
   書いてよいのは、アプリの版 1.0.3 の要件と画面の下書きにある事実だけ(kokoro-care の docs/要件のまとめ.md
   「版 1.0.3 で決めたこと」と design/1.0.3/ の文。言葉もそこから使う)。名前・年齢・OS・リンクは lib/kizuki/app.ts。
   /kizuki/support・privacy・terms と違い、サイトの共通のわくを通すのでアクセス解析が動く。
   障害年金の話ではないページなので、用語辞典の自動リンクは止める(data-yougo-skip)。 */

const TITLE = `${KIZUKI_APP.name}｜無料のiPhoneアプリ`;
const DESCRIPTION =
  "なんとなくつらい日が続いている人のための、無料のiPhoneアプリ。ストレスチェックでいまのストレスを測り、1日1分・5つの質問でこころの調子を記録できます。14日間のまとめと、受診で見せる1枚も作れます。会員登録なし。記録が、自動で外に送られることはありません。";

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: KIZUKI_PATH, absoluteTitle: true });

/* 測る・順番・続ける・伝える。こころのアプリ 1.0.4 に合わせた文(2026-12-23 に決定)。app_map と app_review の絵は、まだ無い(新しい画面ができてから入れる。入れるまで push しない) */
const STEPS = [
  {
    label: "測る",
    title: <>4つの質問票で、いまの状態を<br />数字に落とし込める</>,
    text: "公開されていて、研究で使われてきた、4つの質問票です。ストレスチェック、PHQ-9（うつ症状）、GAD-7（不安の症状）、ローゼンバーグ自尊感情尺度（自分を認める気持ち）を、いつでも測れます。",
    image: "app_result",
    alt: "ストレスチェックの結果の画面。メーターと、33点という点数",
  },
  {
    label: "順番",
    title: "どこから始めるかが、ひと目でわかります",
    text: "ストレスチェックから始めて、うつ・不安、自分を認める気持ちへ。3つの順番で見ていきます。どれから答えてもかまいません。全部に答える必要もありません。",
    image: "app_map",
    alt: "3つの順番の図。ストレスチェック、うつ・不安、自分を認める気持ちの順に並んでいる",
  },
  {
    label: "続ける",
    title: "2週間ごとに測ると、変化が見えます",
    text: "うつと不安の症状は2週間ごと、ストレスと自分を認める気持ちは月に1回が目安です。ふりかえりで、前回からの変化を、質問票ごとに見られます。",
    image: "app_review",
    alt: "ふりかえりの画面。質問票ごとに、前回からの変化と4回分の点数が並んでいる",
  },
  {
    label: "伝える",
    title: "受診で見せる1枚を、自動で作ります",
    text: "記録から自動で作ります。問診票を書くときに、そのまま写せます。受付や診察で、画面を見せても使えます。画像やPDFにもできます。",
    image: "app_visit",
    alt: "受診で見せる1枚の画面。質問票の点数と、よくあった症状がまとまっている",
  },
];

/* ほかにも、できること。文は刷新の前の「できること」のまま */
const features = [
  ["無料で相談できる場所", "学校の相談室や、地域の精神保健福祉センターなど、無料で相談できる場所と、行く前の準備を案内します。"],
  ["受診の準備", "はじめて受診するときの流れや、費用の助けになる制度を、やさしい言葉で説明しています。"],
  ["結果をシェアする", "結果を、SNSにのせる画像にできます。のせるものは、自分で選べます。アプリからは何も送りません。"],
  ["当事者の声", "同じように悩んだ当事者の話を、短い動画で見ることができます。"],
  ["つらいときの連絡先", "どの画面からでも、すぐに連絡先を開けます。"],
] as const;

const promises = [
  /* 1.0.3 のポリシー(content/kizuki/privacy.md の 4 のはじめと、1 の2つめ)の言葉のまま。画像の保存とシェアがあるので「iPhoneの中だけ」とは書かない */
  ["記録が、自動で外に送られることはありません", "運営者は、あなたの記録を受け取りません。見ることもできません。"],
  ["会員登録なし", "名前もメールアドレスも聞きません。"],
  ["無料・広告なし", "アプリは無料です。アプリの中に広告も出ません。"],
] as const;

/* サイトのセルフチェック(/check)への案内。CHECK_PUBLISHED(data/check/texts.ts)が true のときだけ出す */
const CHECK_GUIDE = { top: "入れる前に、まずWebで測ってみる", bottom: "Webのセルフチェックを見る" };

const APP_FREE = "無料・会員登録なし";
const STORE_TOP = "kp-store-top";
const STORE_BOTTOM = "kp-store-bottom";

/* アプリの画面の絵。いちばん上の1枚だけ先に読みこむ。ほかは近づいてから読みこむ */
const Phone = ({ image, alt, first = false }: { image: string; alt: string; first?: boolean }) => (
  <div className={`kp-phone ${rise(2, first).className}`} style={rise(2).style}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={`/img/kizuki/${image}.webp`} alt={alt} width={390} height={750} loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} />
  </div>
);

const json = (data: object) => JSON.stringify(data).replace(/</g, "\\u003c");

export default function KizukiPage() {
  const jsonLd = {
    "@context": "https://schema.org", "@type": "MobileApplication", name: KIZUKI_APP.name,
    operatingSystem: KIZUKI_APP.os, applicationCategory: "HealthApplication", description: DESCRIPTION,
    url: `${SITE_URL}${KIZUKI_PATH}`, downloadUrl: KIZUKI_APP.canonicalStoreUrl, installUrl: KIZUKI_APP.canonicalStoreUrl,
    offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
  };

  return (
    <div className="kz kz-narrow kp-page" data-yougo-skip>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json(breadcrumbJsonLd([TOP_ROOT, { name: KIZUKI_APP.name, path: KIZUKI_PATH }])) }} />

      <section className="kz-box kp-hero">
        <p className="kp-pill">{APP_FREE}・広告なし</p>
        <h1 {...rise(0, true)}>なんとなく、つらい日が<wbr />続いている人へ。</h1>
        <p className="kp-lead">だれに、どう話せばいいかわからない。そんなときのためのアプリです。</p>
        <div id={STORE_TOP} className={`kp-store ${rise(1, true).className}`} style={rise(1).style}><AppStoreBadge href={KIZUKI_APP.storeUrl} appName={KIZUKI_APP.name} /></div>
        <p className="kp-name">{KIZUKI_APP.name}</p>
        <Phone image="app_home" alt="アプリの「今日」の画面。4つの質問票が、順番に並んでいる" first />
        {CHECK_PUBLISHED ? <p className="kp-web"><Link href="/check" data-check-link={"kizuki_top" satisfies CheckLink}>{CHECK_GUIDE.top} →</Link></p> : null}
      </section>

      {STEPS.map((step, i) => (
        <section key={step.label} className={i % 2 === 0 ? "kz-band" : undefined}>
          <div className="kz-box">
            <p className="kp-step-label"><span>{i + 1}</span>{step.label}</p>
            <h2 className={`kz-h2 ${rise().className}`}>{step.title}</h2>
            <p className="kp-step-text">{step.text}</p>
            <Phone image={step.image} alt={step.alt} />
          </div>
        </section>
      ))}

      <section className="kz-box">
        <h2 className={`kz-h2 ${rise().className}`}>ほかにも、できること</h2>
        <ul className="kp-list">
          {features.map(([title, copy]) => <li key={title}><h3>{title}</h3><p>{copy}</p></li>)}
        </ul>
      </section>

      <section className="kz-band">
        <div className="kz-box kp-story">
          <h2 className={`kz-h2 ${rise().className}`}>作った人から</h2>
          <p>わたしは、こころの不調を「性格のせいだ」と思いこんだまま、6年を過ごしました。</p>
          <p>もっと早く、自分の変化に気づけていたら。もっと早く、だれかに相談できていたら。</p>
          <p>このアプリは、「あのとき、これが欲しかった」と思うものを、形にしたものです。同じことで後悔する人がひとりでも減りますように。救われますように</p>
          <p className="kp-sign">あずま たいすけ</p>
          {/* 運営者の動画(data/videos.ts)。押した人にだけ、YouTube のプレーヤーを読みこむ */}
          <VideoCard video={VIDEO_CARDS.kizuki} i={1} />
        </div>
      </section>

      <section className="kz-box">
        <h2 className={`kz-h2 ${rise().className}`}>大切にしていること</h2>
        <div className="kz-stack kp-promises">
          {promises.map(([title, copy], i) => (
            <div key={title} className={`kz-card kp-promise ${rise(i + 1).className}`} style={rise(i + 1).style}>
              <Shield /><div><h3><Breakable text={title} at="記録が、自動で外に送られることは" /></h3><p>{copy}</p></div>
            </div>
          ))}
        </div>
      </section>

      <section className="kz-band">
        <div className="kz-box kp-last">
          <h2 className={rise().className}>まずは、約3分のストレスチェックから。</h2>
          <div id={STORE_BOTTOM} className={`kp-store ${rise(1).className}`} style={rise(1).style}><AppStoreBadge href={KIZUKI_APP.storeUrl} appName={KIZUKI_APP.name} /></div>
          {CHECK_PUBLISHED ? <p className="kp-web"><Link href="/check" data-check-link={"kizuki_bottom" satisfies CheckLink}>{CHECK_GUIDE.bottom}</Link></p> : null}
          <h3>ご利用の前に</h3>
          <ul className="kp-notes">
            <li>このアプリは医療機器ではありません。病気の診断・治療・予防を目的としたものではありません。点数は診断ではありません。</li>
            <li>体やこころの状態について心配なことがあるときは、医師などの専門家にご相談ください。</li>
            <li>{KIZUKI_APP.age}の方に向けたアプリです。</li>
            <li>iPhoneだけで使えます（{KIZUKI_APP.os}）。</li>
            <li>PHQ-9、GAD-7、ローゼンバーグ自尊感情尺度の日本語は、英語の原版をこのアプリが訳したものです。</li>
            <li>自尊感情の点に、高い・低いを分ける目安はありません。</li>
            <li>動画を再生するときは、YouTubeに接続します。</li>
          </ul>
          {/* この3ページは共通のわくを通さない別の HTML(lib/kizuki/page.ts)なので、next/link ではなくふつうのリンクにする */}
          <p className="kp-docs"><a href="/kizuki/privacy">アプリのプライバシーポリシー</a> ／ <a href="/kizuki/terms">アプリの利用規約</a> ／ <a href="/kizuki/support">アプリのサポート</a></p>
          <PageDate updated={SITEMAP_STATIC_DATES[KIZUKI_PATH]} />
        </div>
      </section>

      <StoreBar topId={STORE_TOP} bottomId={STORE_BOTTOM} href={KIZUKI_APP.storeUrl} lead={APP_FREE} appName={KIZUKI_APP.name} />
      <Motion />
    </div>
  );
}
