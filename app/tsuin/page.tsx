import type { Metadata } from "next";
import Link from "next/link";
import { AdOnlineShinryou, AdTop } from "@/components/ads/A8";
import YouTubeLite from "@/components/YouTubeLite";
import { Down, Fold, NOTE, TsPage, type LinkTo } from "@/components/tsuin/Parts";
import "@/components/tsuin/lp.css";
import { VIDEO_CARDS, VIDEO_NOTE } from "@/data/videos";
import { TSUIN_PAGES, TSUIN_PATH, tsuinJsonLd, tsuinMetadata, type TsuinFaq } from "@/lib/tsuin";
import { videoJsonLd } from "@/lib/video-jsonld";

/* はじめて心療内科・精神科に行く人向けのLP(2026-12-27)。文と順番は、運営者の見本のまま(1字も変えない)。
   /tsuin/mayou(行くべきか、迷っているとき)は、ここにまとめて転送した。
   広告は1か所だけ(「今日できる、小さい一歩」の箱のすぐ下。箱の外。2026-12-27)。最初の画面と「がまんを続けると」の近くには置かない。
   動きは CSS だけ(components/motion/motion.css と components/tsuin/lp.css)。JavaScript が動かなくても、全部読める。 */
/* 連絡先の一覧(相談・受診のページの #sos)。頭の「SOS」と同じ行き先 */
const SOS_HREF = "/soudan#sos";
const VIDEO = VIDEO_CARDS.tsuin;
const { title: TITLE, description: DESCRIPTION } = TSUIN_PAGES[TSUIN_PATH];

export const metadata: Metadata = tsuinMetadata({ title: TITLE, description: DESCRIPTION, path: TSUIN_PATH });

type Step = { title: string; text: string };

const GAMAN: Step[] = [
  { title: "長引くほど、戻るのに時間がかかる", text: "早く相談した人のほうが、回復しやすいことが分かっています。我慢した分だけ強くなるわけではありません。治療を始めるのが遅れるほど元の生活に戻るまでが長くなりやすいのです。" },
  { title: "こころだけの話では、なくなっていく", text: "眠れない、食べられない日がつづくと、体がついてこなくなります。休む日が増え、仕事や学校、人づきあいにも響いてきます。" },
  { title: "いちばんつらい時には、予約が取れない", text: "初診の診察は1か月以上先になることがめずらしくありません。限界になってから電話をしてもすぐには診てもらえないのが現状です。動けるうちに予約だけでも取っておくことがいちばんの備えになるでしょう。" },
];

