import type { Metadata } from "next";
import { ArticleTop, Ext, Sources } from "@/components/tsuin/Article";
import { Items, Next, TsPage } from "@/components/tsuin/Parts";
import { TSUIN_PAGES, tsuinJsonLd, tsuinMetadata } from "@/lib/tsuin";

/* 精神科の診察時間が5分で終わるのは、ふつう？(設計: docs/design/tsuin/10-shinsatsu-jikan.dc.html)。文は設計がもと。運営者の指示で、資料に合わせて一部を置きかえた(2026-12-24)。 */
const PATH = "/tsuin/shinsatsu-jikan";
const { title: TITLE, description: DESCRIPTION } = TSUIN_PAGES[PATH];
const H1 = "精神科の診察時間が5分で終わるのは、ふつう？";

export const metadata: Metadata = tsuinMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

const TOC = [
  { id: "jissai", text: "実際は、何分が多いのか" },
  { id: "naze", text: "なぜ、短いのか" },
  { id: "shoshin", text: "初診だけは、長い" },
  { id: "chigai", text: "診察とカウンセリングの違い" },
  { id: "madoguchi", text: "お金をかけずに話せる場所" },
  { id: "tsukau", text: "短い診察を、使いきる" },
];

/* 2回目からの診察にかかった時間(設計の数字のまま) */
const BARS = [
  { label: "5〜10分", percent: 78 },
  { label: "10〜20分", percent: 14 },
  { label: "20〜30分", percent: 3 },
  { label: "30分以上", percent: 4 },
];

const ROWS = [
  ["だれが", "医師", "心理士"],
  ["何を", "薬と体調の確認、診断、書類", "気持ちや考えを、時間をかけて整理する"],
  ["時間", "2回目からは5〜10分が多い", "診察より長く、じっくり"],
  ["お金", "保険がきく", "保険がきかないことが多い"],
];

