import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { AdCard, AdFrame, AdOnlineShinryou, AdTop } from "@/components/ads/A8";
import { PageDate } from "@/components/platform/Platform";
import SosContacts from "@/components/SosContacts";
import { Fold, NOTE, Right, TsPage } from "@/components/tsuin/Parts";
import "@/components/tsuin/lp.css";
import { CONTACTS_YOUNG } from "@/data/check/texts";
import { SOUDAN } from "@/data/soudan/texts";
import { SITE_URL } from "@/lib/constants";
import { NENKIN_PATH, TOP_ROOT, TSUIN_NAME } from "@/lib/entrance";
import { KIZUKI_PATH } from "@/lib/kizuki/app";
import { ABOUT_PUBLISHER_ID, breadcrumbJsonLd, faqJsonLd, pageMetadata } from "@/lib/seo";
import { SITEMAP_STATIC_DATES } from "@/lib/sitemap-static-dates";
import { TSUIN_PATH } from "@/lib/tsuin";
import "./soudan.css";

/* チェックのあと、相談に進めずにいる人向けのLP(2026-12-27)。文と順番は、運営者の見本のまま(1字も変えない)。
   形は /tsuin のLPと同じ部品(components/tsuin/)。動きは CSS だけで、JavaScript が動かなくても、全部読める。
   広告は2か所だけ(#online の4つと、#jushin-online の1つ)。どちらも「今すぐ話せる場所」と、無料の窓口より下に置く。
   ほかのページから飛んでくる名前: #sos(頭の「SOS」)・#sos-young・#soudan・#jushin */
const PATH = "/soudan";
const UPDATED = SITEMAP_STATIC_DATES[PATH];
/* 24時間子供SOSダイヤル。番号は、連絡先の一覧と同じ元から出す */
const KODOMO = CONTACTS_YOUNG[1];

export const metadata: Metadata = pageMetadata({ title: SOUDAN.title, description: SOUDAN.description, path: PATH, absoluteTitle: true });

/* 「相談する前引っかかること」。同じ配列から、FAQPage の構造化データも作る */
const FAQ: { q: string; a: string[]; young?: boolean }[] = [
  { q: "相談しても、何も変わらないのでは", a: ["たしかに相談しても、上司や家族がその場で変わるわけではありません。", "ただ、自分が選べる道の数が変わります。休む。病院に行く。働き方を変えてもらう。ひとりで考えていると見えなかった道が、人に話すことで出てきます。", "職場に不調を相談した人を調べた調査では、およそ8割が、仕事を減らしてもらう、受診をすすめられるなど何かしらの支えを受けていました。", "「どうせ変わらない」と思うのは、それだけ長く我慢してきたからでしょう。"] },
  { q: "会社に、知られるのでは", a: ["会社の外にある窓口は会社を通りません。名前を言わずに話せる所もあります。", "会社の健康相談や面談は、どこまで会社に伝わるかが会社ごとに違います。申し込む前に、だれに伝わるのかを聞いてかまいません。"] },
  { q: "この程度で、相談していいのか", a: ["点数が高かっただけかもしれない。もっと大変な人がいる。そう考えて後回しにする人が多いです。", "無料の窓口は「相談するほどなのか分からない」という話を、そのまま聞いてくれる場所です。病名もはっきりした理由もいりません。"] },
  { q: "前に相談して、いやな思いをした", a: ["「気のせいじゃない？」と言われた。たらい回しにされた。一度そういう目にあうと、もう話す気にはなれないものです。", "合わなかったのはその窓口やその人です。あなたの話し方のせいではありません。相談先は、合う所が見つかるまで変えてかまいません。"] },
  { q: "電話が、つながらなかった", a: ["夜や休みの日は電話が集中して、つながりにくくなります。あなたが後回しにされたわけではありません。", "時間をずらすか、文字で相談できる窓口を使ってみてください。メールなら24時間受け付けている所もあります。"] },
  { q: "何を話せばいいか、分からない", a: ["まとまっていなくて大丈夫です。何から話せばいいか分からない、というところから始めてかまいません。相談員はそこから聞くことに慣れています。", "チェックを受けた方は、点数を伝えるだけでも話のきっかけになります。"] },
  { q: "親や家族に、知られたくない", a: ["名前を言わなくても話せる窓口があります。相談したことが家族に知らされることは、命に関わる場合をのぞいて基本的にありません。"], young: true },
];

