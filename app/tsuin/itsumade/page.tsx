import type { Metadata } from "next";
import { Back, Next, NOTE, TsPage } from "@/components/tsuin/Parts";
import { QaList, type Qa } from "@/components/tsuin/Qa";
import { TSUIN_PAGES, tsuinJsonLd, tsuinMetadata } from "@/lib/tsuin";

/* 心療内科・精神科は、いつまで通う？(設計: docs/design/tsuin/12-itsumade.dc.html)。文は設計がもと。運営者の指示で、資料に合わせて一部を置きかえた(2026-12-24)。 */
const PATH = "/tsuin/itsumade";
const { title: TITLE, description: DESCRIPTION } = TSUIN_PAGES[PATH];
const H1 = "心療内科・精神科は、いつまで通う？ 通院のよくある不安";

export const metadata: Metadata = tsuinMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

const HAJIME: Qa[] = [
  { q: "かえって、悪くなった気がする", a: ["受診するまで張りつめていた気が、ゆるむ時期です。無理で止めていた疲れが、一度に出ることがあります。", "薬の飲みはじめに、副作用が出ることもあります。つらいときは、次の予約を待たずに、病院へ電話してください。"] },
  { q: "薬が怖い。やめられなくならないか", a: ["怖いと思うのは自然です。その不安は、そのまま先生に伝えてかまいません。", "薬局の薬剤師にも聞けます。診察より時間があり、聞きやすい相手です。", "減らすのも、やめるのも、先生と相談しながらならできます。自分の判断で急にやめるのだけは、避けてください。"] },
  { q: "薬が効いている気がしない", a: ["抗うつ薬は、効き目が出るまでに、2〜4週間ほどかかるとされています。", "効かないと感じたら、やめる前に、次の診察でそう伝えてください。量や種類を変える材料になります。"] },
];

const NAGAKU: Qa[] = [
  { q: "いつまで通う？ 卒業はある？", a: ["人によってちがいます。数か月で終わる人も、何年も通う人もいます。", "良くなってからも、ぶり返しを防ぐために、しばらく続けることが多いです。いつごろまでかの見通しは、先生に聞いてかまいません。終わりにするときは、先生と決めます。"] },
  { q: "薬をもらうだけ。通う意味はない？ やめどきは？", a: ["変わりがないのは、落ち着いている合図でもあります。通う間隔をあけられるか、聞いてみてください。", "もうひとつ。通院の記録は、あとで手帳や障害年金を使うときの証明になります。自分の判断でやめてしまうと、記録がそこでとぎれます。"], link: { href: "/tsuin/seido", label: "通院している人が使える制度" } },
  { q: "家族が、分かってくれない", a: ["「気の持ちよう」と言われる。薬をやめろと言われる。通院している人の、とても大きな悩みです。", "診察に一緒に来てもらい、先生から説明してもらうと、伝わりやすくなります。家族だけで相談できる窓口も、保健所や精神保健福祉センターにあります。"] },
];

export default function Page() {
  return (
    <TsPage jsonLd={tsuinJsonLd({ path: PATH, name: H1, faqs: [...HAJIME, ...NAGAKU] })}>
      <div className="ts-head">
        <Back />
        <h1 className="is-28">{H1}</h1>
        <p className="ts-lead">通いはじめの数か月も、長く通ったあとも、同じところで不安になります。あなただけではありません。</p>
      </div>
      <section className="ts-sec" aria-labelledby="hajime">
        <h2 id="hajime" className="is-145">通いはじめ</h2>
        <QaList list={HAJIME} />
      </section>
      <section className="ts-sec" aria-labelledby="nagaku">
        <h2 id="nagaku" className="is-145">長く通っている</h2>
        <QaList list={NAGAKU} />
      </section>
      <Next tall label="次に読む" title="通院している人が使える、4つの制度" href="/tsuin/seido" button="制度を見る" />
      <footer className="ts-foot">
        <p>出典：<a href="https://www.mhlw.go.jp/kokoro/" rel="noopener">厚生労働省「みんなのメンタルヘルス」</a>、<a href="https://www.city.hiroshima.lg.jp/living/kenkou/1021217/1006113/1027978/1014539.html" rel="noopener">広島市「うつ病の治療」</a></p>
        <p>{NOTE}</p>
      </footer>
    </TsPage>
  );
}
