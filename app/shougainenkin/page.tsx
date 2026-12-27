import type { Metadata } from "next";
import Link from "next/link";
import { PageDate } from "@/components/platform/Platform";
import YouTubeLite from "@/components/YouTubeLite";
import { Fold, Right, TsPage, type LinkTo } from "@/components/tsuin/Parts";
import "@/components/tsuin/lp.css";
import { TOOLS } from "@/data/dougu";
import { SHINSEI_STEPS } from "@/data/shinsei-steps";
import { VIDEO_CARDS, VIDEO_NOTE } from "@/data/videos";
import { SITE_URL } from "@/lib/constants";
import { NENKIN_PATH, NENKIN_ROOT, TOP_ROOT, TSUIN_NAME } from "@/lib/entrance";
import { ABOUT_PUBLISHER_ID, breadcrumbJsonLd, faqJsonLd, pageMetadata } from "@/lib/seo";
import { SITEMAP_STATIC_DATES } from "@/lib/sitemap-static-dates";
import { formatPercent, stats } from "@/lib/stats";
import { TSUIN_PATH } from "@/lib/tsuin";
import "./shougainenkin.css";

/* 障害年金の申請を検討している人向けのLP(2026-12-27)。文と順番は、運営者の見本のまま(1字も変えない)。広告の枠は置かない。
   形は /tsuin のLPと同じ部品(components/tsuin/)。動きは CSS だけで、JavaScript が動かなくても、全部読める。
   障害年金のページの頭のサイト名とパンくずは、ここへつなぐ(lib/entrance.ts)。頭の「無料のツール」の行き先が #tools。
   題と説明は、作り直す前のまま。変えるかどうかは、運営者がサーチコンソールで確かめてから決める。 */
const TITLE = "障害年金申請をサポート｜社労士に頼まず自分で申請する人の、初診日・診断書・申立書の進め方";
const DESCRIPTION = "通院していて、仕事や生活に支障が続いているときに使える障害年金。自分で申請する人のために、初診日の探し方、診断書の頼み方、申立書をスマホで作って印刷する機能、金額の計算まで、公的資料の根拠つきで案内します。";
const VIDEO = VIDEO_CARDS.nenkin;
/* 連絡先の一覧(相談・受診のページの #sos)。頭の「SOS」と同じ行き先 */
const SOS_HREF = "/soudan#sos";
/* 「更新がある」の数字。日本年金機構「障害年金業務統計(令和7年度決定分)」 */
const KOUSHIN = stats.r07["決定区分別件数"]["再認定・合計"];

export const metadata: Metadata = pageMetadata({ showAppBanner: true, title: TITLE, description: DESCRIPTION, path: NENKIN_PATH, absoluteTitle: true });

/* 「こんなところで、止まっていませんか」。同じ配列から、FAQPage の構造化データも作る */
const FAQ: { q: string; a: string[]; link?: LinkTo }[] = [
  { q: "もらうのは、甘えではないか", a: ["そう感じる人ほど限界まで我慢してきた人です。", "障害年金の条件で見られるのは、暮らしと仕事にどれだけ支障が出ているかです。"], link: { href: "/gokai/amae", label: "甘えではない理由を、くわしく読む" } },
  { q: "家族に、反対された", a: ["「そんなものをもらうのか」と言われて、申請をあきらめる人がいます。心配から出た言葉でも、言われた側は深く傷つきます。", "反対する家族の多くは、制度のことをよく知りません。年金だけで暮らせるのか、一生このままになるのではないかと不安なのです。このページの後半は、家族と一緒に読めるように書いてあります。", "申請するかどうかを決めるのは、あなたです。"] },
  { q: "だれも、教えてくれなかった", a: ["病院でも役所でも、こちらから聞かないかぎり、障害年金のことは教えてもらえないことがほとんどです。知らなかったのは、あなたのせいではありません。", "何年も前から通院している人も、今から申請できます。申請そのものに時効はありません。"] },
  { q: "書類が大変で、動けない", a: ["いちばん動けない時に、いちばん大変な書類を求められる。そう感じて当然です。これまでのことを書く書類では、つらかった時期を思い出して具合が悪くなる人もいます。", "一度にやらなくて大丈夫です。動ける日に一つずつ。書くのがつらい所は、家族や病院の相談員に手伝ってもらえます。どうしても一人で進められない所だけ、社会保険労務士に頼む道もあります。"], link: { href: "/columns/shinsei-shindoi", label: "無理のない進め方を見る" } },
  { q: "先生に、言い出せない", a: ["「お金の話をしたら、どう思われるだろう」。そう考えて、何か月も言い出せない人は少なくありません。", "障害年金の診断書を書くのは、先生のふだんの仕事のひとつです。考えていることをそのまま伝えて大丈夫です。病院に相談員（ソーシャルワーカー）がいれば、先にそちらへ話す方法もあります。"], link: { href: "/columns/shindansho-kaitekurenai", label: "診断書を書いてもらえないとき" } },
  { q: "審査が厳しくなった、と聞いた", a: ["令和6年度に、精神の障害で認められない人が増えたのは事実です。国が調べ直し、一部の人はあとから支給に変わりました。認められない決定は複数の医師が確かめる形へ、見直しも進んでいます。", "令和7年度は、新しく申請した人のおよそ9割が認められています。大事なのは、ふだんの暮らしがそのまま書類に載ることです。"] },
  { q: "働いていると、無理？", a: ["働いていること自体は、対象外の理由になりません。見られるのは、どんな支えや配慮の中で働けているかです。"], link: { href: "/gokai/hataraitetara-muri", label: "働いている人の場合を読む" } },
];

