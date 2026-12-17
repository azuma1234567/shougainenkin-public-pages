import type { Metadata } from "next";
import Link from "next/link";
import AppStoreBadge from "@/components/AppStoreBadge";
import YouTubeLite from "@/components/YouTubeLite";
import { Breadcrumb, Card, CheckIcon, PageDate, SectionHeader } from "@/components/platform/Platform";
import { AUTHOR_NAME, SITE_URL } from "@/lib/constants";
import { KIZUKI_APP, KIZUKI_PATH } from "@/lib/kizuki/app";
import { pageMetadata } from "@/lib/seo";
import { SITEMAP_STATIC_DATES } from "@/lib/sitemap-static-dates";
import { PAGE_VIDEOS } from "@/data/videos";
import { CHECK_PUBLISHED, PAGES } from "@/data/check/texts";
import { CHECK_KINDS } from "@/lib/check";
import type { CheckLink } from "@/lib/check-track";

/* 運営者のもうひとつのアプリの紹介ページ。手本は app/app/page.tsx。
   書いてよいのは、アプリの版 1.0.3 の要件と画面の下書きにある事実だけ(kokoro-care の docs/要件のまとめ.md
   「版 1.0.3 で決めたこと」と design/1.0.3/ の文。言葉もそこから使う)。名前・年齢・OS・リンクは lib/kizuki/app.ts。
   /kizuki/support・privacy・terms と違い、サイトの共通のわくを通すのでアクセス解析が動く。
   障害年金の話ではないページなので、用語辞典の自動リンクは止める(data-yougo-skip)。 */

const TITLE = `${KIZUKI_APP.name}｜無料のiPhoneアプリ`;
const DESCRIPTION =
  "なんとなくつらい日が続いている人のための、無料のiPhoneアプリ。ストレスチェックでいまのストレスを測り、1日1分・5つの質問でこころの調子を記録できます。14日間のまとめと、受診で見せる1枚も作れます。会員登録なし。記録が、自動で外に送られることはありません。";

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: KIZUKI_PATH, absoluteTitle: true });

/* 厚生労働省「まもろうよ こころ」。電話・SNSの相談窓口の案内(2026-12-17 に公式サイトで確認)。
   電話番号や受付時間は変わるので、ここには書き写さない。 */
const MHLW_SOUDAN_URL = "https://www.mhlw.go.jp/mamorouyokokoro/";

/* 版 1.0.3 に合わせた(2026-12-17)。文のもと: ストレスチェック=SStart、4つの質問票=SHome・STrust と要件「いつでも測れる」、
   14日間のまとめ=X14、受診で見せる1枚=XVisit、シェア=VShare(どれも design/1.0.3/)。 */
const features = [
  ["ストレスチェック", "まず、いまのストレスを測ります。職場のストレスチェックで使われている「職業性ストレス簡易調査票」の簡略版です。選んで答えるだけです。"],
  ["1日1分、5つの質問", "毎日の質問は5つだけ。選んで答えるだけなので、約1分で終わります。"],
  ["4つの質問票", "医療や行政の現場で使われている、4つの質問票です。ストレスチェック、WHO-5（今の精神的健康状態）、PHQ-9（うつ症状）、GAD-7（不安の症状）を、いつでも測れます。"],
  ["14日間のまとめ", "14日ごとに、質問票の結果と毎日の記録を、1枚にまとめます。「ふりかえり」から、いつでも見られます。"],
  ["受診で見せる1枚", "記録から自動で作ります。問診票を書くときに、そのまま写せます。受付や診察で、画面を見せても使えます。画像やPDFにもできます。"],
  ["結果をシェアする", "結果を、SNSにのせる画像にできます。のせるものは、自分で選べます。アプリからは何も送りません。"],
  ["無料で相談できる場所", "学校の相談室や、地域の精神保健福祉センターなど、無料で相談できる場所と、行く前の準備を案内します。"],
  ["受診の準備", "はじめて受診するときの流れや、費用の助けになる制度を、やさしい言葉で説明しています。"],
  ["当事者の声", "同じように悩んだ当事者の話を、短い動画で見ることができます。"],
  ["つらいときの連絡先", "どの画面からでも、すぐに連絡先を開けます。"],
] as const;

const promises = [
  /* 1.0.3 のポリシー(content/kizuki/privacy.md の 4 のはじめと、1 の2つめ)の言葉のまま。画像の保存とシェアがあるので「iPhoneの中だけ」とは書かない */
  ["記録が、自動で外に送られることはありません", "運営者は、あなたの記録を受け取りません。見ることもできません。"],
  ["会員登録なし", "名前もメールアドレスも聞きません。"],
  ["無料・広告なし", "アプリは無料です。アプリの中に広告も出ません。"],
] as const;

/* サイトのセルフチェック(/check)への案内。CHECK_PUBLISHED(data/check/texts.ts)が true のときだけ出す。
   チェックの名前と所要は、二重に持たないよう data/check/texts.ts の PAGES から読む。 */
const CHECK_GUIDE = {
  /* いちばん上の App Store のボタンの下の、小さな案内 */
  title: "入れる前に、まずWebで測ってみる",
  text: "登録はいりません。答えは送信しません。iPhone 以外でも使えます。",
  /* ページのいちばん下の App Store のボタンの下の、1つのリンク */
  bottomLink: "Webのセルフチェックを見る",
};

