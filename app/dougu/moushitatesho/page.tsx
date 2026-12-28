import type { Metadata } from "next";
import Link from "next/link";
import MoushitateshoTool from "@/components/tools/MoushitateshoTool";
import { AndroidFrame, AndroidLead, APP_CT, BrowserNote, IphoneFrame } from "@/components/tools/MoushitateshoIriguchi";
import { fillSlot, MARK_START } from "@/lib/moushitatesho-early";
import OtherTools from "@/components/tools/OtherTools";
import Motion from "@/components/kz/Motion";
import { Fold, rise, RowLink } from "@/components/kz/Parts";
import PrintOpen from "@/components/kz/PrintOpen";
import AppCta from "@/components/AppCta";
import { Breadcrumb, PageDate } from "@/components/platform/Platform";
import { STAGES } from "@/lib/moushitatesho-periods";
import { SITE_URL } from "@/lib/constants";
import { pageMetadata } from "@/lib/seo";
import { isPublishedInternalPath } from "@/lib/published-links";
import { NENKIN_CRUMB } from "@/lib/entrance";

const UPDATED = "2026-12-26";
const PATH = "/dougu/moushitatesho";
const isPublished = isPublishedInternalPath(PATH);

/* h1 は変えない約束なので、<title> だけ検索結果向けの TITLE にする(docs/claude-code-seo-2026-09-13-instructions.md 2-4) */
const H1 = "病歴・就労状況等申立書を、スマホで公式の様式にそのまま入力して印刷する";
const TITLE = "病歴・就労状況等申立書をスマホで入力して、公式様式のまま印刷する【無料・登録なし】";
const DESCRIPTION =
  "日本年金機構の様式(A3・続紙A4)に、パソコンの文字で書いた紙がそのまま出ます。手書きで清書し直す必要はありません。元号は○、年月日は数字、未記入欄は空欄のまま。入力内容はこの端末に残ります。AIを使うときだけ、その期間の答えを外部に送ります。";

/* 本文の Q&A と同じ文字列。構造化データ(FAQPage)にも使う。link は答えのあとに出す、くわしい記事へのリンク。 */
const FAQ: { q: string; a: string; link?: { href: string; label: string } }[] = [
  { q: "手書きと混ぜて出してもいいですか",
    a: "混ぜて出せます。入力していない欄は空欄のまま印刷されるので、印刷したあとにペンで書き足せます。" },
  { q: "日付の「日」が空欄のままですが、大丈夫ですか",
    a: "期間は月まで入力する作りなので、「日」は空欄のまま印刷します。書いていないことを埋めないためです。日まで書きたいときは、印刷してから手で書き足してください。" },
  { q: "続紙の番号はどうなりますか",
    a: "本紙の1〜5に続けて、続紙の左の欄に6、7…と通し番号が入ります。No. と 枚中 は、続紙があるときだけ数字が入ります(記載要領のとおり、1枚だけのときは空欄です)。" },
  { q: "入力した内容は保存されますか",
    a: "この端末のブラウザの中に残ります。AIに文章をつないでもらうときだけ、同意していただいてから、その期間の答えを外部に送ります。それ以外は、書いた内容を送りません。共用のパソコンを使うときは「この端末に残さない」を選べます。ファイルに書き出して別の端末で読み込むこともできます。" },
  { q: "スマートフォンでも印刷できますか",
    a: "家にプリンターがなくても、PDFにすればコンビニで印刷できます。印刷プレビューで用紙を「A3原寸」にしてください。iPhoneは「PDFをつくる」、続けて「PDFを保存する」を押し、「“ファイル”に保存」を選びます。Androidは「印刷画面を開く」を押し、プリンターを選ぶところでPDFとして保存します。そのPDFをコンビニの印刷サービスに登録し、店のコピー機で、A3・倍率100%で印刷してください。家庭用のプリンターでA4に分割して印刷するときは、提出できるかを年金事務所に確認してください。",
    link: { href: "/columns/moushitatesho-a4-insatsu#conv", label: "コンビニで印刷する手順と料金" } },
  { q: "パソコンでも入力できますか",
    a: "できます。パソコンのブラウザでこのページを開くと、同じ画面で入力して印刷できます。ソフトを入れる必要はありません。スマホで書いた内容は、ファイルに書き出してパソコンで読み込めます。" },
  { q: "エクセルは必要ですか",
    a: "必要ありません。日本年金機構はエクセル版の様式も配っていますが、このページはブラウザだけで入力でき、公式の様式の位置に文字を入れて印刷します。エクセルが入っていないスマホやパソコンでも使えます。",
    link: { href: "/columns/moushitatesho-a4-insatsu", label: "手書き・エクセル・入力の比べ方と、A4での印刷" } },
  { q: "様式はどこでダウンロードできますか",
    a: "日本年金機構のサイトの「病歴・就労状況等申立書を提出するとき」のページで、本紙と続紙のPDFとエクセルが配られています。このページで入力するときは、様式を自分で用意する必要はありません。印刷すると、公式の様式に文字が入った紙が出ます。" },
  { q: "用紙のサイズは何ですか",
    a: "本紙はA3、続紙はA4です。A3で出せないときは、A4に分けて印刷できます。" },
];

export const metadata: Metadata = {
  ...pageMetadata({ title: TITLE, description: DESCRIPTION, path: PATH, showAppBanner: true, appBannerArgument: "https://shougainenkin-note.net/dougu/moushitatesho" }),
  ...(!isPublished && { robots: { index: false, follow: false } }),
};

const jsonLd = [
  {
    "@context": "https://schema.org", "@type": "WebApplication",
    name: "病歴・就労状況等申立書をつくる",
    url: `${SITE_URL}${PATH}`,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Web",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
    description: DESCRIPTION,
  },
  {
    "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: FAQ.map((f) => ({
      "@type": "Question", name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  },
];

