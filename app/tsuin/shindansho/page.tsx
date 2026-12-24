import type { Metadata } from "next";
import Link from "next/link";
import Choice from "@/components/tsuin/Choice";
import { Back, First, Items, Next, NOTE, SimpleFold, TsPage } from "@/components/tsuin/Parts";
import { TSUIN_PAGES, tsuinJsonLd, tsuinMetadata } from "@/lib/tsuin";

/* 診断書をもらいたいとき(設計: docs/design/tsuin/3-shindansho.dc.html)。文は設計のまま。 */
const PATH = "/tsuin/shindansho";
const { title: TITLE, description: DESCRIPTION } = TSUIN_PAGES[PATH];
const H1 = "診断書をもらいたいとき";

export const metadata: Metadata = tsuinMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

const OPTIONS = [
  {
    label: "会社に出す（休職・配慮）",
    panel: (
      <>
        <p>「診断書をください」と言うのは、少し勇気がいります。でも先生にとっては、毎日のように書いている書類です。</p>
        <Items list={[
          { title: "何に使うかを言えば、書いてくれる", text: "「会社に出すので」と伝えれば十分です。休みが必要な期間も、先生が判断して書いてくれます。会社に決まった用紙があるときは、持っていきます。" },
          { title: "通いつづけられる病院でもらう", text: "診断書をもらった病院が、そのあと通う場所になります。休みを延ばすときも、傷病手当金の書類も、同じ先生に書いてもらうからです。通いやすさで選んでください。" },
          { title: "お金がかかる", text: "健康保険が使えないので、全額自分で払います。金額は病院ごとに違うので、受付で先に聞けます。" },
          { title: "会わずに出してもいい", text: "出す相手は上司か人事です。顔を合わせるのがつらいときは、人事あてに郵送で受けつけてもらえるか聞いてください。" },
        ]} />
      </>
    ),
  },
  {
    label: "傷病手当金を申請する",
    panel: (
      <>
        <p>ここは、まちがえやすいところです。傷病手当金に使うのは、ふつうの診断書ではありません。</p>
        <Items list={[
          { title: "申請書の中に、先生が書く欄がある", text: "健康保険の「傷病手当金支給申請書」という用紙に、医師が書くページがあります。その用紙を診察に持っていきます。" },
          { title: "この欄は、健康保険が使える", text: "会社に出す診断書とちがって、健康保険がききます。自己負担は数百円ほどです。何千円、何万円と言われたら、加入している健康保険に確かめてください。" },
          { title: "1か月ごとに、出しつづける", text: "休んだ分を、1か月ごとにまとめて申請するのが一般的です。そのたびに、先生と会社に書いてもらいます。" },
          { title: "用紙は、健康保険からもらう", text: "加入している健康保険の名前は、保険証や資格確認書に書いてあります。会社の人事が用意してくれることもあります。" },
        ]} />
      </>
    ),
  },
  {
    label: "障害年金を申請する",
    panel: (
      <>
        <p>障害年金の診断書は、会社に出すものとはまったく別の、決まった用紙です。いちばん大事な書類なので、あわてて頼まないほうがうまくいきます。</p>
        <Items list={[
          { title: "年金専用の用紙を、先にもらう", text: "年金事務所や、市区町村の年金の窓口でもらえます。会社に出した診断書は使えません。" },
          { title: "ふだんの生活を、先生に伝えておく", text: "診察室で見せる姿と、家での様子はちがいます。食事や入浴、外出がどのくらいできているかを伝えておくと、実際に近い内容になります。" },
        ]} />
        <Link href="/columns/shindansho-tanomikata">障害年金の診断書の頼み方</Link>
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
        <First plain text="診察のときに、主治医へ「何に使うか」を伝えて頼みます。使い道によって、書いてもらう紙が違います。" />
      </div>
      <Choice id="use" heading="何に使いますか" options={OPTIONS} mode="titled" panelsTitle="書いてもらう紙" />
      <section className="ts-sec">
        <h2>もらったあと</h2>
        <Items list={[
          { title: "封を開けていいか、聞く", text: "封がしてある診断書は、開けずに出す決まりのことがあります。もらうときに「開けていいですか」と聞くのが確実です。" },
          { title: "写真を撮っておく", text: "開けてよいものは、出す前にスマホで撮っておきます。あとで、何が書いてあったか分からなくなるのを防げます。" },
          { title: "期限を確かめる", text: "出す相手と、いつまでに出すかを聞いておきます。" },
        ]} />
      </section>
      <section className="ts-sec is-8" aria-labelledby="qa">
        <h2 id="qa">よくある心配</h2>
        <SimpleFold q="はじめての診察でもらえる？" a="医師の判断によります。その日に出ないこともあります。急ぐ理由があれば、予約のときに伝えておきます。" />
        <SimpleFold q="できるまで何日かかる？" a="病院によって違います。頼むときに「いつ受け取れますか」と聞くと確実です。" />
      </section>
      <Next wash label="次の段階" title="休むかどうか迷うとき" text="休職までにやることを、3つにまとめています。" href="/tsuin/kyushoku" button="休職を考えたとき" />
      <footer className="ts-foot">
        <p>出典：<a href="https://www.kyoukaikenpo.or.jp/" rel="noopener">全国健康保険協会「傷病手当金」</a>、<a href="https://www.nenkin.go.jp/" rel="noopener">日本年金機構「障害年金」</a></p>
        <p>{NOTE}</p>
      </footer>
    </TsPage>
  );
}
