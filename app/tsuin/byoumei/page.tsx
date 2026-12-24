import type { Metadata } from "next";
import { ArticleTop, Ext, Sources } from "@/components/tsuin/Article";
import { Items, Next, TsPage } from "@/components/tsuin/Parts";
import { TSUIN_PAGES, tsuinJsonLd, tsuinMetadata } from "@/lib/tsuin";

/* 精神科で病名を教えてくれないのは、なぜ？(設計: docs/design/tsuin/11-byoumei.dc.html)。文は設計がもと。運営者の指示で、資料に合わせて一部を置きかえた(2026-12-24)。 */
const PATH = "/tsuin/byoumei";
const { title: TITLE, description: DESCRIPTION } = TSUIN_PAGES[PATH];
const H1 = "精神科で病名を教えてくれないのは、なぜ？";

export const metadata: Metadata = tsuinMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

const TOC = [
  { id: "tokuchou", text: "最初は、はっきりしないのがふつう" },
  { id: "riyu", text: "言われない、3つの理由" },
  { id: "kawaru", text: "病名は、あとから変わることがある" },
  { id: "kiku", text: "知りたいときは、聞いていい" },
  { id: "susumeru", text: "病名がなくても、進められること" },
];

export default function Page() {
  return (
    <TsPage jsonLd={tsuinJsonLd({ path: PATH, name: H1, article: { headline: H1, description: DESCRIPTION } })}>
      <ArticleTop
        h1={H1}
        lead="何回か通ったのに、病名を言われない。薬は出ているのに、自分が何の病気なのか分からない。不安になりますが、めずらしいことではありません。"
        first="隠しているのではなく、まだ決められないことがほとんどです。病名は、聞いてかまいません。"
        toc={TOC}
      />
      <article className="ts-article">
        <h2 id="tokuchou">最初は、はっきりしないのがふつう</h2>
        <p>厚生労働省は、こころの病気の受診について、こう説明しています。最初からは病名がはっきりしないことがあるのも、こころの病気の特徴である、と。</p>
        <p>こころの病気は、話を聞き、ようすを見て判断します。病気の状況が分かるまで、時間がかかることがあります。1回の診察で決めきれないのは、手を抜いているからではありません。</p>

        <h2 id="riyu">言われない、3つの理由</h2>
        <p><b>1. 同じ症状から、いくつもの病名が考えられる。</b>ある精神科医は、著書でこんな例を挙げています。仕事のストレスで、電車の中で息が苦しくなる。気分が落ち込み、眠れない。この場合、パニック障害、適応障害、睡眠障害のどれもが考えられます。どれを中心と見るかで、伝える病名は病院ごとに変わりえます。</p>
        <p><b>2. 病名より先に、症状を楽にしている。</b>眠れない、不安が強い。こうした症状は、病名が決まる前でも治療できます。薬が出ているのに病名がないのは、そのためです。</p>
        <p><b>3. 伝える時期を、考えている。</b>病名を聞いて、強いショックを受ける人もいます。ようすを見ながら伝える先生もいます。</p>

        <h2 id="kawaru">病名は、あとから変わることがある</h2>
        <p>通ううちに、病名が変わることがあります。病院を変えたら、ちがう病名を言われることもあります。</p>
        <p>前の診断がまちがっていた、とは限りません。最初の診察のときには出ていなかった症状が、あとから出てくることがあるからです。あとから診る医師のほうが、材料を多く持っています。</p>

        <h2 id="kiku">知りたいときは、聞いていい</h2>
        <p>遠慮はいりません。いまの見立てを聞けば、決まっていなくても、考えている範囲を教えてくれることが多いです。</p>
        <p>もうひとつ、知っておくと驚かずにすむことがあります。診断書や、制度の申請書には、病名が書かれます。受け取ってから、はじめて知る人もいます。書類を頼むときに、先に聞いておくと安心です。</p>

        <h2 id="susumeru">病名がなくても、進められること</h2>
        <Items wide list={[
          { title: "休むための診断書", text: "病名が決まるのを待たずに、先生に相談してかまいません。休む必要があるかどうかは、先生が判断します。", link: { href: "/tsuin/shindansho", label: "診断書をもらいたいとき" } },
          { title: "医療費を軽くする制度", text: "通院がつづくなら、使える制度があります。病院のほうからは案内されないことも多いので、自分から聞いてください。", link: { href: "/tsuin/seido", label: "4つの制度を見る" } },
        ]} />
      </article>
      <Next tall label="次に読む" title="精神科の診察時間が5分で終わるのは、ふつう？" href="/tsuin/shinsatsu-jikan" button="短い理由と、話せる場所" />
      <Sources>
        <li><Ext href="https://www.mhlw.go.jp/kokoro/youth/consultation/hospital/hospital_04.html">厚生労働省「こころを専門に診る病院について　受診にあたって」</Ext>：最初からは病名がはっきりしないことがある</li>
        <li><Ext href="https://gentosha-go.com/articles/-/44552">益田裕介『精神科医の本音』（SBクリエイティブ）の抜粋記事</Ext>：同じ症状から考えられる病名、あとから診断が変わる理由</li>
      </Sources>
    </TsPage>
  );
}