type Step = { title: string; text: string };

const RIYUU: Step[] = [
  { title: "焦って働いてまた倒れる、を止められる", text: "お金の不安から無理に働いて、また体調を崩す。その繰り返しがいちばん回復を遅らせます。決まったお金があれば、立て直す時間をつくれます。国もこの制度を、病気やけがで稼ぐ力を失った時の支えだと説明しています。" },
  { title: "支えてくれる家族の負担も、軽くなる", text: "精神の障害で受けている人の半分近くは、親と暮らしています。少しでも生活費を入れられるようになって、後ろめたさが軽くなったという人がいます。" },
  { title: "受けはじめても、やり直しがきく", text: "働きながら受けている人もいます。良くなれば終えることができ、また悪くなった時は再開を求められます。一方で、迷っている月の分はあとから戻りません。さかのぼって請求できる場合をのぞいて、受け取れるのは申請した月の翌月分からです。" },
];

const TAISHOU: Step[] = [
  { title: "その症状で、最初に病院へ行った日がある", text: "精神科でなくてもかまいません。眠れなくて行った内科でも大丈夫です。日付を思い出せなくても、調べる方法があります。" },
  { title: "年金の保険料を、ある程度納めていた", text: "免除や猶予の手続きをした期間も数えられます。20歳になる前からの病気なら、この条件はありません。思いこみであきらめる前に、年金事務所で記録を見てください。" },
  { title: "暮らしや仕事に、はっきり支障がある", text: "入院していなくても、働いていても対象になります。貯金や持ち家は調べられません。" },
];

/* 受給を終えた時から、今日へさかのぼる3つの箱。この順のまま出す。lines は、その所で改行する */
const EGAKU: { label: string; lines: string[]; text: string }[] = [
  { label: "受給を終えた時", lines: ["どんな毎日を、送っていたいですか。"], text: "どこで、だれと、何をして暮らしているか。はっきりしていなくてかまいません。" },
  { label: "受けている間", lines: ["このお金と時間で、何を立て直したいですか。"], text: "体調、生活のリズム、働く力、人とのつながり。全部でなくて大丈夫です。" },
  { label: "今日", lines: ["ひとりで抱えないために、", "話せる相手を見つけましょう。"], text: "家族だけでなく、病院の相談員や支援の窓口など。話せる相手を何人か。" },
];

const IPPO: (Step & { link?: LinkTo })[] = [
  { title: "受給を終えた時の自分を、紙に一行だけ書く", text: "きれいな文でなくてかまいません。" },
  { title: "最初に病院へ行ったのはいつか、思い出す", text: "お薬手帳や診察券が手がかりになります。", link: { href: "/nayami/shoshinbi-karute", label: "思い出し方を見る" } },
  { title: "年金事務所に、相談の予約をする", text: "無料です。書類がそろう前で大丈夫です。", link: { href: TOOLS.madoguchi.path, label: "近くの窓口をさがす" } },
];

