import type { Metadata } from "next";
import { Back, Fold, Next, TsPage } from "@/components/tsuin/Parts";
import { TSUIN_PAGES, tsuinJsonLd, tsuinMetadata } from "@/lib/tsuin";

/* 通院は、会社に知られる？(設計: docs/design/tsuin/6-shirareru.dc.html)。文は設計のまま。
   見出しが質問の形ではないので、FAQPage の構造化データにはしない(パンくずだけ)。 */
const PATH = "/tsuin/shirareru";
const { title: TITLE, description: DESCRIPTION } = TSUIN_PAGES[PATH];
const H1 = "通院は、会社に知られる？";

export const metadata: Metadata = tsuinMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

const NO = { kind: "yes", label: "伝わりません" } as const;

export default function Page() {
  return (
    <TsPage jsonLd={tsuinJsonLd({ path: PATH, name: H1 })} close>
      <div className="ts-head">
        <Back />
        <h1>{H1}</h1>
        <p className="ts-lead is-b">病院から、会社へ連絡がいくことはありません。ただ、紙や手続きから伝わる道がいくつかあります。先に知っておけば、ほとんどは防げます。</p>
      </div>
      <section className="ts-folds" aria-label="会社に伝わる場面">
        <Fold open q="病院にかかること" chip={NO} a={["医師や病院には、秘密を守る義務があります。健康保険を使って受診しても、病院から会社へ連絡がいくことはありません。"]} />
        <Fold q="健康保険から届く「医療費のお知らせ」" chip={{ kind: "some", label: "伝わることがある" }} a={["かかった病院の名前と金額が載った紙が、年に1回届く健康保険があります。協会けんぽは、1人ずつ封をして会社あてに送り、開けずに本人へ渡す決まりでした。全員に送るのは2026年1月で終わり、いまは頼んだ人にだけ届きます。"]}>
          <p className="ts-label">できること</p>
          <p>会社ごとの健康保険組合に入っている人は、送り方を組合に聞けます。</p>
        </Fold>
        <Fold q="傷病手当金を申請する" chip={{ kind: "no", label: "伝わります" }} a={["申請書に、会社が書く欄があります。休んでいることは会社も知っているので、申請すること自体は伝わります。"]} />
        <Fold q="自立支援医療や手帳を申請する" chip={NO} a={["どちらも、申請先は住んでいる市区町村です。会社を通す手続きはありません。ただし、手帳で税金を軽くする手続きを会社の年末調整でおこなうと、会社に伝わります。"]} />
        <Fold q="障害年金を受け取る" chip={NO} a={["年金の窓口から会社へ、知らせがいくことはありません。"]} link={{ href: "/gokai/kaisha-ni-shirareru", label: "くわしく読む" }} />
      </section>
      <section className="ts-wash">
        <b>言うかどうかは、自分で決められます</b>
        <p>通院や病名、手帳のことを、会社に伝える決まりはありません。</p>
      </section>
      <Next label="次に読む" title="通院している人が使える、4つの制度" href="/tsuin/seido" button="4つの制度を見る" />
      <footer className="ts-foot">
        <p>出典：<a href="https://www.kyoukaikenpo.or.jp/about/business/public_relations/008/index.html" rel="noopener">全国健康保険協会「医療費のお知らせ」</a>、<a href="https://www.ppc.go.jp/all_faq_index/faq4-q345" rel="noopener">個人情報保護委員会「よくある質問」</a>、各市区町村の国民健康保険の案内</p>
        <p>健康保険や会社によって、扱いが違うことがあります。診断や治療の代わりにはなりません。</p>
      </footer>
    </TsPage>
  );
}
