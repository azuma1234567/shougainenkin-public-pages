import type { Metadata } from "next";
import { Back, Next, TsPage } from "@/components/tsuin/Parts";
import ShoubyouTool from "@/components/tsuin/ShoubyouTool";
import { TSUIN_PAGES, tsuinJsonLd, tsuinMetadata } from "@/lib/tsuin";

/* 傷病手当金の目安(設計: docs/design/tsuin/4-shoubyou.dc.html)。文は設計のまま。通院ガイドの1枚で、頭は「こころチェック」。
   計算は設計にある目安だけ(lib/tsuin-dates.ts)。厳密な金額の計算は足さない。 */
const PATH = "/dougu/shoubyou";
const { title: TITLE, description: DESCRIPTION } = TSUIN_PAGES[PATH];

export const metadata: Metadata = tsuinMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

const KNOW = [
  "申請してから振り込まれるまで、時間がかかります。最初の振り込みまで、1〜2か月あくことがあります。",
  "辞めたあとも、条件を満たせば続けて受け取れます。健康保険に1年以上入っていて、退職の日に出勤していないことが条件です。",
  "期間は、支給がはじまった日から通算1年6か月です。途中で出勤した日は数えず、その分うしろにのびます。",
  "金額は、直近12か月の給料の平均をもとに、健康保険が決めます。ここの数字は目安です。",
  "国民健康保険には、原則としてこの制度がありません。",
  "同じ病気で障害厚生年金を受けると、傷病手当金は減るか、出なくなります。",
];

export default function Page() {
  return (
    <TsPage jsonLd={tsuinJsonLd({ path: PATH, name: "傷病手当金はいつまで、いくらもらえる？" })} close>
      <div className="ts-head">
        <Back />
        <h1 className="is-tool">傷病手当金は<br />いつまで、いくらもらえる？</h1>
        <p className="ts-lead is-b is-small">会社の健康保険に入っている人が、病気で休んで給料が出ないときに受け取れるお金です。目安を出します。</p>
      </div>
      <ShoubyouTool />
      <section className="ts-sec">
        <h2>知っておくこと</h2>
        <ul className="ts-card ts-know">{KNOW.map((text) => <li key={text}>{text}</li>)}</ul>
      </section>
      <Next label="次の段階" title="長引きそうなとき" text="障害年金は、書類の用意に時間がかかります。傷病手当金が終わる前に、流れだけ見ておくと安心です。" href="/shougainenkin" button="障害年金の申請を見る" />
      <footer className="ts-foot">
        <p>出典：<a href="https://www.kyoukaikenpo.or.jp/" rel="noopener">全国健康保険協会「傷病手当金」</a>、<a href="https://www.mhlw.go.jp/stf/newpage_22308.html" rel="noopener">厚生労働省「傷病手当金の支給期間が通算化されます」</a></p>
        <p>結果は目安です。受け取れるかどうかと金額は、加入している健康保険が決めます。</p>
      </footer>
    </TsPage>
  );
}
