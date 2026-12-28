import type { Metadata } from "next";
import Link from "next/link";
import { AdCard, AdFrame, AdTop, type AdId } from "@/components/ads/A8";
import { TsPage } from "@/components/tsuin/Parts";
import "@/components/tsuin/lp.css";
import { SITE_URL } from "@/lib/constants";
import { ABOUT_PUBLISHER_ID, pageMetadata } from "@/lib/seo";
import "./app.css";

/* アプリ「こころのストレスチェック・メンタル日記」(1.0.5 から)の広告のボタンが開く、着地点(2026-12-28)。
   アプリの中には広告の成果リンクを置かないので、ボタンは必ずここを通る。文は運営者の指示のまま(1字も変えない)。
   - アプリは /soudan/app?from=app#kimochi のように開く。目印(id)は、アプリの src/constants/soudan.ts と同じ名前にする
   - ?from=app で来た人は、GA4 の page_view(page_location)と ad_click(from)で分かる(components/Analytics.tsx)
   - 検索に出さない(noindex)。サイトマップにもメニューにも入れない(lib/sitemap-excluded.ts)
   - 無料の窓口は、広告より先に案内する(/about の約束) */
const PATH = "/soudan/app";
const TITLE = "家から相談する・病院を受診する";
const LEAD = "申しこみは、それぞれの公式サイトで行います。料金と使える条件もそこで確かめられます。";
const OFFICIAL = "公式サイトで見る";

/* anchor は飛んでくる名前、ad は広告のコードの名前(かもみーるだけ、つづりがちがう)。リンクの文字は、受け取ったコードのまま */
type Service = { anchor: string; ad: AdId; name: string; lines: string[]; before?: string };
const SOUDAN: Service[] = [
  { anchor: "kimochi", ad: "kimochi", name: "Kimochi（キモチ）", lines: ["公認心理師にオンラインで相談ができます。", "18歳未満の方は使えません", "18歳・19歳の方は、保護者の同意がいります"] },
  { anchor: "kamomiru", ad: "kamomile", name: "かもみーる", lines: ["カウンセリングとオンライン診療の両方があります。", "未成年の方は、保護者の同席が必要です"], before: OFFICIAL },
  { anchor: "uraraka", ad: "uraraka", name: "URARAKA（ウララカ）", lines: ["文字だけでも相談できます。名前を出さずに使えます。", "18歳未満の方は、親権者の同意がいります"], before: OFFICIAL },
];
const JUSHIN: Service[] = [
  { anchor: "anycure", ad: "anycure", name: "エニキュア", lines: ["精神科・心療内科の診察を、スマホで受けられるオンライン診療です。", "受けられるのは、国内に住む18歳以上の方です"], before: OFFICIAL },
];

export const metadata: Metadata = {
  ...pageMetadata({ title: TITLE, description: LEAD, path: PATH }),
  robots: { index: false, follow: false },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": `${SITE_URL}${PATH}#webpage`,
  url: `${SITE_URL}${PATH}`,
  name: TITLE,
  description: LEAD,
  inLanguage: "ja",
  isAccessibleForFree: true,
  publisher: { "@id": ABOUT_PUBLISHER_ID },
};

const Services = ({ title, list }: { title: string; list: Service[] }) => (
  <>
    <h2>{title}</h2>
    {list.map((s) => <div key={s.anchor} id={s.anchor}><AdCard id={s.ad} name={s.name} lines={s.lines} before={s.before} /></div>)}
  </>
);

export default function Page() {
  return (
    <TsPage jsonLd={jsonLd} lp className="sa ad-lp">
      <section className="lp-top ad-lp-top">
        <AdTop />
        <h1>家から相談する・<wbr />病院を受診する</h1>
        <p>{LEAD}</p>
        <Link className="sa-free" href="/soudan#soudan">無料の窓口を見る ›</Link>
      </section>
      <AdFrame>
        <Services title="相談する" list={SOUDAN} />
        <Services title="病院を受診する" list={JUSHIN} />
      </AdFrame>
    </TsPage>
  );
}
