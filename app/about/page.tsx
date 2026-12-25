import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import Motion from "@/components/kz/Motion";
import { Chevron, rise, RowLink, Tick } from "@/components/kz/Parts";
import { YouTubeRow } from "@/components/YouTubeLite";
import { ABOUT_VIDEOS, VIDEO_NOTE } from "@/data/videos";
import { adSourceList, HAS_ACTIVE_ADS } from "@/lib/ads";
import { APP_STORE_URL, CONTACT_EMAIL } from "@/lib/constants";
import { NENKIN_PATH } from "@/lib/entrance";
import { YAKUSOKU } from "@/data/tanomu";
import { authorPersonJsonLd, breadcrumbJsonLd, organizationJsonLd, pageMetadata } from "@/lib/seo";
import { videoJsonLd } from "@/lib/video-jsonld";
import "./about.css";

/* 運営者情報。2026-12-18 サイト刷新 段階4: design/site-2026-12/About.html のとおり(下書きの言葉は変えない)。
   「くわしく」の3つの中の文は、刷新の前のこのページの文のまま。約束の中身も変えていない。
   運営者が「今、こころの病気である」と読める文は書かない(過去の経験として書くのはよい)。 */

/* ページの上に出す更新日。規約やポリシーの日付(SITE_LEGAL_UPDATED)とは別に動かす */
const UPDATED = "2026年12月25日";

const DESCRIPTION =
  "「こころチェック」と「障害年金申請サポート」の運営者情報です。サイトでできること、作っている理由、運営者、約束、広告についての約束、情報の位置づけ、お問い合わせ先をご案内します。";

export const metadata: Metadata = pageMetadata({
  title: "運営者情報",
  description: DESCRIPTION,
  path: "/about",
});

/* 構造化データは1ページ1つの script にまとめる(docs/seo-aio-2026-09-16-instructions.md の方針)。
   BreadcrumbList・Person・Organization を1つの @graph に入れる。
   動画は YouTube(data/videos.ts)。VideoObject は lib/video-jsonld.ts(公開の3本だけ)。 */
const { "@context": _breadcrumbContext, ...breadcrumb } = breadcrumbJsonLd([
  { name: "トップ", path: "/" },
  { name: "運営者情報", path: "/about" },
]);

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [breadcrumb, authorPersonJsonLd, organizationJsonLd, ...ABOUT_VIDEOS.flatMap(videoJsonLd)],
};

const PROMISES = [
  "すべて無料で、アカウント登録なしで使えます。",
  "セルフチェックの答えと点数は、外部サイトへ送信しません。",
  "広告は、広告だと分かる表示をつけて、本文と分けて置きます。無料の公的な窓口を、広告より先に案内します。",
  "不安をあおって、相談や契約へ誘導しません。",
];

/* 「くわしく」の1行。押すと、その下に全文が開く(JavaScript は使わない) */
const Fold = ({ id, title, note, children }: { id?: string; title: string; note: string; children: ReactNode }) => (
  <details id={id}>
    <summary><span><h3>{title}</h3><small>{note}</small></span><Chevron /></summary>
    <div className="ab-fold-body">{children}</div>
  </details>
);