/* 「行く前に、引っかかること」。同じ配列から、FAQPage の構造化データも作る */
const FAQ: (TsuinFaq & { links?: LinkTo[] })[] = [
  { q: "「病気じゃない」と言われたら、ただの甘えになる？", a: ["行けない理由で、いちばん多いのがこれです。病名がつかなかったら怠けているだけだと決まってしまう。それが怖くて動けなくなります。", "でも、病名がつくかどうかとつらいかどうかは別の話です。病名がつかなくても、つらさは本物です。先生は「これくらいで来たのか」とは考えません。迷いながら来る人に、慣れています。", "病気かどうかを見分けるのは、先生の仕事です。あなたが先に決めておくことではありません。"] },
  { q: "こんな程度で、行っていいの？", a: ["目安は、2週間です。気分の落ち込み、眠れない、食べられない。そうした状態が2週間以上つづいて、生活に支障が出ているなら、受診していい目安です。", "笑える日がある。趣味は楽しめる。仕事には行けている。それでも、行っていい場所です。待合室にいるのは、ふつうに働き、ふつうに暮らしている人たちです。"] },
  { q: "心療内科と精神科、どっちに行く？", a: ["気分の落ち込み、不安、眠れない。こうした悩みなら、どちらでも診てもらえます。", "迷ったら、看板に「精神科」と書いてある病院をえらべば確かです。「メンタルクリニック」「こころのクリニック」も、たいていは同じです。", "病院えらびで大事なのは、通いつづけられることです。家や職場から近いか、通える曜日にやっているか。合わなければ、あとから変えられます。"] },
  { q: "予約の電話が、怖い", a: ["電話をかけようとして、何日も先のばしにしてしまう。めずらしいことではありません。人と話すのがつらいから行きたいのに、入口が電話。つまずいて当然です。", "ネットで予約できる病院が増えています。病院をさがすとき、先に「ネット予約」ができるかを見てください。家族にかわりにかけてもらっても、かまいません。"] },
  { q: "予約が取れない。1か月先と言われた", a: ["はじめての診察は時間を長くとるので、枠が少なく、すぐには取れないことがあります。1か所で断られても、あきらめないでください。2〜3か所に同時に問い合わせて大丈夫です。キャンセルが出たら連絡をくれる病院もあります。", "待つあいだがつらいときは、かかりつけの内科でも相談できます。"] },
  { q: "薬づけにならない？ 一度行ったら、やめられない？", a: ["行ったからといって、通いつづける約束をするわけではありません。1回話を聞いてもらって、それで終わる人もいます。", "薬が怖いなら、そのまま先生に伝えてかまいません。飲むかどうかは、相談して決められます。"], links: [{ href: "/tsuin/itsumade", label: "薬の不安について、くわしく見る" }] },
  { q: "親に、言えない", a: ["「甘えだ」と言われそうで、言い出せない。理由を聞かれても、うまく答えられない。学生の人に、とても多い悩みです。", "親より先に、話しやすい大人に話してかまいません。保健室の先生や、スクールカウンセラー。地域の保健所や精神保健福祉センターでも、無料で相談できます。そこから親に伝えてもらう道もあります。", "高校生までの人の受診は、保護者と一緒に、という病院が多いです。まず相談から始めてください。"], links: [{ href: "/soudan", label: "無料で相談できる場所を見る" }] },
  { q: "お金がかかるのが、心配", a: ["診察と薬には、健康保険が使えます。ほかの病院にかかるのと同じです。", "通院がつづく人には、窓口で払うお金を軽くする制度もあります。病院からは教えてもらえないことが多いので、先に知っておいてください。"], links: [{ href: "/tsuin/seido", label: "医療費が安くなる制度を見る" }] },
  { q: "会社や家族に知られない？ 保険やローンは？", a: ["病院から、家族や会社に連絡がいくことはありません。就職でも、通院歴は相手に伝わりません。", "影響があるのは、新しく保険に入るときと、住宅ローンを組むときです。先に知っておけば、困りません。"], links: [{ href: "/tsuin/shirareru", label: "会社に知られる場面を見る" }, { href: "/tsuin/tsuinreki", label: "保険・ローンへの影響を見る" }] },
];

const TOUJITSU: Step[] = [
  { title: "受付で、問診票を書く", text: "いつから、どんなことで困っているか。書ける所だけで大丈夫です。" },
  { title: "先生と話す", text: "うまく話せなくても、大丈夫です。先生のほうから聞いてくれます。話しているうちに泣いてしまう人も、たくさんいます。それで困る先生はいません。" },
  { title: "これからのことを決める", text: "薬を出すか、しばらく様子を見るか、仕事を休むか。相談して決めます。その日に病名がはっきりしないことも、よくあります。" },
];

const IPPO: Step[] = [
  { title: "迷っているうちに、予約だけ取る", text: "行く日は、どうせ何週間か先です。それまでに良くなっていたら、早めに断りの連絡を入れれば大丈夫です。" },
  { title: "ネットで予約できる病院を、ひとつ探す", text: "今日は、探すだけでもかまいません。" },
  { title: "かかりつけの内科で、話してみる", text: "眠れない、食欲がない。体の話からで大丈夫です。" },
  { title: "病院の前に、無料の窓口で話す", text: "行くべきかどうかから、相談できます。" },
];