const FREE_TOOLS: LinkTo[] = [
  { href: TOOLS.moushitatesho.path, label: "申立書をつくる" },
  { href: TOOLS.shorui.path, label: "必要書類をしらべる" },
  { href: TOOLS.mitate.path, label: "私は何級くらい？" },
  { href: TOOLS.kingaku.path, label: "もらえる金額を計算する" },
];

const TOPICS = [
  ["病気別", "うつ病、双極性障害、発達障害など", "/byoki"],
  ["状況別", "働いている、初診日が分からない、など", "/joukyou"],
  ["困りごと別", "診断書、申立書、不支給のとき", "/nayami"],
  ["お金", "いくらもらえるか、ほかの制度との関係", "/okane"],
  ["実例と数字", "ほかの人はどうだったか", "/jitsurei"],
  ["コラム", "制度と手続きの読みもの", "/columns"],
] as const;

const bare = <T extends { "@context": string }>({ "@context": _c, ...rest }: T) => rest;
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}${NENKIN_PATH}#webpage`,
      url: `${SITE_URL}${NENKIN_PATH}`,
      name: TITLE,
      description: DESCRIPTION,
      inLanguage: "ja",
      publisher: { "@id": ABOUT_PUBLISHER_ID },
    },
    bare(breadcrumbJsonLd([TOP_ROOT, NENKIN_ROOT])),
    bare(faqJsonLd(FAQ.map(({ q, a }) => ({ question: q, answer: a.join("") })))),
  ],
};

/* 番号は、緑の数字だけを左に置いて、細い横線で区切る(丸で囲まない・縦線でつながない) */
const Steps = ({ list }: { list: Step[] }) => (
  <ol className="lp-steps">
    {list.map((step, i) => (
      <li key={step.title}>
        <span className="ts-sf lp-n" aria-hidden="true">{i + 1}</span>
        <div><h3>{step.title}</h3><p>{step.text}</p></div>
      </li>
    ))}
  </ol>
);

