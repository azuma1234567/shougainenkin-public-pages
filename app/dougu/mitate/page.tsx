import type { Metadata } from "next";
import Link from "next/link";
import Motion from "@/components/kz/Motion";
import { Fold, rise } from "@/components/kz/Parts";
import PrintOpen from "@/components/kz/PrintOpen";
import { Breadcrumb, PageDate } from "@/components/platform/Platform";
import MitateTool from "@/components/tools/MitateTool";
import OtherTools from "@/components/tools/OtherTools";
import { Faq, FoldTitle, NextRows } from "@/components/tools/ToolPage";
import { MITATE_ABILITY_CHOICES, MITATE_ABILITY_ITEMS, MITATE_AVERAGE_BANDS, MITATE_DEGREE_CHOICES, MITATE_GRADE_TABLE, MITATE_SOURCE } from "@/data/mitate";
import { faqJsonLd, pageMetadata } from "@/lib/seo";
import { isPublishedInternalPath } from "@/lib/published-links";
import { NENKIN_CRUMB } from "@/lib/entrance";

const UPDATED = "2026-12-19";

const DESCRIPTION =
  "精神の障害年金の審査で使われる、国の「等級判定ガイドライン」の目安表。日常生活の7項目と全体の程度を選ぶと、表のどこに当たるかが分かります。判定ではありません。入力は送信しません。";

const isPublished = isPublishedInternalPath("/dougu/mitate");

export const metadata: Metadata = {
  ...pageMetadata({ title: "障害年金の等級の目安をしらべる｜精神の等級判定ガイドラインの表", description: DESCRIPTION, path: "/dougu/mitate", showAppBanner: true, appBannerArgument: "https://shougainenkin-note.net/dougu/mitate" }),
  ...(!isPublished && { robots: { index: false, follow: false } }),
};

/* よくある質問。本文と FAQPage の構造化データで同じ文字列を使う(JSON-LD には文字だけ。リンクは本文側だけ)。 */
const FAQ = [
  { q: "ここで出た結果は、等級の判定ですか", a: "いいえ。国が公表している表に、本人の答えを当てはめた位置です。判定するのは国で、材料は医師の診断書です。" },
  { q: "診断書がなくても使えますか", a: "使えます。診断書がある場合は、裏面の欄をそのまま写す入口があります。" },
  { q: "入力した内容はどこに送られますか", a: "どこにも送られません。この端末のブラウザの中だけで計算します。「この端末に残す」を押したときだけ、この端末に保存します。" },
  { q: "「目安が定められていません」と出ました", a: "表の空欄は、対象外という意味ではなく、7項目の答えと全体の程度の組み合わせが珍しいという意味です。ガイドラインは、この場合に診断書の内容確認などを求めています。" },
  { q: "精神の障害以外でも使えますか", a: "この表は精神の障害(知的障害・発達障害を含む)の目安です。身体の障害や内部疾患は別の認定基準で決まります。" },
] as const;

const faqLd = faqJsonLd(FAQ.map((f) => ({ question: f.q, answer: f.a })));

const STAGES = [
  ["毎日の生活の、7つの項目", "食事、清潔、お金、通院、人との関わり、安全、社会性"],
  ["全体として、どれに近いか", "5つから1つ選びます"],
  ["国の目安表に当てはめる", "表のどこに当たるかが分かります"],
] as const;
const BACK = [{ href: "/shinsei", title: "申請の流れへ戻る" }, { href: "/app", title: "同じ機能をアプリで続ける" }];

/* 静的な本文(検索エンジンと AI に読める分。はじめの画面だけに出す)。
   目安表は道具の結果と同じ data/mitate.ts から描く(強調なし)。 */