const JUSHIN: { q: string; a: string[] }[] = [
  { q: "何科に行けばいいですか", a: ["「精神科」「精神神経科」は、こころの病気を専門に診る医療機関です。心療内科でも診てくれる所がありますが、一部の病気しか診ない所もあります。"] },
  { q: "何を持っていきますか", a: ["マイナ保険証（マイナンバーカード）か資格確認書、お薬手帳、あれば紹介状。"] },
  { q: "当日は何をしますか", a: ["受付で問診票に記入します。診察では、症状やこれまでの経過を聞かれます。必要に応じて検査があります。"] },
];

const HOKANI = [
  { href: "/check", title: "まだ測っていない方へ", note: "ストレス、うつ、不安を数字で確かめる。無料・登録なし" },
  { href: KIZUKI_PATH, title: "2週間ごとの変化を、記録する", note: "無料のiPhoneアプリ" },
  { href: NENKIN_PATH, title: "通院が続いて、働けない状態が長いとき", note: "障害年金という制度があります" },
];

const bare = ({ "@context": _context, ...rest }: Record<string, unknown>) => rest;
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}${PATH}#webpage`,
      url: `${SITE_URL}${PATH}`,
      name: SOUDAN.title,
      description: SOUDAN.description,
      inLanguage: "ja",
      isAccessibleForFree: true,
      dateModified: UPDATED,
      publisher: { "@id": ABOUT_PUBLISHER_ID },
    },
    bare(breadcrumbJsonLd([TOP_ROOT, { name: SOUDAN.name, path: PATH }])),
    bare(faqJsonLd(FAQ.map((item) => ({ question: item.q, answer: item.a.join("") })))),
  ],
};

/* 外のサイトへのリンク(広告は AdCard) */
const Ext = ({ href, className, children }: { href: string; className?: string; children: ReactNode }) => <a className={className} href={href} rel="noopener">{children}</a>;
const Tel = ({ tel, big = false }: { tel: string; big?: boolean }) => <a className={`ts-sf sd-tel${big ? " is-24" : ""}`} href={`tel:${tel.replaceAll("-", "")}`}>{tel}</a>;
const Dots = ({ list }: { list: string[] }) => <ul className="sd-dots">{list.map((item) => <li key={item}>{item}</li>)}</ul>;

