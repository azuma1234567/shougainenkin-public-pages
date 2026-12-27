import type { Metadata } from "next";
import Link from "next/link";
import Motion from "@/components/kz/Motion";
import { Breakable, EndBox, RowLink, rise, Shield, StepCard, Tick } from "@/components/kz/Parts";
import VideoCard from "@/components/kz/VideoCard";
import { OG, PAGES } from "@/data/check/texts";
import { VIDEO_CARDS } from "@/data/videos";
import { CHECK_KINDS } from "@/lib/check";
import { checkMetadata } from "@/lib/check-seo";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { NENKIN_PATH } from "@/lib/entrance";
import { KIZUKI_PATH } from "@/lib/kizuki/app";
import { ABOUT_PUBLISHER_ID, organizationJsonLd } from "@/lib/seo";

/* トップ = こころチェックの入口(2026-12-18 サイト刷新。design/site-2026-12/Top.html)。
   「早く気づいて、相談し、受診して、回復する」ためのページ。言葉は下書きのまま(1字も変えない)。
   前のトップの障害年金の中身は、障害年金の入口(/shougainenkin)へ移した。ここからは、いちばん下の枠だけでつなぐ。 */

/* 題名と説明文(2026-12-18 運営者が決めたもの)。題名は「ストレスチェック」を区切らずに入れる。 */
const TITLE = "無料ストレスチェック・うつ・不安のセルフチェック｜こころチェック";
const DESCRIPTION = "眠れない、前は楽しかったことが楽しくない。そんな日が続いていたら、まず数字で確かめてみませんか。ストレス・うつ・不安を、1つ約1〜4分で測れます。無料・アカウント登録不要。無料で相談できる場所と、受診の準備も案内します。点数は診断ではありません。";

/* SNS で共有したときの絵は、セルフチェックの入口(/check)と同じもの。
   サイト共通の絵(app/opengraph-image.tsx)は障害年金のものなので、ここで上書きする。 */
export const metadata: Metadata = checkMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: "/",
  image: { url: "/check/opengraph-image", width: 1200, height: 630, alt: OG.alt },
});

const SIGNS = [
  "眠れない。または、寝ても疲れがとれない",
  "前は楽しかったことが、楽しくない",
  "集中できず、ミスがふえた",
  "理由もなく、いらいらする",
  "「自分はだめだ」と思うことがふえた",
];

/* 測ったあとの3つの段階。行き先は、チェックの入口 → 相談の所 → はじめて病院に行く人のLP */
const STEPS = [
  { href: "/check", feel: "「最近、なんとなく調子が悪い」", title: "いまの状態を測る", text: "質問に答えると、いまのこころの状態が数字で分かります。", go: "チェックするツールをえらぶ" },
  { href: "/soudan#soudan", feel: "「病院に行くほどなのか、分からない」", title: "まず、無料で相談する", text: "電話・SNS・窓口。無料で相談できる場所をまとめています。", go: "相談先を見る" },
  { href: "/tsuin", feel: "「病院に行くのは、気が重い」", title: "受診の準備をする", text: "行く前に引っかかることと、はじめての日の流れ。行く前の不安をへらします。", go: "準備を見る" },
];

export default function HomePage() {
  /* WebSite と Organization を1つの @graph で結ぶ(docs/seo-2026-09-08-instructions.md §2)。
     script は1つだけにする。名前はサイト刷新でも変えない。 */
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        description: DESCRIPTION,
        inLanguage: "ja",
        publisher: { "@id": ABOUT_PUBLISHER_ID },
      },
      organizationJsonLd,
    ],
  };

  return (
    <div className="kz kz-narrow" data-yougo-skip="">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Motion />

      <section>
        <div className="kz-box top-hero">
          <p className="top-wish">あなたが健康でありますように...</p>
          <h1 {...rise(0, true)}><Breakable text="セルフチェックであなたの精神状態を" at="セルフチェックで" /></h1>
          <p className="top-lead">早く気づいて、早く相談する。それが、回復へのいちばんの近道です。</p>
          <div className={`top-start ${rise(1, true).className}`} style={rise(1, true).style}>
            <Link className="kz-button" href="/check">セルフチェックをはじめる</Link>
          </div>
          <p className="top-terms">無料・アカウント登録不要・2〜4分</p>
        </div>
      </section>

      <section className="kz-band">
        <div className="kz-box">
          <h2 className={`kz-h2 ${rise().className}`}>こんなこと、続いていませんか</h2>
          <ul className="kz-checks top-signs">
            {SIGNS.map((sign) => <li key={sign}><Tick /><span>{sign}</span></li>)}
          </ul>
          <p className="top-signs-after">それは、性格のせいではないかもしれません。自分を責める前に、まず数字で確かめてみませんか。</p>
        </div>
      </section>

      <section>
        <div className="kz-box">
          <h2 className={`kz-h2 ${rise().className}`}>ずっと勘違いしてました。</h2>
          <p className="kz-muted top-story">このサイトの運営者は、自分の性格が変わったのだと思っていました。でも、原因は別の所にありました。</p>
          <VideoCard video={VIDEO_CARDS.top} i={1} />
        </div>
      </section>

      <section className="kz-band">
        <div className="kz-box">
          <h2 className={`kz-h2 ${rise().className}`}>3つのチェックから、えらぶ</h2>
          <p className="kz-muted top-sub">迷ったら、ストレスチェックから始めてください。</p>
          <div className="kz-stack">
            {CHECK_KINDS.slice(0, 3).map((kind, i) => (
              <RowLink key={kind} href={PAGES[kind].path} mark={<span className={`kz-dot kz-dot-${kind}`} aria-hidden="true" />} title={PAGES[kind].cardName} note={PAGES[kind].time} i={i + 1} />
            ))}
          </div>
          <div className={`kz-trust top-trust ${rise(4).className}`} style={rise(4).style}>
            <Shield />
            <span><b>医療や行政の現場で使われている質問票です。</b><br />厚生労働省、米国精神医学会、英国NHSなど。<Link href="/check#trust">質問票の信頼性を見る →</Link></span>
          </div>
          <p className="kz-note top-note">医療機関が運営しているサイトではありません。点数は診断ではありません。</p>
        </div>
      </section>

      <section>
        <div className="kz-box">
          <h2 className={`kz-h2 ${rise().className}`}>測ったあとできること</h2>
          <p className="kz-muted top-sub">いま、どれに近いですか</p>
          <div className="kz-stack">
            {STEPS.map((step, i) => <StepCard key={step.href} n={i + 1} i={i + 1} {...step} />)}
          </div>
        </div>
      </section>

      <section>
        <div className="kz-box top-end">
          <EndBox title="記録を続けたい方へ" text="無料のiPhoneアプリ「こころのストレスチェック・メンタル日記」なら、結果が残り、2週間後に測り直して変化を見られます。" href={KIZUKI_PATH} go="アプリを見る" />
          <EndBox plain title="治療を続けても、働けない状態が長く続いているとき" text="生活を支える「障害年金」という制度があります。申請の手順は、別のページにまとめています。" href={NENKIN_PATH} go="障害年金申請サポートへ" i={2} />
        </div>
      </section>
    </div>
  );
}