export default function Page() {
  return (
    <TsPage jsonLd={tsuinJsonLd({ path: PATH, name: H1, article: { headline: H1, description: DESCRIPTION } })}>
      <ArticleTop
        h1={H1}
        lead="話を聞いてほしくて行ったのに、「調子はどうですか」と薬の確認だけで終わった。がっかりするのは当然です。でも、先生が冷たいからではありません。"
        first="ふつうです。2回目からの診察は、約8割が5分から10分で終わっています。じっくり話を聞いてもらう場所は、診察とは別にあります。"
        toc={TOC}
      />
      <article className="ts-article">
        <h2 id="jissai">実際は、何分が多いのか</h2>
        <p>国の検討会に出された、精神科の診療所への調査があります。2回目からの診察を時間ごとに数えると、5分から10分がもっとも多く、全体の約8割でした。30分以上の診察は、4%ほどです。</p>
        <figure className="ts-card ts-figure">
          <figcaption>2回目からの診察にかかった時間</figcaption>
          {BARS.map((bar, i) => (
            <div key={bar.label} className={`ts-bar${i === 0 ? " is-top" : ""}`}>
              <span>{bar.label}</span>
              <span><span style={{ width: `${bar.percent}%` }} /></span>
              <span>{bar.percent}%</span>
            </div>
          ))}
          <p className="ts-note">精神科の診療所を対象にした調査（速報値）の平均回数から計算。四捨五入のため、合計は100%になりません。出典は記事の最後にあります。</p>
        </figure>
        <p>つまり、あなたの診察だけが短いのではありません。日本の精神科では、これが平均です。</p>

        <h2 id="naze">なぜ、短いのか</h2>
        <p>いちばんの理由は、料金のしくみです。保険の診察料は、国が決めています。精神科の診察は、5分をこえたときに料金がつきます。その上の区切りは30分です。</p>
        <p>5分をこえて30分より短ければ、6分でも25分でも、病院に入るお金は同じです。ひとりに長く時間をとるほど、その日に診られる人が減ります。</p>
        <p>もうひとつの理由は、人数です。こころの病気で通院している人は、全国に約576万人います。予約が取りにくいのも、診察が短いのも、根は同じです。</p>

        <h2 id="shoshin">初診だけは、長い</h2>
        <p>はじめての診察は、30分をこえることが料金の条件になっています。同じ調査でも、初診の7割以上が30分から60分でした。</p>
        <p>2回目から急に短くなるので、「手を抜かれた」と感じる人が多いところです。初診は、これまでの経過を聞きとる時間。2回目からは、薬が合っているか、眠れているか、前より悪くなっていないかを確かめる時間です。変わりがなければ、早く終わります。</p>

        <h2 id="chigai">診察とカウンセリングの違い</h2>
        <p>「話を聞いてもらえなかった」と感じるのは、診察に、カウンセリングの役目まで期待していたからかもしれません。この2つは、別のものです。</p>
        <div className="ts-card ts-table">
          <table>
            <thead><tr><td /><th scope="col">診察</th><th scope="col">カウンセリング</th></tr></thead>
            <tbody>
              {ROWS.map(([head, a, b]) => <tr key={head}><th scope="row">{head}</th><td>{a}</td><td>{b}</td></tr>)}
            </tbody>
          </table>
        </div>
        <p>カウンセリングは、病院の中にあることも、外の相談室のこともあります。受けたいときは、先生か受付に、カウンセリングがあるかを聞いてください。料金は、ところによってちがいます。</p>

        <h2 id="madoguchi">お金をかけずに話せる場所</h2>
        <p>カウンセリングの料金がきびしいときは、公的な窓口があります。</p>
        <Items wide list={[
          { title: "精神保健福祉センター", text: "都道府県と政令指定都市にある、こころの相談の専門機関です。相談は無料です。" },
          { title: "保健所", text: "住んでいる地域の保健所でも、保健師などが相談にのります。家族からの相談もできます。" },
          { title: "訪問看護", text: "看護師などが家に来て、体調や生活の相談にのります。先生の指示で利用します。医療費が1割になる「自立支援医療」の対象です。", link: { href: "/tsuin/seido", label: "自立支援医療とは" } },
        ]} />

        <h2 id="tsukau">短い診察を、使いきる</h2>
        <p>診察が5分なら、5分で足りる使い方があります。</p>
        <Items wide list={[
          { title: "いちばん困っていることを、最初に", text: "大事なことほど、後回しにしない。座ってすぐに話します。" },
          { title: "メモは、渡してしまっていい", text: "話すのが苦手なら、書いたものを見せるだけで足ります。きれいに書く必要はありません。" },
          { title: "書類の頼みごとは、はじめに言う", text: "診断書や申請書は、帰りぎわに言うと時間が足りなくなります。", link: { href: "/tsuin/shindansho", label: "診断書をもらいたいとき" } },
        ]} />
        <p>それでも、目を合わせてくれない、質問すると嫌な顔をされる、ということなら、時間ではなく相性の問題です。病院は、変えてかまいません。</p>
      </article>
      <Next tall label="それでも合わないと感じたら" title="病院が合わないとき" href="/tsuin/awanai" button="変えてよいこと、変える前に知ること" />
      <Sources>
        <li><Ext href="https://www.mhlw.go.jp/content/11121000/001485986.pdf">厚生労働省「精神保健医療福祉の今後の施策推進に関する検討会」資料（精神科診療所の機能に関する調査・速報値）</Ext>：診察時間ごとの回数</li>
        <li>厚生労働省「診療報酬点数表」I002 通院・在宅精神療法：5分をこえたときに算定、30分未満と30分以上の区分、初診は30分をこえたとき</li>
        <li><Ext href="https://www.mhlw.go.jp/content/11121000/001374464.pdf">厚生労働省「精神保健医療福祉の現状等について」</Ext>：外来の患者数 約576.4万人</li>
        <li><Ext href="https://www.mhlw.go.jp/kokoro/">厚生労働省「みんなのメンタルヘルス」</Ext>：保健所、精神保健福祉センターの相談</li>
        <li><Ext href="https://gentosha-go.com/articles/-/44572">益田裕介『精神科医の本音』（SBクリエイティブ）の抜粋記事</Ext>：カウンセリングと保険</li>
      </Sources>
    </TsPage>
  );
}