export default function Page() {
  return (
    <TsPage jsonLd={jsonLd} lp className="sd ad-lp">
      <section className="lp-top ad-lp-top">
        <AdTop />
        <p className="ts-label lp-e1">チェックの結果が気になった方</p>
        <h1 className="lp-e2">「相談しても、何も変わらない」と思っているあなた</h1>
        <p className="lp-e3">目安より悪かった。でも話したところで仕事も家のことも変わらない。そう思ってそのままにしている人はとても多いです。</p>
        <p className="lp-e4">このページで、実際に相談すると何が起きるのか、そして、会社や学校を通さずに無料で話せる場所をまとめました。</p>
        <a className="ts-button lp-e5" href="#soudan">無料で話せる場所を見る</a>
        <a className="lp-jump sd-tsurai" href="#sos">今どうしようもないほど辛いときは、こちら</a>
      </section>

      <section className="lp-rv lp-12" aria-labelledby="hikkakaru">
        <h2 id="hikkakaru">相談する前引っかかること</h2>
        <p className="lp-s lp-muted">自分に近いものを見てみてください。</p>
        <div className="ts-folds">
          {FAQ.map((item, i) => (
            <Fold key={item.q} open={i === 0} q={item.q} a={item.a}>
              {item.young ? <a href="#sos-young">18歳までの方の相談先</a> : null}
            </Fold>
          ))}
        </div>
      </section>

      <SosContacts className="sd-sos">
        <Ext className="sd-row" href="https://www.mhlw.go.jp/mamorouyokokoro/soudan/sns/index.html">
          <span><b>文字でやりとりする</b><small>電話も、会って話すのも苦手なとき。SNSやチャットの相談（無料）</small></span><Right />
        </Ext>
      </SosContacts>

      {/* 電話番号のある行は、遅れて出さない(components/motion/motion.css)。だから、動きは節ではなく行に付ける */}
      <section className="lp-12" aria-labelledby="genin">
        <h2 id="genin" className="lp-rv">原因が、はっきりしている方へ</h2>
        <p className="lp-rv">つらさの原因が分かっているなら、そのことを専門に聞いてくれる窓口があります。どれも無料です。</p>
        <ul className="sd-genin">
          <li className="lp-rv">
            <p className="ts-label">職場のこと（パワハラ、いじめ、嫌がらせ）</p>
            <b>総合労働相談コーナー</b>
            <p>各地の労働局や労働基準監督署にある国の窓口です。予約はいりません。電話でも、会っても相談できます。会社とのあいだに入ってもらう制度も、ここで案内してもらえます。開いているのは平日の昼間です。</p>
            <Ext className="sd-go" href="https://www.mhlw.go.jp/general/seido/chihou/kaiketu/soudan.html">近くのコーナーをさがす</Ext>
          </li>
          <li>
            <p className="ts-label">家庭や恋人のこと（モラハラ、DV）</p>
            <b>DV相談プラス</b>
            <Tel tel="0120-279-889" />
            <p>電話は24時間、チャットは12時から22時まで。殴られていなくても、言葉や態度で追いつめられている場合も相談できます。男性も使えます。</p>
            <p className="sd-note">スマホを見られる心配があるときは、見たあとに履歴を消してください。</p>
            <Ext className="sd-go" href="https://soudanplus.jp/">チャットで相談する</Ext>
          </li>
          <li>
            <p className="ts-label">学校のこと（いじめ）</p>
            <b>{KODOMO.name}</b>
            <Tel tel={KODOMO.tel} />
            <p>24時間いつでもかけられます。子ども本人も、保護者も相談できます。</p>
          </li>
        </ul>
        <p className="lp-s lp-rv">眠れない、涙が出るといった不調が先に出て、原因にはあとから気づく人も少なくありません。どれに当たるのか分からなくても大丈夫です。下の窓口でそのまま話せます。</p>
      </section>

      <section id="soudan" className="lp-12" aria-labelledby="soudan-title">
        <h2 id="soudan-title" className="lp-rv">無料で話せる場所</h2>
        <p className="lp-rv">病院に行くほどなのか自分では分からない。そういうときに、まず聞いてもらえる場所です。立場に近いものを選んでください。</p>
        <div id="soudan-hataraku" className="ts-card sd-place">
          <p className="ts-label">働いている方</p>
          <h3>働く人の「こころの耳」相談</h3>
          <p>厚生労働省の事業として開かれている、働く人のための窓口です。会社を通さずに、名前を言わずに話せます。</p>
          <Tel big tel="0120-565-455" />
          <Dots list={["電話とSNS：平日17時〜22時、土日10時〜16時", "メール：24時間受付。1週間以内に返信が届きます", "無料。家族からの相談もできます", "祝日と12月29日〜1月3日は休み"]} />
          <p className="lp-muted">パワハラに当たるかどうかの判断や、病気の診断はしてもらえません。気持ちや体調のことを聞いてもらう場所です。</p>
          <Ext className="sd-line" href="https://kokoro.mhlw.go.jp/soudan/">こころの耳の相談窓口を開く</Ext>
        </div>
        <div id="soudan-gakkou" className="lp-rv ts-card sd-place">
          <p className="ts-label">学生の方</p>
          <h3>学校の学生相談室</h3>
          <Dots list={["無料です", "相談員と1対1で話します", "「精神科に行くほどなのか分からない」という相談で大丈夫です"]} />
          <p>多くの学生相談室では、相談の内容も来たこと自体も外には伝わりません。ただし命に関わる場合は例外です。</p>
          <p className="lp-muted">中学・高校の方は、保健室の先生やスクールカウンセラーに話せます。</p>
        </div>
        <div id="soudan-center" className="lp-rv ts-card sd-place">
          <p className="ts-label">どなたでも（働いていない方、休んでいる方も）</p>
          <h3>地域の精神保健福祉センター</h3>
          <Dots list={["都道府県と政令指定都市にある、公的な相談の場所です", "相談は無料です", "「病院に行ったほうがいいのか分からない」という相談もできます"]} />
          <p className="lp-muted">多くは予約制で、受付は平日の昼間です。</p>
          <Ext className="sd-line" href="https://www.zmhwc.jp/centerlist.html">お住まいの地域のセンターをさがす</Ext>
        </div>
      </section>

      <section id="online" className="lp-rv lp-12" aria-labelledby="online-title">
        <h2 id="online-title">同じ人と、続けて話したい方へ</h2>
        <p>無料の窓口は、かけるたびに違う人が出ることが多く、1回の時間も短めです。</p>
        <p>同じ人に何度か続けて聞いてほしい。夜や休みの日に家から話したい。そういう方には、お金はかかりますが、オンラインカウンセリングという方法があります。</p>
        <Dots list={["スマホやパソコンのビデオ通話などで話します", "病院ではないので、診断や薬は出ません", "先に予約して、決めた時間に話します"]} />
        <a className="sd-back" href="#soudan">無料の窓口を、もう一度見る</a>
        <AdFrame title="有料のオンライン相談">
          <AdCard sub id="kimochi" name="毎月、同じ相手と続けて話したい人に" lines={["国家資格の公認心理師だけが登録しているオンラインカウンセリングです。ニックネームのまま利用できます。", "18歳未満は使えません。18歳・19歳は保護者の同意がいります。"]} />
          <AdCard sub id="kamomile" name="カウンセリングか受診か、迷っている人に" lines={["臨床心理士や公認心理師が対応するオンラインカウンセリングです。同じサービスの中に、精神科医のオンライン診療もあります。", "未成年の人が受診するときは、保護者の同席と、本人の同意がいります。"]} />
          <AdCard sub id="uraraka" name="話すより、文字で相談したい人に" lines={["ビデオ・電話・メッセージ・対面から、話しやすい方法を選べます。匿名で相談できます。", "18歳未満の人は、親権者の同意がいります。"]} />
          <AdCard sub id="mindbuddy" name="考え方のくせに、取り組んでみたい人に" lines={["認知行動療法を中心にしたオンラインカウンセリングです。公認心理師や臨床心理士とビデオ通話で話し、合間の時間はAIが相談や練習を支えます。7日間の無料体験があります。", "病院ではないので、診断や治療は行いません。通院中の人は、先に主治医に確かめてください。未成年の人が使えるかどうかは、申し込む前に公式の案内で確かめてください。"]} />
        </AdFrame>
      </section>

      <section id="jushin" className="lp-rv lp-12" aria-labelledby="jushin-title">
        <h2 id="jushin-title">病院に行くか、迷っている方へ</h2>
        <p>つらい状態が2週間ほど続いているなら、病院で相談してよい目安です。</p>
        <p>行くほどなのか。薬が怖い。予約が取れない。そうした迷いは、別のページにまとめています。</p>
        <Link className="ts-button" href={TSUIN_PATH}>{TSUIN_NAME}</Link>
        <h3 id="jushin-byouin" className="sd-h3">病院の探し方</h3>
        <p className="lp-s">厚生労働省の検索サイト「医療情報ネット（ナビイ）」で、地域と診療科からさがせます。診療科は「精神科」「心療内科」でさがします。</p>
        <p className="lp-s">上の学生相談室や精神保健福祉センターも、地域の病院の事情を知っています。</p>
        <Ext className="sd-navii" href="https://www.iryou.teikyouseido.mhlw.go.jp/">ナビイを開く</Ext>
        <div id="jushin-faq" className="ts-folds">
          {JUSHIN.map((item) => <Fold key={item.q} q={item.q} a={item.a} />)}
        </div>
        <AdOnlineShinryou id="jushin-online" doko="上の「今すぐ話せる場所」" />
      </section>

      <section className="lp-rv lp-12" aria-labelledby="hokani">
        <h2 id="hokani">ほかに、できること</h2>
        <ul className="sd-hokani">
          {HOKANI.map((row) => <li key={row.href}><Link className="sd-row" href={row.href}><span><b>{row.title}</b><small>{row.note}</small></span><Right /></Link></li>)}
        </ul>
      </section>

      <footer className="ts-foot">
        <p>出典：<Ext href="https://rc.persol-group.co.jp/thinktank/thinktank-column/202502250001/">パーソル総合研究所「若手従業員のメンタルヘルス不調についての定量調査」</Ext>、<Ext href="https://kokoro.mhlw.go.jp/soudan/">厚生労働省「こころの耳」</Ext>、<Ext href="https://www.mhlw.go.jp/kokoro/youth/">厚生労働省「こころもメンテしよう」</Ext></p>
        <p>{NOTE}</p>
        <PageDate updated={UPDATED} />
      </footer>
    </TsPage>
  );
}
