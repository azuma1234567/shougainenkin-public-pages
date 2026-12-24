import type { Metadata } from "next";
import { ArticleTop, Ext, Sources } from "@/components/tsuin/Article";
import { Items, Next, TsPage } from "@/components/tsuin/Parts";
import { TSUIN_PAGES, tsuinJsonLd, tsuinMetadata } from "@/lib/tsuin";

/* 通院歴は、保険やローン、就職に影響する？(設計: docs/design/tsuin/9-tsuinreki.dc.html)。文は設計のまま。
   出典の表記と2つのリンク先は、運営者の指示で実物に合わせた(2026-12-24。生命保険文化センターの2本、イオン銀行)。 */
const PATH = "/tsuin/tsuinreki";
const { title: TITLE, description: DESCRIPTION } = TSUIN_PAGES[PATH];
const H1 = "精神科・心療内科の通院歴は、保険やローン、就職に影響する？";

export const metadata: Metadata = tsuinMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

const TOC = [
  { id: "matome", text: "影響があるもの、ないもの" },
  { id: "bareru", text: "通院歴は、どこから伝わるのか" },
  { id: "hoken", text: "生命保険・医療保険" },
  { id: "loan", text: "住宅ローン" },
  { id: "shushoku", text: "就職・転職" },
  { id: "mayou", text: "それでも、迷うとき" },
];

