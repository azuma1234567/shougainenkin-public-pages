import type { Metadata } from "next";
import { AdCard, AdFrame, AdTop, AD_KENGAKU, Lines } from "@/components/ads/A8";
import { Back, NOTE, TsPage } from "@/components/tsuin/Parts";
import { QaList, type Qa } from "@/components/tsuin/Qa";
import { TSUIN_PAGES, tsuinJsonLd, tsuinMetadata } from "@/lib/tsuin";

/* 休職のあと、元の働き方に戻るのが怖いとき(2026-12-24 に足した。広告のあるページ)。
   文は運営者の指示文(shiji-koukoku-3page.md の4番)のまま。言い回しを変えない。
   - 無料の窓口を、広告より上に置く。広告は3件(2026-12-25 にキズキビジネスカレッジを足した)
   - 広告のリンクは components/ads/A8.tsx のコードをそのまま使う */
const PATH = "/tsuin/fukushoku";
const { title: TITLE, description: DESCRIPTION } = TSUIN_PAGES[PATH];
const H1 = "休んだあと、元の働き方に戻るのが怖い";

export const metadata: Metadata = tsuinMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

const QA: Qa[] = [
  { q: "休職中でも、就労移行支援は使えますか", a: ["事業所によります。atGPジョブトレは、休職中の人も復職の練習として使えます。ミラトレは、大井町と川口の「ミラトレリワーク」が、休職中の人向けです。"] },
  { q: "毎日通えなくても、大丈夫ですか", a: ["事業所によって決まりがちがいます。atGPジョブトレは、平日に週4〜5日通える人が対象です。まだそこまで通える自信がないときは、見学の前に、主治医に「週に何日なら通えそうか」を聞いておくと安心です。"] },
];

export default function Page() {
  return (
    <TsPage jsonLd={tsuinJsonLd({ path: PATH, name: H1, faqs: QA })} close>
      <div className="ts-head">
        <AdTop />
        <Back />
        <h1>{H1}</h1>
        <p className="ts-lead is-b">いきなり元どおりに戻らなくて大丈夫です。戻る前に、通う練習ができる場所があります。</p>
      </div>
      <section className="ts-sec" aria-labelledby="michi">
        <h2 id="michi">いまの立場で、道が分かれます</h2>
        <Lines list={[
          "会社に籍がある（休職中） → リワーク：復職に向けて、決まった時間に通う練習をします",
          "退職した・これから探す → 就労移行支援：働く準備を、通いながら練習します",
        ]} />
        <h3 className="ad-h3">就労移行支援について</h3>
        <Lines list={[
          "向いている人：朝起きて通えるか、まず試したい人",
          "費用：就労移行支援は、前の年の所得で決まります。多くの人は無料です",
          "使える地域：事業所のある地域に限られます。下の各社の「通える場所」を見てください",
        ]} />
      </section>
      <section className="ts-sec" aria-labelledby="kiku">
        <h2 id="kiku">まず、ここに聞く</h2>
        <Lines list={[
          "主治医（通っている病院にリワークがあるか）",
          "地域障害者職業センターのリワーク支援。無料です。休職中の人が対象で、本人・会社・主治医の3者の同意がいります。期間の目安は3〜4か月で、センターによってちがいます。各都道府県にあります。公務員の人は使えません",
          "会社の産業医・人事の担当",
        ]} />
        <AdFrame>
          <AdCard
            name="atGPジョブトレ うつ症状コース"
            lines={[
              "同じ症状の人と一緒に練習する、就労移行支援です。休職中の人は、復職の練習（リワーク）として使えます。",
              "通える場所：東京（秋葉原）、横浜、名古屋、大阪（梅田）。平日に週4〜5日通える人が対象です。",
            ]}
            id="atgpUtsu" before={AD_KENGAKU}
          />
          <AdCard
            name="ミラトレ"
            lines={[
              "退職した人・これから仕事を探す人向けの、就労移行支援です。18歳から64歳までの人が対象です。休職中の人向けには、大井町と川口に「ミラトレリワーク」があります。",
              "通える地域：東京、神奈川、埼玉、千葉、愛知（名古屋）、大阪（梅田）、兵庫（尼崎）",
            ]}
            id="miratore" before={AD_KENGAKU}
          />
          <AdCard
            name="うつや発達障害で仕事を離れた人に"
            lines={[
              "うつや発達障害で離職した人のための就労移行支援です。障害者手帳がなくても、医師の診断などがあれば利用できる場合があります。",
              /* 公式の校舎の一覧(kizuki-corp.com/kbc/campuses/)から。2026-12-25 に13校を見た */
              "通える場所：東京（神田、新宿、新宿御苑、八王子）、横浜、川崎（武蔵小杉）、さいたま（大宮）、船橋（西船橋）、大阪（梅田、天満橋、天王寺）、神戸（三宮）",
            ]}
            id="kizuki"
          />
          <QaList list={QA} />
        </AdFrame>
      </section>
      <footer className="ts-foot">
        <p>{NOTE}</p>
      </footer>
    </TsPage>
  );
}