function StaticBody() {
  return (
    <section className="kz-band">
      <div className="kz-box dg-end">
        <h2 className={`dg-h2 ${rise().className}`}>3つの手順で進みます</h2>
        <ol className="mi-stages">{STAGES.map(([title, note], i) => <li key={title}><b>{i + 1}</b><span>{title}<small>{note}</small></span></li>)}</ol>
        <div className="dg-folds">
          <Fold title="この目安は、何をもとにしていますか" note="国が公表している「等級判定ガイドライン」の目安表">
            <p>精神の障害の審査では、国が公表している「等級判定ガイドライン」の目安表が使われます。<br />診断書に書かれる、毎日の生活の7つの項目と、全体の程度の組み合わせで、目安が決まります。<br />ここでは、その表に、いまの毎日を当てはめてみます。</p>
          </Fold>
          <Fold title={<FoldTitle id="mi-static-table">国の目安表とは</FoldTitle>}>
            <p>精神の障害の等級は、診断書の「日常生活能力の判定」7項目の平均と、「日常生活能力の程度」の組み合わせを、国のガイドラインの表に当てはめて目安を出し、そのうえで就労状況や療養状況などを総合して決まります。表は目安で、判定ではありません。空欄は「その組み合わせに目安が無い」という意味です。</p>
            <div className="mi-tbl-scroll"><table className="mi-gt"><caption>表1「障害等級の目安」(行が7項目の平均、列が全体の程度)</caption><thead><tr><th>判定平均</th>{[1,2,3,4,5].map((degree) => <th key={degree}>程度({degree})</th>)}</tr></thead><tbody>{MITATE_AVERAGE_BANDS.map((row) => <tr key={row.label}><th scope="row">{row.label}</th>{[1,2,3,4,5].map((degree) => { const value = MITATE_GRADE_TABLE[row.label][degree - 1]; return <td key={degree} className={value === null ? "mi-na" : ""}>{value === null ? "—" : value}</td>; })}</tr>)}</tbody></table></div>
            <p className="dg-src">{MITATE_SOURCE.name} 表1「障害等級の目安」 <a href={MITATE_SOURCE.url}>{MITATE_SOURCE.url}</a></p>
          </Fold>
          <Fold title={<FoldTitle id="mi-static-items">7項目と4段階</FoldTitle>}>
            <p>診断書の「日常生活能力の判定」は、次の7項目です。</p>
            <ol className="dg-numbers">{MITATE_ABILITY_ITEMS.map((item) => <li key={item.id}>{item.label}</li>)}</ol>
            <p>それぞれを、次の4段階で判断します(軽いほうから1〜4の数値に置き換えます)。</p>
            <ol className="dg-numbers">{MITATE_ABILITY_CHOICES.map((c) => <li key={c.value}>{c.label}</li>)}</ol>
            <p>判断の前提は、単身で生活するとしたら可能かどうかです(日本年金機構 診断書(精神の障害用)様式第120号の4 記載要領)。</p>
          </Fold>
          <Fold title={<FoldTitle id="mi-static-degree">全体の程度(5段階)</FoldTitle>}>
            <p>「日常生活能力の程度」は、次の5つから1つを選びます。</p>
            <ol className="dg-numbers">{MITATE_DEGREE_CHOICES.map((c) => <li key={c.value}>{c.label}</li>)}</ol>
          </Fold>
          <Fold title={<FoldTitle id="mi-static-faq">よくある質問</FoldTitle>}>
            <Faq items={FAQ} after={(q) => q === "精神の障害以外でも使えますか" && <> <Link href="/byoki">→ 病気別</Link></>} />
          </Fold>
        </div>
        <h2 className={`kz-h2-plain ${rise().className}`}>次にすること</h2>
        <NextRows rows={BACK} />
        <OtherTools current="mitate" />
        <PageDate updated={UPDATED} />
      </div>
    </section>
  );
}

export default function Page() {
  return (
    <div className="kz kz-narrow dg mi-main">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <Motion />
      <PrintOpen />
      <p className="mi-printhead">
        国が公表している目安に当てはめた結果です（障害年金申請サポート / 精神の障害に係る等級判定ガイドライン 平成28年9月）。このサイトが判定したものではありません。
      </p>
      <MitateTool
        crumb={<div className="no-print"><Breadcrumb
          items={[NENKIN_CRUMB, { href: "/shinsei", label: "申請の流れ" }, { label: "等級の目安をしらべる" }]}
          currentPath="/dougu/mitate" separator=" ＞ "
        /></div>}
        end={<><OtherTools current="mitate" /><div className="mi-stack-end"><NextRows rows={BACK} /></div><PageDate updated={UPDATED} /></>}
      ><StaticBody /></MitateTool>
    </div>
  );
}
