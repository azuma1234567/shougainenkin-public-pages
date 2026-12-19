import type { Metadata } from "next";
import Link from "next/link";
import AppStoreBadge from "@/components/AppStoreBadge";
import StoreBar from "@/components/kizuki/StoreBar";
import Motion from "@/components/kz/Motion";
import { rise } from "@/components/kz/Parts";
import { Breadcrumb, PageDate } from "@/components/platform/Platform";
import { APP_STORE_URL, SITE_NAME, SITE_URL } from "@/lib/constants";
import { NENKIN_CRUMB } from "@/lib/entrance";
import { KIZUKI_APP, KIZUKI_PATH } from "@/lib/kizuki/app";
import { pageMetadata } from "@/lib/seo";
import { SITEMAP_STATIC_DATES } from "@/lib/sitemap-static-dates";
import "../kizuki/kizuki.css";

/* 障害年金のアプリの紹介。2026-12-19 作り直し 段階C: design/site-2026-12/AppNenkin.html の形。
   /kizuki と同じ型・同じ部品(app/kizuki/kizuki.css・components/kizuki/StoreBar.tsx)で並べる。
   機能の説明・ご利用の前に・文書へのリンクは、作り直しの前の文のまま。
   画面の絵は public/app/ の .webp(もとの .png の、枠に見える所)。 */

const TITLE = "障害年金申請サポート｜AI相談・申請ガイドアプリ";
const DESCRIPTION = "障害年金の申請準備を8つの段階で案内する無料iPhoneアプリ。AI相談、日々の記録、診察メモ、病歴・就労状況等申立書の下書きに対応。アカウント登録は不要です。";

export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/app", absoluteTitle: true, showAppBanner: true });

const APP_FREE = "すべての機能が無料・アカウント登録不要";
const STORE_TOP = "app-store-top";
const STORE_BOTTOM = "app-store-bottom";

const STEPS = [
  { label: "いまの段階が分かる", title: "申請を8段階で案内", text: "初診日の確認から結果を待つまで、いまの段階と次にすることが分かります。", image: "hitokoto-memo", alt: "日々の様子を一言で記録する画面" },
  { label: "診察で伝える", title: "診察メモを作成", text: "日々の記録から、主治医へ見せられるA4一枚のメモを作れます。", image: "shinsatsu-memo", alt: "診察メモを作成する画面" },
  { label: "書類を準備する", title: "申立書の下書き", text: "記録をもとに、病歴・就労状況等申立書の各欄に入る文章を整理できます。", image: "moushitatesho", alt: "病歴・就労状況等申立書を準備する画面" },
];

/* ほかにも、できること */
const features = [
  ["AIに相談", "診察で話しきれなかったことや日々の不安を、一言から自分のペースで整理できます。"],
  ["食い違いを確認", "診察メモ、申立書、元の記録の間で内容が食い違っていないか確認できます。"],
  ["端末内に保存", "記録と相談履歴は端末内に保存。アカウント登録もアプリ内購入もありません。"],
] as const;

/* アプリの画面の絵。わくは /kizuki と同じ。絵は、枠に見える所だけを切り出して軽くしてある。
   いちばん上の1枚だけ先に読みこみ、動かさずにすぐ出す(うすく出すと、表示が遅くなる)。ほかは近づいてから読みこむ */
const Screen = ({ image, alt, first = false }: { image: string; alt: string; first?: boolean }) => (
  <div {...(first ? { className: "kp-phone" } : { className: `kp-phone ${rise(2).className}`, style: rise(2).style })}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={`/app/screenshot-${image}.webp`} alt={alt} width={390} height={750} loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} />
  </div>
);

export default function AppPage() {
  const jsonLd = {
    "@context": "https://schema.org", "@type": "MobileApplication", name: SITE_NAME,
    operatingSystem: "iOS 15.1以降", applicationCategory: "HealthApplication", description: DESCRIPTION,
    url: `${SITE_URL}/app`, downloadUrl: APP_STORE_URL, installUrl: APP_STORE_URL,
    offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
  };

  return (
    <div className="kz kz-narrow kp-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <section className="kz-box kp-hero">
        <Breadcrumb currentPath="/app" items={[NENKIN_CRUMB, { label: "アプリ" }]} separator=" ＞ " />
        <p className="kp-pill">{APP_FREE}</p>
        <h1 {...rise(0, true)}>障害年金の申請準備を、<wbr />ひとつずつ手元で。</h1>
        <p className="kp-lead">AI相談、日々の記録、診察メモ、申立書の下書きを一つにまとめたアプリです。</p>
        <div id={STORE_TOP} className={`kp-store ${rise(1, true).className}`} style={rise(1).style}><AppStoreBadge href={APP_STORE_URL} /></div>
        <p className="kp-name">{SITE_NAME}</p>
        <Screen image="home" alt="障害年金申請サポートのホーム画面" first />
      </section>

      {STEPS.map((step, i) => (
        <section key={step.label} className={i % 2 === 0 ? "kz-band" : undefined}>
          <div className="kz-box">
            <p className="kp-step-label"><span>{i + 1}</span>{step.label}</p>
            <h2 className={`kz-h2 ${rise().className}`}>{step.title}</h2>
            <p className="kp-step-text">{step.text}</p>
            <Screen image={step.image} alt={step.alt} />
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
        <div className="kz-box kp-last">
          <h2 className={rise().className}>動ける日に、少しずつ。</h2>
          <div id={STORE_BOTTOM} className={`kp-store ${rise(1).className}`} style={rise(1).style}><AppStoreBadge href={APP_STORE_URL} /></div>
          <h3>ご利用の前に</h3>
          <p className="kp-caution">記録と相談履歴は端末内に保存されます。AI機能を使うときだけ、対象の文章が処理のために送信されます。受給可否や等級の判定、医療上の診断、申請代行は行いません。</p>
          <p className="kp-docs"><Link href="/app/privacy">アプリのプライバシーポリシー</Link> ／ <Link href="/app/terms">アプリの利用規約</Link> ／ <Link href="/support">サポート</Link></p>
          {/* 更新日は sitemap の表と同じ値を出す(ページを変えたら表の日付も直す決まりなので、表示もそれに従う) */}
          <PageDate updated={SITEMAP_STATIC_DATES["/app"]} />
          <p className="kz-card kp-other">運営者のもうひとつのアプリ：<Link href={KIZUKI_PATH}>{KIZUKI_APP.name}</Link></p>
        </div>
      </section>

      <StoreBar topId={STORE_TOP} bottomId={STORE_BOTTOM} href={APP_STORE_URL} lead="無料・アカウント登録不要" appName={SITE_NAME} />
      <Motion />
    </div>
  );
}