/* 「A4で印刷する・A3で印刷する」の中身。はじめの画面と、印刷の画面の両方に出す */
const PAPER = (
  <p>
    様式はA3です。原寸で出すならA3、家庭用のプリンターならA4に分割して印刷します。
    A4での出し方は <Link href="/columns/moushitatesho-a4-insatsu">申立書をA4で印刷する方法</Link> にまとめています。
  </p>
);

/* 画面は design/site-2026-12/MoushiStart.html(2026-12-19 段階E-1)。下書きに無い今の文は、消さずに近い所へ置いた。
   top・intro・about は、書きはじめたら隠れる(components/tools/MoushitateshoTool.tsx)。
   入口は、開いた端末で出し分ける(2026-12-26。lib/iriguchi.ts)。HTML の本文は、どの端末でも同じ1つ(いつもの形)。
   iPhone 用・Android 用の中身は、画面を描く前のスクリプト(early)だけが持つ。 */
export default async function Page() {
  /* 部品を文字の形にするだけに使う。Next は、画面の部品からの決まった読みこみを止めるので、ここで読む */
  const { renderToStaticMarkup } = await import("react-dom/server");
  const early = {
    app: fillSlot("iphone", renderToStaticMarkup(<IphoneFrame />)),
    note: fillSlot("iphone", renderToStaticMarkup(<BrowserNote />)),
    lead: fillSlot("android", renderToStaticMarkup(<AndroidLead />)),
    pc: fillSlot("android", renderToStaticMarkup(<AndroidFrame />)),
  };
  const top = (
    <>
      <script dangerouslySetInnerHTML={{ __html: MARK_START }} />
      <Breadcrumb
        items={[NENKIN_CRUMB, { href: "/shinsei", label: "申請の流れ" }, { label: "申立書をつくる" }]}
        currentPath={PATH} separator=" ＞ "
      />
      <h1 className="mt-page-h1">{H1}</h1>
    </>
  );
  const intro = (
    <>
      <h2 className={`mt-ask ${rise(0, true).className}`}>申立書を、自分で書きたい</h2>
      <p>病歴・就労状況等申立書は、発病から今までを期間に分けて書く書類です。期間の区切り方から、各期間の書き方まで、順番に進めます。</p>
      <p>スマホでもパソコンでも、ブラウザだけで入力できます。エクセルやソフトは要りません。</p>
    </>
  );
  const about = (
    <section className="kz-band">
      <div className="kz-box mt-about">
        <h2 className={rise().className}>5つの手順で進みます</h2>
        <ol className="mt-stages">
          {STAGES.map((stage, i) => <li key={stage}><b>{i + 1}</b><span>{stage}</span></li>)}
        </ol>
        <p className="mt-small">書いた内容は公式の様式に重ねて印刷できます。手書きで出すつもりの方も、期間の整理だけ使えます。</p>

        <h2 className={`kz-h2-plain ${rise(1).className}`}>印刷した紙はこう見える</h2>
        <p className="mt-small">入力すると、公式の様式のこの位置に文字が入ります。</p>
        <img className={rise(2).className} style={rise(2).style} src="/img/moushitatesho/sample-front.png" width={900} height={1272} loading="lazy"
          alt="記入済みの病歴・就労状況等申立書の表面。発病日と初診日の元号に○が付き、年月日が空欄に入っている" />
        <p className="mt-small">日本年金機構の様式（A3・続紙A4）に、パソコンの文字で記入した紙が出ます。名前や病名は架空のものです。</p>
        <p className="mt-small">
          元号は○、年月日は数字。記入していない欄は空欄のままです。<br />
          入力内容はこの端末の中に残ります。AIを使うときだけ、その期間の答えを外部に送ります。それ以外は、書いた内容を送りません。
        </p>

        <div className="mt-folds">
          <Fold title="A4で印刷する・A3で印刷する">{PAPER}</Fold>
          <Fold title="期間が5つを超えたら">
            <p>
              本紙に書けるのは5つまでです。6つ目からは公式の続紙（A4）に自動で送られ、
              左の欄に6、7…と通し番号が入ります。続紙1枚に11期間（表5・裏6）入ります。
              No. と 枚中 は、続紙があるときだけ数字が入ります。
            </p>
          </Fold>
          <Fold title="控えを取る">
            <p>
              提出する前に、同じものをもう1部印刷して手元に残してください。
              あとで年金事務所に問い合わせるときや、不服申立てをするときに、何を書いたかが分かります。
              入力した内容はファイルに書き出しておくこともできます。
            </p>
          </Fold>
          <Fold title="よくある質問">
            <dl className="mt-faq">
              {FAQ.map((f) => (
                <div key={f.q}>
                  <dt>{f.q}</dt>
                  <dd>
                    {f.a}
                    {f.link && <><br /><Link href={f.link.href}>{f.link.label}</Link></>}
                  </dd>
                </div>
              ))}
            </dl>
          </Fold>
        </div>

        <h2 className={`kz-h2-plain ${rise().className}`}>次にすること</h2>
        <div className="kz-stack">
          <RowLink i={1} href="/shinsei" title="申請の流れへ戻る" />
          <RowLink i={2} href="/app" title="スマホでは、アプリで書けます" />
        </div>
        <OtherTools current="moushitatesho" />
        <AppCta ct={APP_CT} place="tool_bottom" />
        <PageDate updated={UPDATED} />
      </div>
    </section>
  );
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Motion />
      <PrintOpen />
      <MoushitateshoTool top={top} intro={intro} about={about} paper={PAPER} early={early} />
    </>
  );
}