export default function KizukiPage() {
  const jsonLd = {
    "@context": "https://schema.org", "@type": "MobileApplication", name: KIZUKI_APP.name,
    operatingSystem: KIZUKI_APP.os, applicationCategory: "HealthApplication", description: DESCRIPTION,
    url: `${SITE_URL}${KIZUKI_PATH}`, downloadUrl: KIZUKI_APP.canonicalStoreUrl, installUrl: KIZUKI_APP.canonicalStoreUrl,
    offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
  };

  return (
    <div className="platform app-landing kizuki-landing" data-yougo-skip>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="p-container"><Breadcrumb currentPath={KIZUKI_PATH} items={[{ href: "/", label: "トップ" }, { label: KIZUKI_APP.name }]} /></div>

      <section className="p-hero" aria-labelledby="kizuki-title"><div className="p-container p-hero-inner">
        <p className="p-trust-pill"><CheckIcon size={15} />無料・会員登録なし・広告なし</p>
        <h1 id="kizuki-title">なんとなく、つらい日が<br />続いている人へ。</h1>
        <p className="p-hero-copy">だれに、どう話せばいいかわからない。そんなときのための、iPhoneアプリです。「{KIZUKI_APP.name}」は、毎日のこころの調子を記録して、自分の変化をふりかえり、相談や受診のときに話すことを準備できます。</p>
        <AppStoreBadge href={KIZUKI_APP.storeUrl} appName={KIZUKI_APP.name} />
        {CHECK_PUBLISHED ? (
          <aside className="kizuki-check" aria-labelledby="kizuki-check-heading">
            <h2 id="kizuki-check-heading">{CHECK_GUIDE.title}</h2>
            <p>{CHECK_GUIDE.text}</p>
            <ul>
              {CHECK_KINDS.map((kind) => (
                <li key={kind}>
                  <Link href={PAGES[kind].path} data-check-link={`kizuki_top_${kind}` satisfies CheckLink}>{PAGES[kind].cardName}<span>{PAGES[kind].time}</span></Link>
                </li>
              ))}
            </ul>
          </aside>
        ) : null}
        <aside className="kizuki-sos" aria-labelledby="kizuki-sos-heading">
          <h2 id="kizuki-sos-heading">いま、とてもつらいとき</h2>
          <p>アプリを入れなくても、電話やSNSで話せる窓口があります。</p>
          <p><a href={MHLW_SOUDAN_URL} target="_blank" rel="noopener noreferrer">厚生労働省「まもろうよ こころ」で相談窓口を見る</a></p>
        </aside>
      </div></section>

      <section className="p-section-lg" aria-labelledby="kizuki-story-heading"><div className="p-container kizuki-story">
        <h2 id="kizuki-story-heading">作った人から</h2>
        <p>わたしは、こころの不調を「性格のせいだ」と思いこんだまま、6年を過ごしました。<br />もっと早く、自分の変化に気づけていたら。もっと早く、だれかに相談できていたら。</p>
        <p>このアプリは、当事者のひとりが「あのとき、これが欲しかった」と思うものを、形にしたものです。<br />同じことで後悔する人がひとりでも減りますように。救われますように。</p>
        <p className="kizuki-story-name"><Link href="/about">{AUTHOR_NAME}</Link></p>
        {/* 運営者の動画(data/videos.ts)。押した人にだけ、YouTube のプレーヤーを読みこむ */}
        {PAGE_VIDEOS.kizuki.map((video) => <div key={video.id} className="yt-single"><YouTubeLite id={video.id} title={video.title} thumb={video.thumb} /></div>)}
      </div></section>

      <section className="p-section p-soft-band"><div className="p-container">
        <SectionHeader title="できること" />
        <div className="p-grid p-grid-2">{features.map(([title, copy]) => <Card key={title} className="p-card-lg"><h3 className="p-card-title">{title}</h3><p className="p-card-copy">{copy}</p></Card>)}</div>
      </div></section>

      <section className="p-section"><div className="p-container">
        <SectionHeader title="大切にしていること" />
        <div className="p-grid p-grid-3">{promises.map(([title, copy]) => <Card key={title} className="p-card-lg"><h3 className="p-card-title">{title}</h3><p className="p-card-copy">{copy}</p></Card>)}</div>
      </div></section>

      <section className="p-section p-soft-band"><div className="p-container app-safety">
        <SectionHeader title="ご利用の前に" />
        <ul className="kizuki-notes">
          <li>このアプリは医療機器ではありません。病気の診断・治療・予防を目的としたものではありません。点数は診断ではありません。</li>
          <li>体やこころの状態について心配なことがあるときは、医師などの専門家にご相談ください。</li>
          <li>{KIZUKI_APP.age}の方に向けたアプリです。</li>
          <li>iPhoneだけで使えます（{KIZUKI_APP.os}）。</li>
          <li>PHQ-9とGAD-7の日本語は、英語の原版をこのアプリが訳したものです。</li>
          <li>動画を再生するときは、YouTubeに接続します。</li>
        </ul>
        <AppStoreBadge href={KIZUKI_APP.storeUrl} appName={KIZUKI_APP.name} />
        {CHECK_PUBLISHED ? <p><Link href="/check" data-check-link={"kizuki_bottom" satisfies CheckLink}>{CHECK_GUIDE.bottomLink}</Link></p> : null}
        {/* この3ページは共通のわくを通さない別の HTML(lib/kizuki/page.ts)なので、next/link ではなくふつうのリンクにする */}
        <p><a href="/kizuki/privacy">アプリのプライバシーポリシー</a> ／ <a href="/kizuki/terms">アプリの利用規約</a> ／ <a href="/kizuki/support">アプリのサポート</a></p>
        <PageDate updated={SITEMAP_STATIC_DATES[KIZUKI_PATH]} />
      </div></section>
    </div>
  );
}