export default function Page() {
  return (
    <TsPage jsonLd={tsuinJsonLd({ path: PATH, name: H1, article: { headline: H1, description: DESCRIPTION } })}>
      <ArticleTop
        h1={H1}
        lead="受診をためらう理由で、とても多い心配です。「一生、保険に入れない」「就職でバレる」。どちらも、正しくありません。影響があるものと、ないものを分けます。"
        first="影響があるのは、新しく保険に入るときと、住宅ローンを組むとき。就職で、通院歴が会社にバレることはありません。"
        toc={TOC}
      />
      <article className="ts-article">
        <h2 id="matome">影響があるもの、ないもの</h2>
        <div className="ts-card ts-tags">
          <div><span><b>生命保険・医療保険</b><span className="ts-tag is-hit">影響あり</span></span><span>新しく入るときに、受診や薬について聞かれます。</span></div>
          <div><span><b>住宅ローン</b><span className="ts-tag is-hit">影響あり</span></span><span>ローンにつける保険（団信）の申し込みで、聞かれます。</span></div>
          <div><span><b>就職・転職</b><span className="ts-tag is-none">伝わらない</span></span><span>病院や健康保険から、会社に通院歴が伝わることはありません。</span></div>
        </div>

        <h2 id="bareru">通院歴は、どこから伝わるのか</h2>
        <p>病院は、本人の同意なしに、診療の内容をほかの人や会社に伝えることができません。個人情報保護法で、そう決まっています。</p>
        <p>では、なぜ保険やローンで分かるのか。自分で書くからです。保険に申し込むときは、これまでの受診や薬について答える「告知」という手続きがあります。通院歴が伝わる道は、ほぼこの告知だけです。</p>
        <p>「書かなければ分からない」と考える人もいます。でも、保険会社は、お金を支払う段階で、病院の記録を確かめることがあります。そこで事実とちがうと分かれば、契約を解除されたり、お金が支払われなかったりします。</p>

        <h2 id="hoken">生命保険・医療保険</h2>
        <p>通院中や、治療を終えて間もない時期は、ふつうの生命保険や医療保険には入りにくくなります。ただ、ずっと入れないわけではありません。</p>
        <Items wide list={[
          { title: "いま入っている保険は、やめない", text: "告知の義務があるのは、保険を契約するときです。通院をはじめたからといって、いまの保険をやめる必要はありません。やめると、次に入りにくくなります。" },
          { title: "聞かれる期間には、区切りがある", text: "告知で聞かれるのは、「最近3か月以内」「過去○年以内」のように、期間を区切った質問です。期間は保険ごとにちがい、申込書に書いてあります。" },
          { title: "通院中でも、入りやすい保険がある", text: "告知の項目を少なくした「引受基準緩和型」という保険があります。入りやすいかわりに、保険料は高めです。" },
        ]} />

        <h2 id="loan">住宅ローン</h2>
        <p>住宅ローンを組むとき、多くの銀行は「団信」という保険に入ることを条件にしています。借りた人に万一のことがあったとき、保険でローンを返すしくみです。この団信にも、告知があります。</p>
        <div className="ts-card ts-quote">
          <b>団信の告知書の例（フラット35の新機構団信）</b>
          <p>最近3か月以内に、医師の治療や投薬を受けたか。過去3年以内に、決められた病気で、手術または2週間以上の治療や投薬を受けたか。決められた病気には、うつ病、神経症、自律神経失調症などが入っています。</p>
        </div>
        <p>つまり、治療を終えてから3年がたてば、この質問には当てはまらなくなります。聞かれる内容は団信ごとにちがうので、申し込む先の告知書で確かめてください。</p>
        <p>通院中でも、道は3つあります。</p>
        <Items wide list={[
          { title: "ふつうの団信に、そのまま申し込む", text: "病名だけで決まるわけではありません。うつ病の人が、ふつうの団信の審査に通った例を公表している銀行もあります。" },
          { title: "条件をゆるくした「ワイド団信」", text: "受け入れる範囲を広げた団信です。うつ病、適応障害、不安障害などを、引き受けの可能性がある病気として挙げている銀行もあります。金利は、年0.3%ほど上がります。" },
          { title: "団信なしで借りる", text: "「フラット35」は、健康上の理由で団信に入らなくても利用できます。そのかわり、万一のときにローンが残ります。" },
        ]} />

        <h2 id="shushoku">就職・転職</h2>
        <p>応募先の会社が、あなたの通院歴を調べる方法はありません。病院も、健康保険も、本人の同意なしに会社へ伝えることはありません。</p>
        <p>国は会社に対して、仕事をする力と関係のないことを、採用で聞いたり集めたりしないよう求めています。それでも、面接や入社の書類で健康について聞かれることはあります。そのときに、うそを書くのは避けてください。あとで問題になることがあります。</p>
        <p>通院の時間や働き方に配慮がほしいときは、伝えたうえで働く道もあります。障害者手帳を使った「障害者雇用」も、そのひとつです。</p>

        <h2 id="mayou">それでも、迷うとき</h2>
        <p>保険やローンのために受診をがまんすると、悪くなってから長く通うことになりがちです。そうなると、影響を受ける期間も長くなります。</p>
        <p>早く行って、早く治療を終える。そのほうが、保険やローンにとっても近道です。</p>
      </article>
      <Next tall label="次に読む" title="通院は、会社に知られる？" href="/tsuin/shirareru" button="知られる場面を見る" />
      <Sources>
        <li><Ext href="https://www.jili.or.jp/knows_learns/q_a/life_insurance/146.html">生命保険文化センター「病歴があったのに告知するのを忘れていたら？」</Ext>、<Ext href="https://www.jili.or.jp/knows_learns/q_a/life_insurance/145.html">同「健康上の不安があると、生命保険は契約できないの？」</Ext>：告知、契約の解除、引受基準緩和型の保険</li>
        <li><Ext href="https://www.flat35.com/">住宅金融支援機構【フラット35】</Ext>：団信に入らない場合の利用</li>
        <li><Ext href="https://www.eloan.co.jp/home/fp/907/">イー・ローン「団信の加入審査が不安な場合の住宅ローンの選択肢は？」</Ext>：新機構団信の告知書の質問</li>
        <li><Ext href="https://www.bk.mufg.jp/kariru/jutaku/kanren/widedanshin.html">三菱UFJ銀行</Ext>、<Ext href="https://www.resonabank.co.jp/kojin/jutaku/danshin/wide_danshin/">りそな銀行</Ext>、<Ext href="https://www.aeonbank.co.jp/housing-loan/wide-danshin/">イオン銀行</Ext>の「ワイド団信」の案内：金利の上乗せ、引き受けの可能性がある病気</li>
        <li><Ext href="https://www.paypay-bank.co.jp/mortgage/insurance/column/article1.html">PayPay銀行「持病があると、団信には入れない？」</Ext>：うつ病でふつうの団信に通った例</li>
        <li><Ext href="https://www.ppc.go.jp/personalinfo/legal/iryoukaigo_guidance/">個人情報保護委員会・厚生労働省「医療・介護関係事業者における個人情報の適切な取扱いのためのガイダンス」</Ext>：病院が情報を外に出すときの決まり</li>
        <li><Ext href="https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/koyou_roudou/koyou/newpage_56780.html">厚生労働省「公正な採用選考の基本」</Ext>：採用で聞いてはいけないこと</li>
      </Sources>
    </TsPage>
  );
}
