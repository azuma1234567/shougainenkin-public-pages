import type { Metadata } from "next";
import Link from "next/link";
import Motion from "@/components/kz/Motion";
import { Fold, rise } from "@/components/kz/Parts";
import PrintOpen from "@/components/kz/PrintOpen";
import { Breadcrumb } from "@/components/platform/Platform";
import MadoguchiTool from "@/components/tools/MadoguchiTool";
import { Faq, FoldTitle, ToolEnd, ToolMeta } from "@/components/tools/ToolPage";
import { CHECKED_ON, COMMON_TEL } from "@/lib/madoguchi";
import { TOOLS } from "@/data/dougu";
import { faqJsonLd, pageMetadata } from "@/lib/seo";
import { isPublishedInternalPath } from "@/lib/published-links";
import { NENKIN_CRUMB } from "@/lib/entrance";

const UPDATED = "2026-12-19";
const TITLE = "年金事務所を探す — 管轄と予約のしかた";
/* <title> は検索される言葉(どこでもいい・管轄・予約)で。h1 は TITLE のまま */
const META_TITLE = "障害年金の年金事務所はどこでもいい？｜管轄の調べ方と予約の電話";

const DESCRIPTION =
  "市区町村名を打つと、管轄の年金事務所(電話・住所・機構ページ)が出ます。予約のしかたと電話で言うこと、行く日の持ち物と窓口で聞くことまで1枚に。街角の年金相談センターや市区町村の窓口に出せる場合も。入力内容は送信されません。";

const isPublished = isPublishedInternalPath("/dougu/madoguchi");

export const metadata: Metadata = {
  ...pageMetadata({ title: META_TITLE, description: DESCRIPTION, path: "/dougu/madoguchi", showAppBanner: true, appBannerArgument: "https://shougainenkin-note.net/dougu/madoguchi" }),
  ...(!isPublished && { robots: { index: false, follow: false } }),
};

/* よくある質問。本文と FAQPage の JSON-LD で同じ文字列(電話番号は data の COMMON_TEL から。JSON-LD には文字だけ)。 */
const FAQ = [
  { q: "年金事務所はどこでもいいですか", a: "相談はどこの年金事務所でもできますが、請求書の提出は原則として住所地の管轄の年金事務所です。管轄はこのページで市区町村名から引けます。" },
  { q: "予約は必要ですか", a: `相談は予約制です。予約受付専用電話(${COMMON_TEL.yoyaku})か、ネット予約(年金請求の手続き)で取れます。予約なしの場合は、当日に直接年金事務所へ行くことになります。` },
  { q: "街角の年金相談センターでも出せますか", a: "相談と請求の受付はできます。年金証書の再発行、国民年金の加入・納付、事業所の手続きは扱っていないので、これらは年金事務所へ。" },
  { q: "市役所でも出せますか", a: "障害基礎年金だけの請求なら、市区町村の国民年金の窓口にも出せます。厚生年金の請求(障害厚生年金)は年金事務所です。" },
  { q: "何を持っていけばいいですか", a: "基礎年金番号がわかるもの、本人確認書類、お薬手帳や診察券、書きかけの申立書です。必要書類は「必要書類チェックリスト」で自分の場合の分だけを出せます。" },
] as const;
const faqLd = faqJsonLd(FAQ.map((f) => ({ question: f.q, answer: f.a })));

/* 静的な本文(検索エンジンと AI に読める分。B-1-5)。 */
function StaticBody() {
  return (
    <>
      <Fold className="no-print" title={<FoldTitle id="md-static-diff">年金事務所と街角の年金相談センターの違い</FoldTitle>}>
        <p>年金事務所には住所地ごとの管轄があり、請求書の提出は原則として管轄の年金事務所です。街角の年金相談センターには管轄が無く、都道府県内のどこにお住まいでも相談と請求の受付ができます。ただし街角は、年金証書の再発行・国民年金の加入納付・事業所の手続きを扱っていません。</p>
      </Fold>
      <Fold className="no-print" title={<FoldTitle id="md-static-shichouson">市区町村の窓口に出せる場合</FoldTitle>}>
        <p>障害基礎年金だけの請求(初診日が国民年金の期間にある方)は、お住まいの市区町村の国民年金の窓口にも出せます。20歳前に初診日がある方も同じです。初診日が第3号被保険者(会社員・公務員の配偶者)の期間にある方は、年金事務所へ出します。</p>
      </Fold>
      <Fold className="no-print" title={<FoldTitle id="md-static-yuusou">郵送で出す</FoldTitle>}>
        <p>郵送でも出せます。控えを取り、送った記録が残る方法で送ってください。 → <Link href="/columns/teishutsusaki-yuusou">提出先と郵送のしかた</Link></p>
      </Fold>
      <Fold className="no-print" title={<FoldTitle id="md-static-faq">よくある質問</FoldTitle>}>
        <Faq items={FAQ} after={(q) => q === "何を持っていけばいいですか" && <> <Link href="/dougu/shorui">→ 必要書類チェックリスト</Link></>} />
      </Fold>
    </>
  );
}

const NEXT = [
  { href: "/dougu/shorui", title: "何をそろえればいい？", note: "自分の場合に要る書類だけを、持ち物と一緒に1枚にします" },
  { href: "/dougu/moushitatesho", title: "申立書を、自分で書きたい", note: "いちばん重い書類を、フォームに沿って書きます" },
  { href: "/shinsei", title: "申請の流れへ戻る" },
  { href: "/app", title: "同じ機能をアプリで続ける" },
];

/* 画面は design/site-2026-12/Shorui.html(2026-12-19 段階E-2) */
export default function Page() {
  return (
    <div className="kz kz-narrow dg md-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />
      <Motion />
      <PrintOpen />
      <div className="kz-box dg-top no-print">
        <Breadcrumb
          items={[NENKIN_CRUMB, { href: "/shinsei", label: "申請の流れ" }, { label: "年金事務所を探す" }]}
          currentPath="/dougu/madoguchi" separator=" ＞ "
        />
        <h1 className={rise(0, true).className}>{TITLE}</h1>
        <p className="dg-lead">市区町村名を打つと、管轄の年金事務所が出ます。日本年金機構の公表({CHECKED_ON} 取得)によります。</p>
        <ToolMeta time={TOOLS.madoguchi.time} />
      </div>

      <div className="kz-box dg-body md-main">
        <p className="md-printhead">
          障害年金の窓口メモ（障害年金申請サポート）。窓口の情報は日本年金機構の公表（{CHECKED_ON} 取得）によるものです。統廃合や移転があるため、行く前に機構の公式ページで確認してください。
        </p>
        <MadoguchiTool><StaticBody /></MadoguchiTool>
      </div>
      <ToolEnd className="no-print" current="madoguchi" rows={NEXT} updated={UPDATED} />
    </div>
  );
}
