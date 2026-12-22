import type { Metadata } from "next";
import Link from "next/link";
import AppStoreBadge from "@/components/AppStoreBadge";
import StoreBar from "@/components/kizuki/StoreBar";
import Motion from "@/components/kz/Motion";
import { rise } from "@/components/kz/Parts";
import { Breadcrumb, PageDate } from "@/components/platform/Platform";
import { APP_STORE_URL, SITE_URL } from "@/lib/constants";
import { NENKIN_CRUMB } from "@/lib/entrance";
import { KIZUKI_PATH } from "@/lib/kizuki/app";
import { BEFORE_RELEASE_NOTE, NENKIN_APP } from "@/lib/nenkin-app";
import { pageMetadata } from "@/lib/seo";
import { SITEMAP_STATIC_DATES } from "@/lib/sitemap-static-dates";
import "../kizuki/kizuki.css";
import "./app.css";

/* 障害年金のアプリの紹介。2026-12-20 アプリ 1.0.8(申立書を書き上げるためのアプリ)に合わせて作り直し。
   design/site-2026-12/AppNenkin.html の形と文のまま(「ご利用の前に」の2つ目だけ、新しいポリシーの第3条・第10条に合わせた文)。
   /kizuki と同じ型・同じ部品(app/kizuki/kizuki.css・components/kizuki/StoreBar.tsx)で並べ、このページだけの形は app.css に置く。
   画面の絵は public/app/app2_*.jpg。名前・題・説明は lib/nenkin-app.ts。 */

export const metadata: Metadata = pageMetadata({ title: NENKIN_APP.title, description: NENKIN_APP.description, path: NENKIN_APP.path, absoluteTitle: true, showAppBanner: true });

const APP_FREE = "すべての機能が無料・アカウント登録不要";
const STORE_TOP = "app-store-top";
const STORE_BOTTOM = "app-store-bottom";

const STEPS = [
  {
    mark: "①", title: "通院の流れをならべる", short: "かかった病院を、順にならべます。", label: "病院をならべるだけ",
    text: "病院の名前と、通っていた時期を入れます。思い出せない所は、空のままで大丈夫です。受診していない時期も入れられます。",
    image: "byouin", alt: "病院の名前と通っていた時期を入れる画面",
  },
  {
    mark: "②", title: "期間ごとに書く", short: "質問に答えて、期間ごとの文章を作ります。", label: "質問に答えるだけ",
    text: "通院の間隔、治療と薬、仕事や学校、家でのこと、助けてもらったこと。当てはまるものを選ぶと、その期間の文章の材料がそろいます。「わからない・とばす」も選べます。",
    image: "kaku", alt: "期間ごとの質問に答える画面",
  },
  {
    mark: "③", title: "いまの生活と仕事", short: "申立書の裏面を、選んで埋めます。", label: "裏面も選ぶだけ",
    text: "着替え、食事、買い物など、日常生活のようすを4つの段階から選びます。答えられるものだけで大丈夫です。",
    image: "uramen", alt: "日常生活のようすを4段階から選ぶ画面",
  },
  {
    mark: "④", title: "確かめて印刷する", short: "できあがりを見て、PDFにして印刷します。", label: "年金事務所の様式のまま",
    text: "表面と裏面のできあがりを見てから、印刷用のPDFを作ります。用紙はA3（年金事務所の用紙と同じ）か、A4（家のプリンター向け）を選べます。",
    image: "insatsu", alt: "用紙の大きさを選んで印刷用のPDFを作る画面",
  },
] as const;

/* こまったときのために */
const HELP = [
  ["プリンターがなくても、コンビニで印刷", "PDFをコンビニのコピー機で印刷する手順を、アプリの中で案内します。コンビニの印刷サービスに登録したPDFは、そのサービスのサーバーに、決まった期間だけ置かれます。"],
  ["迷ったら、手引き", "思い出せないとき、何を書けばいいか、印刷のしかた、つらくなったとき。迷いやすい所だけを集めました。"],
  ["氏名・住所・電話番号は、入力しません", "この3つは、印刷した紙に手で書きます。アプリには入れません。"],
  ["AIを使わなくても、最後まで書けます", "AIに同意しなくても、申立書を書いて、PDFを作り、印刷できます。"],
] as const;

const NOTES = [
  "入力した内容は、端末の中に保存されます。",
  "入力した内容が外へ送られるのは、「AIに、文章につないでもらう」を押したときと、印刷用のPDFを作るときだけです。運営者のサーバーには、送った内容もPDFも保存しません。AIを使うときは、文章がAIの会社（Anthropic。うまくいかないときは OpenAI）へ送られます。くわしくは、アプリのプライバシーポリシーをご覧ください。",
  "受給できるかどうかや等級の判定、医療上の診断、申請の代行は行いません。",
  "このアプリを使っても、障害年金の受給や等級が約束されるものではありません。",
] as const;

/* アプリの画面の絵。わくは /kizuki と同じ。
   いちばん上の1枚だけ先に読みこみ、動かさずにすぐ出す(うすく出すと、表示が遅くなる)。ほかは近づいてから読みこむ */
const Screen = ({ image, alt, first = false, small = "" }: { image: string; alt: string; first?: boolean; small?: string }) => (
  <div {...(first ? { className: "kp-phone" } : { className: `kp-phone ${small} ${rise(2).className}`, style: rise(2).style })}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={`/app/app2_${image}.jpg`} alt={alt} width={600} height={1238} loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} />
  </div>
);