const KAYOU: { feel: string; title: string; links: LinkTo[] }[] = [
  {
    feel: "「診察が5分で終わった。病名も言われない」", title: "通いはじめ",
    links: [
      { href: "/tsuin/shinsatsu-jikan", label: "診察が5分で終わる" },
      { href: "/tsuin/byoumei", label: "病名を教えてくれない" },
      { href: "/tsuin/itsumade", label: "薬が怖い。悪くなった気がする" },
      { href: "/tsuin/seido", label: "医療費が安くなる制度がある" },
    ],
  },
  {
    feel: "「休みたい。でも、お金が心配」", title: "仕事とお金",
    links: [
      { href: "/tsuin/kyushoku", label: "休職を考えたとき" },
      { href: "/tsuin/shindansho", label: "診断書をもらいたいとき" },
      { href: "/dougu/shoubyou", label: "休んでいる間のお金" },
      { href: "/tsuin/shirareru", label: "通院は、会社に知られる？" },
      { href: "/tsuin/fukushoku", label: "元の働き方に戻るのが怖いとき" },
    ],
  },
  {
    feel: "「いつまで通うのだろう」", title: "長く通っている",
    links: [
      { href: "/tsuin/itsumade", label: "いつまで通う？ 意味はある？" },
      { href: "/tsuin/awanai", label: "病院が合わないとき" },
      { href: "/shougainenkin", label: "1年6か月たっても、働けない" },
    ],
  },
];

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
    <TsPage jsonLd={tsuinJsonLd({ path: TSUIN_PATH, faqs: FAQ, video: videoJsonLd({ ...VIDEO, text: VIDEO.text + VIDEO_NOTE }) })} lp className="ad-lp">
      <section className="lp-top ad-lp-top">
        <AdTop />
        <p className="ts-label lp-e1">はじめて心療内科・精神科を検討中の方へ</p>
        <h1 className="lp-e2">「病院に行くほどなのか」と迷っている、あなたへ</h1>
        <p className="lp-e3">眠れない日がつづく。朝、体が動かない。それでも「これくらいで行っていいのか」と、予約の手前で止まってしまう。</p>
        <p className="lp-e4">ほとんどの人が、同じところで止まります。迷っている時点で、相談していい理由は、もうあります。</p>
        <Link className="ts-button lp-e5" href="/check">いまの状態を、数字で見る（約2分）</Link>
        <a className="lp-jump lp-e5" href="#kayotteiru">もう通っている方は、こちら</a>
      </section>

      <section className="lp-rv lp-16" aria-labelledby="houtte">
        <h2 id="houtte">がまんを続けると、どうなるか</h2>
        <p>「もう少し様子を見よう」。そう思っているあいだに、何か月もたってしまう人が、たくさんいます。</p>
        <div className="lp-one">
          <p className="lp-one-label">うつ病を経験した人のうち、受診まで半年以上かかった人</p>
          <div className="lp-dots" aria-hidden="true"><span /><span /><span /></div>
          <p className="ts-sf lp-one-n">3人に1人</p>
          <p className="lp-s">いちばん多かった理由は「自分の頑張りや、気持ちの持ちようで何とかなると思った」でした。</p>
        </div>
        <Steps list={GAMAN} />
        <p className="lp-s">何もしなくても良くなる人はおられます。ただ、自分がどちらになるかは自分では見分けられません。それを見るのが病院です。</p>
        <div className="lp-wash"><p>もう何か月も我慢してきた人へ。<br />遅すぎることはありません。相談するのに今日がいちばん早い日ですよ。</p></div>
      </section>

      <section className="lp-rv lp-12 lp-video" aria-labelledby="douga">
        <p className="ts-label">{VIDEO.label}</p>
        <h2 id="douga">{VIDEO.title}</h2>
        <YouTubeLite bare id={VIDEO.id} title={VIDEO.title} thumb={VIDEO.thumb} />
        <p className="lp-video-note">{VIDEO.text + VIDEO_NOTE}</p>
      </section>

      <section className="lp-rv lp-12" aria-labelledby="hikkakaru">
        <h2 id="hikkakaru">行く前に、引っかかること</h2>
        <p className="lp-s lp-muted">自分に近いものを、押してください。</p>
        <div className="ts-folds">
          {FAQ.map((item, i) => (
            <Fold key={item.q} open={i === 0} q={item.q} a={item.a}>
              {item.links?.map((link) => <Link key={link.href} href={link.href}>{link.label}</Link>)}
            </Fold>
          ))}
        </div>
      </section>

      <section className="lp-rv lp-16" aria-labelledby="toujitsu">
        <h2 id="toujitsu">はじめての日はこうなる</h2>
        <p>行ってみた人がよく言うのは、「思っていたより、ふつうの病院だった」です。</p>
        <Steps list={TOUJITSU} />
        <div className="lp-toki">
          <p><b>予約した日に限って、元気なとき。</b>それでも行ってください。調子には波があります。元気な日のほうが、落ち着いて話せます。</p>
          <p><b>当日、どうしても体が動かないとき。</b>病院に電話をして、日を取り直せば大丈夫です。</p>
          <p><b>思ったより、あっさり終わったとき。</b>はじめの日は、聞き取りが中心になることがあります。合わないと感じたら、病院は変えられます。</p>
        </div>
      </section>

      <section className="lp-rv lp-ippo" aria-labelledby="ippo">
        <h2 id="ippo">今日できる、小さい一歩</h2>
        <p className="lp-s">全部やらなくて大丈夫です。できそうなものを、ひとつだけ。</p>
        <ul>{IPPO.map((step) => <li key={step.title}><b>{step.title}</b><span>{step.text}</span></li>)}</ul>
        <Link className="ts-button" href="/soudan">相談先と、受診の準備を見る</Link>
      </section>

      <div className="lp-rv">
        <AdOnlineShinryou doko={<Link href={SOS_HREF}>今すぐ相談できる窓口</Link>} />
      </div>

      <section id="kayotteiru" className="lp-rv lp-12" aria-labelledby="kayou">
        <h2 id="kayou">もう通っている方へ</h2>
        <p className="lp-s lp-muted">通いはじめてから出てくる悩みを、時期ごとにまとめています。</p>
        <div className="ts-card lp-kayou">
          {KAYOU.map((stage, i) => (
            <details key={stage.title}>
              <summary>
                <span className="ts-sf lp-n" aria-hidden="true">{i + 1}</span>
                <span><small>{stage.feel}</small><span className="ts-sf lp-kayou-title">{stage.title}</span></span>
                <Down />
              </summary>
              <div className="lp-links">{stage.links.map((link) => <Link key={link.label} href={link.href}>{link.label}</Link>)}</div>
            </details>
          ))}
        </div>
      </section>

      <section className="ts-sos">
        <p>今どうしようもないほど辛いとき</p>
        <Link className="ts-sos-button" href={SOS_HREF}>今すぐ相談できる窓口</Link>
      </section>

      <footer className="ts-foot">
        <p>出典：<a href="https://www.mhlw.go.jp/kokoro/youth/" rel="noopener">厚生労働省「こころもメンテしよう」</a>、<a href="https://www.mhlw.go.jp/kokoro/parent/consultation/hospital/hospital_01.html" rel="noopener">厚生労働省「こころを専門に診る病院について」</a>、<a href="https://mediaroom.lilly.com/PDFFiles/2017/17-12_co.jp.pdf" rel="noopener">日本イーライリリー「うつ病の症状と受診に関する調査」（うつ病と診断されたことのある517人）</a></p>
        <p>{NOTE}</p>
      </footer>
    </TsPage>
  );
}