export default function Page() {
  return (
    <TsPage jsonLd={jsonLd} lp>
      <section className="lp-top sn-top">
        <p className="ts-label lp-e1">障害年金の申請を検討中の方へ</p>
        <h1 className="lp-e2">障害年金を受給することは甘えではないです。立て直す時間を支えてくれる大切なお金です。</h1>
        <p className="lp-e3">働けない。貯金が減っていく。それでも「自分がもらっていいのか」止まってしまう。</p>
        <p className="lp-e4">このページは受けたあとの暮らしのことを中心に書きました。<br />申請する前に一つだけ考えておいてほしいことがあります。</p>
        <a className="ts-button lp-e5" href="#taishou">自分が対象か、3つだけ確かめる</a>
        <a className="lp-jump lp-e5" href="#junbi">もう準備を始めている方は、こちら</a>
      </section>

      <section className="lp-rv lp-12" aria-labelledby="tomaru">
        <h2 id="tomaru">こんなところで、止まっていませんか</h2>
        <p className="lp-s lp-muted">自分に近いものを見てみてください。</p>
        <div className="ts-folds">
          {FAQ.map((item, i) => <Fold key={item.q} open={i === 0} q={item.q} a={item.a} link={item.link} />)}
        </div>
      </section>

      <section className="lp-rv lp-16" aria-labelledby="riyuu">
        <h2 id="riyuu">受給した方がいい3つの理由</h2>
        <p>条件に当てはまるなら、我慢するより受けたほうがいい。そう言える理由が3つあります。</p>
        <Steps list={RIYUU} />
        <div className="sn-card sn-two">
          <p className="sn-small">新しく支給が決まる人のうち、心の病気や知的な障害の人</p>
          <div className="sn-dots" aria-hidden="true"><span /><span /><span /></div>
          <p className="ts-sf sn-two-n">およそ3人に2人</p>
          <p className="lp-s">特別な例ではありません。制度のまんなかにいる人たちです。</p>
        </div>
        <p className="lp-s">ただ、体調を崩してまで急ぐ必要はありません。動ける日に少しずつで大丈夫です。</p>
      </section>

      <section id="taishou" className="lp-rv lp-16" aria-labelledby="taishou-h">
        <h2 id="taishou-h">自分は対象か、3つだけ確かめる</h2>
        <p>この3つがそろっていれば、受け取れる可能性があります。</p>
        <Steps list={TAISHOU} />
        <p className="lp-s">今ぜんぶ分からなくても大丈夫です。</p>
        <div className="sn-links">
          <Link href="/hajimete">制度のことを、ゼロからくわしく読む</Link>
          <Link href={TOOLS.mitate.path}>私は何級くらい？ 目安をしらべる</Link>
        </div>
      </section>

      <section className="lp-rv lp-12" aria-labelledby="kurashi">
        <h2 id="kurashi">障害年金で暮らすと、どうなるか</h2>
        <p>良いことも、そうでないことも、先に知っておいてください。</p>
        <div className="sn-kurashi">
          <div>
            <p className="ts-label">よくなること</p>
            <p>収入がなかった暮らしに、2か月に一度、決まった日にお金が入ります。「来月どうしよう」と考えることが減ります。治療に気持ちを向けられるようになります。</p>
          </div>
          <div>
            <p className="ts-label">正直なところ</p>
            <p>金額は、2級でひと月およそ7万円から。入っていた年金によって変わります。年金だけで暮らすのは、むずかしい人が多いのが現実です。</p>
            <div className="sn-card sn-chosa">
              <p className="sn-small">精神の障害で受けている人（国の調査・2019年）</p>
              <div>
                <div><p>働いている人</p><p className="ts-sf">約3人に1人</p></div>
                <div><p>親と暮らしている人</p><p className="ts-sf">半分近く</p></div>
              </div>
            </div>
            <p>短い時間の仕事や作業所、家族の支え、ほかの制度と組み合わせて暮らしている人がたくさんいます。</p>
            <Link href={TOOLS.kingaku.path}>自分の金額を計算する</Link>
          </div>
          <div>
            <p className="ts-label">更新がある</p>
            <p>{`多くの人は1〜5年ごとに診断書を出して、審査を受け直します。令和7年度は、そのまま続いた人が${formatPercent(KOUSHIN["継続"].pct)}、止まった人は${formatPercent(KOUSHIN["支給停止"].pct)}でした。`}</p>
          </div>
        </div>
        <div className="lp-wash sn-shitte">
          <p className="ts-label">受給する前に、知っておいてほしいこと</p>
          <p>決まったお金のある暮らしに慣れると、良くなることのほうが怖くなる時があります。</p>
          <p className="lp-s">良くなれば、年金が止まるかもしれない。そう思うと、回復へ向かう足が止まってしまうのです。運営者も、受給してからこのことに気づきました。</p>
        </div>
      </section>

      <section className="lp-rv lp-12 lp-video" aria-labelledby="douga">
        <p className="ts-label">{VIDEO.label}</p>
        <h2 id="douga">{VIDEO.title}</h2>
        <YouTubeLite bare id={VIDEO.id} title={VIDEO.title} thumb={VIDEO.thumb} />
        <p className="lp-video-note">{VIDEO.text + VIDEO_NOTE}</p>
      </section>

      {/* このページで、いちばん伝えたい所。ここだけ、うすい緑の面にして、余白を広くとる(濃い緑の面にはしない) */}
      <section className="lp-rv sn-egaku" aria-labelledby="egaku">
        <p className="ts-label">申請する前に、一つだけ</p>
        <h2 id="egaku">受給する前に、受給を終えた時の自分を思いえがく</h2>
        <p>障害年金は、ゴールではありません。立て直す時間をつくるためのお金です。</p>
        <p>だからこそ受け取りはじめる前に、その先の自分を一度思いえがいておいてください。先に決めておくと、受給しているあいだの毎日が変わります。</p>
        <ol className="sn-san">
          {EGAKU.map((box, i) => (
            <li key={box.label}>
              {i > 0 ? <Arrow /> : null}
              <div className="lp-rv">
                <p className="ts-label">{box.label}</p>
                <p className="ts-sf">{box.lines.map((line, n) => <span key={line}>{n > 0 ? <br /> : null}{line}</span>)}</p>
                <p className="lp-s lp-muted">{box.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <p><b>申請する前に、一度紙に書いてみてください。うまく書けなくてかまいません。書いた紙は、迷った時に戻る場所になるでしょう。</b></p>
        <div className="sn-soete">
          <p><b>ずっと必要な人もいます。</b>病気や障害が長く続く人は、終えることを目標にしなくて大丈夫です。その場合は、受けながらどんな毎日にしたいかを思いえがいてください。</p>
          <p><b>良くなって年金が止まっても、</b>また悪くなった時は再開を求めることができます。治療のことは年金と分けて、そのまま先生に相談して大丈夫です。</p>
          <Link href="/jukyuugo/nukedasu">働きはじめると年金はどうなるか、段階ごとに見る</Link>
        </div>
        <p className="ts-sf sn-shime">「もらえるものは、もらっておけ」という声も、「甘えだ」という声も、あなたの人生の責任は取ってくれません。受けるかどうかも、その先も、自分で決めていいのです。</p>
      </section>

      <section className="lp-rv lp-ippo" aria-labelledby="ippo">
        <h2 id="ippo">今日できる、小さい一歩</h2>
        <p className="lp-s">全部やらなくて大丈夫です。できそうなものを、ひとつだけ。</p>
        <ul>{IPPO.map(({ title, text, link }) => <li key={title}><b>{title}</b><span>{text}{link ? <Link href={link.href}>{link.label}</Link> : null}</span></li>)}</ul>
        <Link className="ts-button" href="/shinsei">申請の流れを、最初から見る</Link>
      </section>

      <section id="junbi" className="lp-rv sn-junbi" aria-labelledby="junbi-h">
        <div className="sn-8">
          <h2 id="junbi-h">もう準備を始めている方へ</h2>
          <p className="lp-s lp-muted">いまの段階を選ぶと、やることが出ます。</p>
        </div>
        {/* 申請の流れ(/shinsei)と同じ8つ。名前も同じものを使い、行き先は、その段階 */}
        <ol className="ts-card sn-list sn-dankai">
          {SHINSEI_STEPS.map((step, i) => (
            <li key={step.id}><Link href={`/shinsei#${step.id}`}><span className="ts-sf lp-n" aria-hidden="true">{i + 1}</span><b>{step.title}</b><Right /></Link></li>
          ))}
        </ol>
        <div className="sn-10">
          <h3 id="tools">無料のツール</h3>
          <div className="sn-tools">{FREE_TOOLS.map((tool) => <Link key={tool.href} href={tool.href}>{tool.label}</Link>)}</div>
        </div>
        <div className="sn-10">
          <h3>知りたいことから、さがす</h3>
          <ul className="ts-card sn-list sn-topics">
            {TOPICS.map(([title, text, href]) => (
              <li key={href}><Link href={href}><span><b>{title}</b><small>{text}</small></span><Right /></Link></li>
            ))}
          </ul>
        </div>
        <div className="sn-links">
          <Link href="/check">いまの状態を、数字で確かめる（セルフチェック）</Link>
          <Link href={TSUIN_PATH}>{TSUIN_NAME}</Link>
        </div>
      </section>

      <section className="lp-rv ts-sos">
        <p>今どうしようもないほど辛いとき</p>
        <Link className="ts-sos-button" href={SOS_HREF}>今すぐ相談できる窓口</Link>
      </section>

      <footer className="ts-foot">
        <p>出典：<a href="https://www.nenkin.go.jp/info/kokaitokei/tokei/shogai/index.html" rel="noopener">日本年金機構「障害年金業務統計（令和7年度決定分）」</a>、<a href="https://www.mhlw.go.jp/content/12500000/001002367.pdf" rel="noopener">厚生労働省「年金制度の仕組みと考え方 第12 障害年金」</a>、<a href="https://www.mhlw.go.jp/content/12512000/001502249.pdf" rel="noopener">厚生労働省「令和6年度の障害年金の認定状況についての調査報告書」</a>、<a href="https://mhlw-grants.niph.go.jp/system/files/report_pdf/202101019A-sonota06.pdf" rel="noopener">厚生労働省「障害年金受給者実態調査」（2019年）をもとにした研究報告</a></p>
        <PageDate updated={SITEMAP_STATIC_DATES[NENKIN_PATH]} />
      </footer>
    </TsPage>
  );
}

const Arrow = () => (
  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 3v13M5 11l5 5 5-5" /></svg>
);