export default function AppPage() {
  const jsonLd = {
    "@context": "https://schema.org", "@type": "MobileApplication", name: NENKIN_APP.name,
    operatingSystem: "iOS 15.1以降", applicationCategory: "HealthApplication", description: NENKIN_APP.description,
    url: `${SITE_URL}${NENKIN_APP.path}`, downloadUrl: APP_STORE_URL, installUrl: APP_STORE_URL,
    offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
  };

  return (
    <div className="kz kz-narrow kp-page na-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <section className="kz-box kp-hero">
        {BEFORE_RELEASE_NOTE.app ? <p className="na-notice" role="note">{BEFORE_RELEASE_NOTE.app}</p> : null}
        <Breadcrumb currentPath={NENKIN_APP.path} items={[NENKIN_CRUMB, { label: "アプリ" }]} separator=" ＞ " />
        <p className="kp-pill">{APP_FREE}</p>
        <h1 {...rise(0, true)}>申立書を、<wbr />最後まで書き上げる。</h1>
        <p className="kp-lead">質問に答えていくと、病歴・就労状況等申立書ができあがります。年金事務所の様式のまま、印刷できます。</p>
        <div id={STORE_TOP} className={`kp-store ${rise(1, true).className}`} style={rise(1).style}><AppStoreBadge href={APP_STORE_URL} /></div>
        <p className="kp-name">{NENKIN_APP.name}<wbr />（ホーム画面での名前は「{NENKIN_APP.homeName}」）</p>
        <Screen image="kaku" alt="質問に答えて申立書を書く画面" first />
      </section>

      <section className="kz-band">
        <div className="kz-box">
          <h2 className={`kz-h2 ${rise().className}`}>することは、4つだけ</h2>
          <ol className="na-steps">
            {STEPS.map((step) => <li key={step.mark}><span>{step.mark}</span><div><b>{step.title}</b><p>{step.short}</p></div></li>)}
          </ol>
          <p className="na-after">とちゅうでやめても、続きから書けます。</p>
        </div>
      </section>

      {STEPS.map((step, i) => (
        <section key={step.mark} className={i % 2 === 1 ? "kz-band" : undefined}>
          <div className="kz-box">
            <p className="kp-step-label"><span>{step.mark}</span>{step.label}</p>
            <h2 className={`kz-h2 ${rise().className}`}>{step.title}</h2>
            <p className="kp-step-text">{step.text}</p>
            <Screen image={step.image} alt={step.alt} />
            {step.image === "kaku" ? (
              <div className="kz-card na-ai">
                <h3>答えを、AIが文章につなぎます</h3>
                <p>「AIに、文章につないでもらう」を押すと、選んだ答えが申立書の文章になります。AIを使わずに、自分で直して書くこともできます。</p>
                <Screen image="ai" alt="答えを文章にする画面" small="na-small" />
                <p className="na-fine">AIを使えるのは、ひと月に合計100回までです。AIが作った文章は、事実と合っているかを自分で確かめてから使ってください。</p>
              </div>
            ) : null}
          </div>
        </section>
      ))}

      <section>
        <div className="kz-box">
          <h2 className={`kz-h2 ${rise().className}`}>こまったときのために</h2>
          <ul className="kp-list">
            {HELP.map(([title, copy]) => <li key={title}><h3>{title}</h3><p>{copy}</p></li>)}
          </ul>
          <div className="na-tebiki"><Screen image="tebiki" alt="手引きの画面" small="na-small na-short" /></div>
        </div>
      </section>

      <section className="kz-band">
        <div className="kz-box kp-last">
          <h2 className={rise().className}>動ける日に、少しずつ。</h2>
          <div id={STORE_BOTTOM} className={`kp-store ${rise(1).className}`} style={rise(1).style}><AppStoreBadge href={APP_STORE_URL} /></div>
          <h3>ご利用の前に</h3>
          <ul className="kp-notes">{NOTES.map((note) => <li key={note}>{note}</li>)}</ul>
          <p className="kp-docs"><Link href="/app/privacy">アプリのプライバシーポリシー</Link> ／ <Link href="/app/terms">アプリの利用規約</Link> ／ <Link href="/support">サポート</Link></p>
          {/* 更新日は sitemap の表と同じ値を出す(ページを変えたら表の日付も直す決まりなので、表示もそれに従う) */}
          <PageDate updated={SITEMAP_STATIC_DATES[NENKIN_APP.path]} />
          <div className="na-cards">
            <div className="kz-card">
              <h2>前の版を使っていた方へ</h2>
              <p>書いていた申立書は、そのまま残っています。「記録」や「AIに相談」などの画面はなくなりましたが、内容は端末に残っていて、設定から書き出せます。</p>
            </div>
            <div className="kz-card">
              <h2>パソコンで書きたい方へ</h2>
              <p>このサイトにも、申立書を書くツールがあります。登録なしで、ブラウザのまま使えます。</p>
              <Link href="/dougu/moushitatesho">申立書のツールを開く →</Link>
            </div>
            <div className="kz-card">
              <h2>運営者のもうひとつのアプリ</h2>
              <p>こころのストレスチェック・メンタル日記。毎日のこころの調子を記録できます。</p>
              <Link href={KIZUKI_PATH}>アプリを見る →</Link>
            </div>
          </div>
        </div>
      </section>

      <StoreBar topId={STORE_TOP} bottomId={STORE_BOTTOM} href={APP_STORE_URL} lead="無料・アカウント登録不要" appName={NENKIN_APP.name} />
      <Motion />
    </div>
  );
}
