import type { Metadata } from "next";
import Link from "next/link";
import Choice from "@/components/tsuin/Choice";
import { Back, First, Items, Next, NOTE, SimpleFold, TsPage } from "@/components/tsuin/Parts";
import { TSUIN_PAGES, tsuinJsonLd, tsuinMetadata } from "@/lib/tsuin";

/* 休職を考えたとき(設計: docs/design/tsuin/2-kyushoku.dc.html)。文は設計がもと。運営者の指示で、資料に合わせて一部を置きかえた(2026-12-24)。 */
const PATH = "/tsuin/kyushoku";
const { title: TITLE, description: DESCRIPTION } = TSUIN_PAGES[PATH];
const H1 = "休職を考えたとき";

export const metadata: Metadata = tsuinMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

const OPTIONS = [
  {
    label: "まだ会社に言えていない",
    panel: (
      <>
        <p>言おうとすると、胸が苦しくなる。迷惑をかける、評価が下がる、戻る場所がなくなる。そう考えて、何日も言えないままになることがあります。休むのは、治すための手段です。</p>
        <Items list={[
          { title: "診断書が出たら、その日から休める", text: "先生が「休養が必要」と判断すれば、その日から休む内容の診断書が出ます。朝に欠勤の連絡を入れ、午前に受診して、その日のうちに休みに入った人もいます。何日も前から段取りを組まなくて大丈夫です。" },
          { title: "会って言わなくていい", text: "電話でも、メールでもかまいません。診断書を、人事あてに郵送で受けつける会社もあります。顔を合わせるのがつらいときは、そう頼んでください。" },
          { title: "上司に止められたら、人事か産業医へ", text: "「気の持ちようだ」と言われて休ませてもらえない、という話は珍しくありません。休職を決めるのは上司ひとりではなく会社です。診断書を持って、人事に直接話します。" },
          { title: "辞めるかどうかは、休んでから決める", text: "つらさの中でいきなり辞めると、休んでいる間のお金（傷病手当金）を使いそびれることがあります。先に休職して、落ちついてから考えても遅くありません。" },
        ]} />
      </>
    ),
  },
  {
    label: "休職がはじまった",
    panel: (
      <>
        <p>休みに入ったのに、休めない。罪悪感で一日が終わる。会社のメールが気になる。休みはじめは、そうなる人が少なくありません。</p>
        <Items list={[
          { title: "診断書は、休みを延ばすたびにもらう", text: "診断書には、休む期間が書かれます。期間が終わってもまだ働けないときは、もう一度書いてもらい、会社に出します。何度か延ばすのはふつうのことで、わがままではありません。" },
          { title: "お金は、すぐには入らない", text: "傷病手当金は、休んだ分をあとから申請します。協会けんぽの場合、書類が届いてから振り込みまでは10営業日ほどです。ただ、申請できるのは休んだ期間が終わってからなので、最初の振り込みまで1か月以上あくのがふつうです。その間の生活費を、先に考えておきます。" },
          { title: "有給休暇を、先に使う手もある", text: "有休の日は、給料がそのまま出ます。休職に入る前に有休を使うかどうか、人事に相談できます。" },
          { title: "会社との連絡は、窓口をひとつに", text: "だれに、どのくらいの間隔で連絡するかを、最初に決めます。月に1回、人事にメール、のように決まると、それ以外の連絡を気にせずにすみます。" },
        ]} />
      </>
    ),
  },
  {
    label: "復職を考えている",
    panel: (
      <>
        <p>そろそろ戻らないと、とあせる。でも、また同じことになるのがこわい。その両方があって当たり前です。</p>
        <Items list={[
          { title: "戻れるかどうかは、先生に聞く", text: "家では元気でも、通勤と仕事は別の負担です。どんな働き方からがよいかを、主治医と相談します。" },
          { title: "戻る先は、元の職場が基本", text: "国の手引きでも、まずは元の職場に戻るのが原則とされています。部署を変えてほしいときは、復職の面談より前に、主治医と人事に伝えておきます。希望が通るとは限らないので、早めに言うほど調整しやすくなります。" },
          { title: "いきなり元どおりでなくていい", text: "短い時間や、軽い仕事から戻れる会社があります。使える仕組みがあるか、人事に聞いてください。" },
          { title: "戻ったあとも、通院はつづける", text: "通院の日を先に会社へ伝えておくと、休みを取りやすくなります。" },
        ]} />
        <Link className="ts-button-line" href="/tsuin/fukushoku">元の働き方に戻るのが怖いとき</Link>
      </>
    ),
  },
];

export default function Page() {
  return (
    <TsPage jsonLd={tsuinJsonLd({ path: PATH, name: H1 })} close>
      <div className="ts-head">
        <Back />
        <h1>{H1}</h1>
        <First plain text="休むかどうかは、主治医と相談して決めます。会社の手続きでは、医師の診断書を求められることが多いです。" />
      </div>
      <Choice id="sit" heading="いまの状況を選んでください" options={OPTIONS} mode="after" />
      <section className="ts-sec is-8" aria-labelledby="qa">
        <h2 id="qa">よくある心配</h2>
        <SimpleFold q="休職の期間はどのくらい？" a="決まった長さはありません。主治医の判断と、会社の決まり（最長の期間）で決まります。" />
        <SimpleFold q="病名は会社に伝わる？" a="診断書に書かれた内容は、提出先に伝わります。書き方が気になるときは、頼むときに主治医へ相談できます。" />
        <SimpleFold q="休んだまま辞めたら、お金はどうなる？" a="傷病手当金は、条件を満たせば辞めたあとも続けて受け取れます。健康保険に1年以上入っていて、退職の日に出勤していないことが条件です。失業手当は働ける状態になってからのお金なので、受け取れる期間を延ばす手続きを、ハローワークでしておきます。" />
      </section>
      <Next wash label="次の段階" title="休んでいる間のお金" text="傷病手当金が、いつまで・いくら出るかの目安を計算できます。" href="/dougu/shoubyou" button="傷病手当金の目安を出す" />
      <footer className="ts-foot">
        <p>出典：<a href="https://kokoro.mhlw.go.jp/" rel="noopener">厚生労働省「こころの耳」</a>、厚生労働省「心の健康問題により休業した労働者の職場復帰支援の手引き」</p>
        <p>{NOTE}</p>
      </footer>
    </TsPage>
  );
}