export default function AboutPage() {
  return (
    <div className="kz kz-narrow ab-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <section className="kz-box kz-entry">
        <h1 {...rise(0, true)}>運営者情報</h1>
        <p className="ab-date">最終更新日：{UPDATED}</p>
        <h2 className={`kz-h2-plain kz-choose ${rise(1, true).className}`} style={rise(1).style}>このサイトでできること</h2>
        <div className="kz-stack">
          <RowLink href="/" title="こころチェック" note="ストレス・うつ・不安のセルフチェックと、相談・受診の案内" i={2} now />
          <RowLink href={NENKIN_PATH} title="障害年金申請サポート" note="障害年金を自分で申請するための、手順とツール" i={3} now />
        </div>
      </section>

      <section className="kz-band">
        <div className="kz-box">
          <h2 className={`kz-h2 ${rise().className}`}>なぜ作っているか</h2>
          <p className="ab-why">運営者は、自分の不調を「性格のせい」だと思いこみ、気づくのが遅れました。同じ回り道をする人を、ひとりでも減らしたい。早く気づいて、早く相談し、回復してほしい。</p>
          <p>障害年金は、病気や障害で生活が難しくなったときに支えとなる制度です。知っていたかどうか情報は大切です。必要としている人が、必要な情報にたどり着けるように作っています。</p>
          <h3 className="kz-h2-plain kz-choose">動画で、経験を話しています</h3>
          {/* 運営者の動画(data/videos.ts)。押した人にだけ、YouTube のプレーヤーを読みこむ */}
          <div className="kz-stack">
            {ABOUT_VIDEOS.map((video, i) => (
              <div key={video.id} {...rise(i + 2)}><YouTubeRow {...video} /></div>
            ))}
          </div>
          <p className="kz-note ab-videos-note">{VIDEO_NOTE}</p>
        </div>
      </section>

      <section className="kz-box">
        <h2 className={`kz-h2 ${rise().className}`}>運営者</h2>
        <div className={`kz-card ab-card ${rise(1).className}`} style={rise(1).style}>
          <p className="ab-name">あずま たいすけ</p>
          <p>サイトの企画・編集・開発・運営を行ってます。1人でも多くの人が健康でいれますように</p>
        </div>
        <h2 className={`kz-h2 ab-promise ${rise(2).className}`} style={rise(2).style}>約束</h2>
        <ul className="kz-checks ab-checks">
          {PROMISES.map((text) => <li key={text}><Tick /><span>{text}</span></li>)}
        </ul>
      </section>

      <section className="kz-band">
        <div className="kz-box ab-more">
          <h2 className={`kz-h2 ${rise().className}`}>くわしく</h2>
          <div className="ab-folds">
            <Fold id="ad-promises" title="運営のしかたと、広告についての約束" note="約束の全文">
              {/* 収益源の列挙だけを lib/ads.ts のフラグで出し分ける。続く約束6項目は、未導入のうちから掲げておくことに意味があるので常時表示する。 */}
              <p>
                このサイトは、広告収入によって
                {HAS_ACTIVE_ADS ? "運営しています" : "運営することを予定しています"}。具体的には、{adSourceList("about")}です。
              </p>
              <p>読んでくださる方の利益を、広告主の利益より先に置きます。そのために、次のことを守ります。</p>
              <ul>
                <li>記事はすべて無料で、会員登録もなく読めるようにします。</li>
                <li>広告は、広告だと分かる表示をつけて、本文と分けて置きます。無料の公的な窓口を、広告より先に案内します。</li>
                <li>掲載料の額によって、掲載の順序や、記事の内容を変えません。</li>
                <li>
                  不安をあおって相談や契約へ誘導しません。「必ず受給できる」といった表現の広告は掲載しません。
                </li>
                <li>
                  障害年金の記事の下から、「部分的に社労士に頼む」というカードが出ることがあります。載せているのは、一部だけの業務と料金を公式のページに書いている事務所と、ココナラの出品です。当サイトで見つけたものだけで、すべてではありません。
                </li>
                <li>
                  この一覧は、おすすめや保証ではありません。並び順は、開くたびに変わります。仕事の質や結果は、当サイトでは保証できません。{YAKUSOKU.shikaku()}
                </li>
                <li>
                  {YAKUSOKU.okane}依頼、契約、支払いは、ご自身と事務所や出品者のあいだで行います。当サイトは間に入りません。{YAKUSOKU.aida}閲覧された方の個人情報を、事務所や出品者へ渡しません。
                </li>
                <li>
                  載せている先は、カードの中で見られます。月に1回、リンクと料金の記載を確かめます。業務や料金の記載がなくなった先、ページが開けなくなった先は、一覧から外します。
                </li>
                <li>記事に何を書くかは、広告主から独立して決めます。</li>
              </ul>
              <p>
                掲載の条件は「<Link href="/ads">広告掲載について</Link>」に、情報の取扱いは「<Link href="/privacy">プライバシーポリシー</Link>」に定めています。
              </p>
            </Fold>
            <Fold title="情報の位置づけ" note="診断や、受給の判断を行うものではありません">
              <p>
                このサイトの内容は一般的な情報提供であり、医療上の診断や、障害年金の受給可否・等級の判断を行うものではありません。審査は日本年金機構が行い、結果は個々の状況と提出書類によって異なります。個別の判断が必要な場合は、主治医、年金事務所、社会保険労務士にご相談ください。制度の正式な情報は、日本年金機構のホームページと年金事務所でご確認ください。
              </p>
              {/* 「情報の作り方」の章から移した1文(2026-12-18)。作り方の全文は /quality */}
              <p>医師や社会保険労務士による監修は受けていません。</p>
            </Fold>
            <Fold title="iPhoneアプリ版について" note="利用規約とプライバシーポリシー">
              <p>
                病歴・就労状況等申立書を、質問に答えながら書き上げて印刷するための iPhone アプリも提供しています。入力した内容は端末の中に保存されます。外へ送られるのは、「AIに、文章につないでもらう」を押したときと、印刷用のPDFを作るときだけです。サイトとは別に、<Link href="/app/terms">iPhoneアプリ版の利用規約</Link>と<Link href="/app/privacy">プライバシーポリシー</Link>を定めています。
              </p>
              <p>
                App Store:{" "}
                <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer external">
                  iPhoneアプリ版のページ
                </a>
              </p>
            </Fold>
          </div>
          <div className={`kz-card ab-contact ${rise(1).className}`} style={rise(1).style}>
            <h2 className="kz-h2-plain">お問い合わせ</h2>
            <p>記事の誤りのご指摘、掲載のご相談、アプリの使い方のご質問は、メールでお送りください。<br />返信に数日いただくことがあります。</p>
            <a className="kz-go" href={`mailto:${CONTACT_EMAIL}`}>メールを送る →</a>
          </div>
        </div>
      </section>
      <Motion />
    </div>
  );
}
