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

/* 運営者のもうひとつのアプリの紹介ページ。手本は app/app/page.tsx。
   書いてよいのは、App Store にいま出ている版の説明にある事実だけ(名前・年齢・OS・リンクは lib/kizuki/app.ts)。
   /kizuki/support・privacy・terms と違い、サイトの共通のわくを通すのでアクセス解析が動く。
   障害年金の話ではないページなので、用語辞典の自動リンクは止める(data-yougo-skip)。 */

const TITLE = `${KIZUKI_APP.name}｜無料のiPhoneアプリ`;
const DESCRIPTION =
  "なんとなくつらい日が続いている人のための、無料のiPhoneアプリ。1日1分・5つの質問でこころの調子を記録し、14日ごとにWHO-5の点数でふりかえり、相談や受診のときに見せるまとめを作れます。会員登録なし、記録はiPhoneの中だけ。";

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: KIZUKI_PATH, absoluteTitle: true });

/* 厚生労働省「まもろうよ こころ」。電話・SNSの相談窓口の案内(2026-12-17 に公式サイトで確認)。
   電話番号や受付時間は変わるので、ここには書き写さない。 */
const MHLW_SOUDAN_URL = "https://www.mhlw.go.jp/mamorouyokokoro/";

const features = [
  ["1日1分、5つの質問", "毎日の質問は5つだけ。選んで答えるだけなので、約1分で終わります。"],
  ["14日ごとに、WHO-5の点数", "WHO-5は、世界保健機関（WHO）が公開している質問票です。14日ごとに答えると、こころの状態が100点満点の点数で出ます。"],
  ["くわしく測る（PHQ-9・GAD-7）", "もっとくわしく知りたいときは、うつの症状（PHQ-9・9問）と、不安の症状（GAD-7・7問）を数字にできます。"],
  ["医師に見せるまとめ", "困っていること、質問票の点数、よくあった症状を、1枚にまとめます。診察のときに、そのまま見せられます。"],
  ["無料で相談できる場所", "学校の相談室や、地域の精神保健福祉センターなど、無料で相談できる場所と、行く前の準備を案内します。"],
  ["受診の準備", "はじめて受診するときの流れや、費用の助けになる制度を、やさしい言葉で説明しています。"],
  ["当事者の声", "同じように悩んだ当事者の話を、短い動画で見ることができます。"],
  ["つらいときの連絡先", "どの画面からでも、すぐに連絡先を開けます。"],
] as const;

const promises = [
  ["記録は、iPhoneの中だけ", "記録は、あなたのiPhoneの中だけに残ります。運営者に送られることはありません。"],
  ["会員登録なし", "名前もメールアドレスも聞きません。"],
  ["無料・広告なし", "アプリは無料です。アプリの中に広告も出ません。"],
] as const;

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
        {/* この3ページは共通のわくを通さない別の HTML(lib/kizuki/page.ts)なので、next/link ではなくふつうのリンクにする */}
        <p><a href="/kizuki/privacy">アプリのプライバシーポリシー</a> ／ <a href="/kizuki/terms">アプリの利用規約</a> ／ <a href="/kizuki/support">アプリのサポート</a></p>
        <PageDate updated={SITEMAP_STATIC_DATES[KIZUKI_PATH]} />
      </div></section>
    </div>
  );
}
