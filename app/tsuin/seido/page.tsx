import type { Metadata } from "next";
import { Back, NOTE, TsPage } from "@/components/tsuin/Parts";
import SeidoTool from "@/components/tsuin/SeidoTool";
import { TSUIN_PAGES, tsuinJsonLd, tsuinMetadata } from "@/lib/tsuin";

/* 通院している人が使える、4つの制度(設計: docs/design/tsuin/5-seido.dc.html)。文は設計のまま。
   プライバシーの一文は入れない(運営者が消した)。 */
const PATH = "/tsuin/seido";
const { title: TITLE, description: DESCRIPTION } = TSUIN_PAGES[PATH];
const H1 = "通院している人が使える、4つの制度";

export const metadata: Metadata = tsuinMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

export default function Page() {
  return (
    <TsPage jsonLd={tsuinJsonLd({ path: PATH, name: H1 })}>
      <div className="ts-head">
        <Back />
        <h1>{H1}</h1>
        <p className="ts-label">こんなのがありますよ</p>
        <p className="ts-lead is-b">どれも、自分から申請しないと使えません。病院で案内されないこともあるので、名前だけでも知っておくと役に立ちます。</p>
      </div>
      <SeidoTool />
      <section className="ts-wash">
        <b>だれに聞けばいい？</b>
        <p>主治医か、病院の相談員（精神保健福祉士など）に「使える制度はありますか」と聞くのが早道です。使えるかどうかは、病状や所得などで決まります。日付は、申請できる時期の目安です。</p>
      </section>
      <footer className="ts-foot">
        <p>出典：<a href="https://www.mhlw.go.jp/bunya/shougaihoken/jiritsu/dl/03.pdf" rel="noopener">厚生労働省「自立支援医療（精神通院医療）について」</a>、<a href="https://www.kyoukaikenpo.or.jp/" rel="noopener">全国健康保険協会「傷病手当金」</a>、<a href="https://www.nenkin.go.jp/" rel="noopener">日本年金機構「障害年金」</a>、各都道府県の精神障害者保健福祉手帳の案内</p>
        <p>{NOTE}</p>
      </footer>
    </TsPage>
  );
}
