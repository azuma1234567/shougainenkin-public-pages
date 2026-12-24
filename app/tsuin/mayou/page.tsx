import type { Metadata } from "next";
import { Back, First, Next, NOTE, TsPage } from "@/components/tsuin/Parts";
import { QaList, type Qa } from "@/components/tsuin/Qa";
import { TSUIN_PAGES, tsuinJsonLd, tsuinMetadata } from "@/lib/tsuin";

/* 心療内科・精神科に、行くべきか迷っているとき(設計: docs/design/tsuin/8-mayou.dc.html)。文は設計がもと。運営者の指示で、資料に合わせて一部を置きかえた(2026-12-24)。 */
const PATH = "/tsuin/mayou";
const { title: TITLE, description: DESCRIPTION } = TSUIN_PAGES[PATH];
const H1 = "心療内科・精神科に、行くべきか迷っているとき";

export const metadata: Metadata = tsuinMetadata({ title: TITLE, description: DESCRIPTION, path: PATH });

const QA: Qa[] = [
  { q: "「病気じゃない、ただの甘え」だったら？", a: ["いちばん多い心配です。でも、病気かどうかを見分けるのは先生の仕事です。あなたが先に決めておくことではありません。", "「病気ではない」と分かれば、それも収穫です。体の不調が隠れていないかを確かめられますし、休み方の相談もできます。先生は、迷いながら来る人に慣れています。"] },
  { q: "心療内科と精神科の違いは？ どっちに行く？", a: ["気分の落ち込み、不安、眠れない。こうした悩みなら、どちらでも診てもらえます。", "もともとは、精神科がこころの病気、心療内科がストレスで体に出た症状（胃の痛みなど）を診るところです。ただ、心療内科でもこころの病気を診ている病院は多くあります。", "迷ったら、看板に「精神科」と書いてある病院をえらべば確かです。「メンタルクリニック」「こころのクリニック」も、たいていは同じです。"] },
  { q: "予約が取れないときは？", a: ["ほとんどの病院は予約制です。予約なしで当日に行っても、診てもらえないことが多いです。", "はじめての診察は時間を長くとるので、枠が少なく、すぐには取れないことがあります。1か所で断られても、あきらめないでください。2〜3か所に同時に問い合わせて大丈夫です。キャンセルが出たら連絡をくれる病院もあります。", "待つあいだがつらいときは、かかりつけの内科でも相談できます。"] },
  { q: "病院の選び方は？", a: ["いちばん大事なのは、通いつづけられることです。家や職場から近いか。通える曜日と時間にやっているか。まず、そこを見ます。", "口コミは、あまり気にしなくて大丈夫です。先生との相性は人によってちがうので、行ってみないと分かりません。合わなければ、あとから変えられます。"], link: { href: "/tsuin/awanai", label: "病院が合わないとき" } },
  { q: "「心療内科には行かないほうがいい」と聞いた", a: ["そう言われる理由は、だいたい3つです。保険やローンで不利になる。薬をやめられなくなる。診察が短くて話を聞いてもらえない。", "どれも、半分は誤解です。先に知っておけば、困りません。このガイドで、ひとつずつ答えています。"], link: { href: "/tsuin/shinsatsu-jikan", label: "診察が5分で終わるのは、ふつう？" } },
  { q: "家族や会社に、バレない？", a: ["病院から、家族や会社に連絡がいくことはありません。", "ただ、健康保険から届く「医療費のお知らせ」には、かかった病院の名前が載ります。家族の健康保険に入っている人や、国民健康保険の人は、このお知らせが家族あてに届くことがあります。"], link: { href: "/tsuin/shirareru", label: "会社に知られる場面を見る" } },
  { q: "通院歴がつくと、保険やローンで不利にならない？", a: ["新しく保険に入るときと、住宅ローンを組むときには、影響があります。就職では、通院歴は相手に伝わりません。"], link: { href: "/tsuin/tsuinreki", label: "くわしく見る" } },
];

export default function Page() {
  return (
    <TsPage jsonLd={tsuinJsonLd({ path: PATH, name: H1, faqs: QA })}>
      <div className="ts-head">
        <Back />
        <h1 className="is-28">{H1}</h1>
        <p className="ts-lead">「これくらいで行っていいのか」。ほとんどの人が、ここで何週間も止まります。迷っている時点で、行く理由はもうあります。</p>
      </div>
      <First text="行く基準は、2週間です。気分の落ち込み、眠れない、食べられない。そうした状態が2週間以上つづいて、生活に支障が出ているなら、受診していい目安です。" />
      <section className="ts-sec" aria-labelledby="q">
        <h2 id="q" className="is-145">行く前に、引っかかること</h2>
        <QaList list={QA} />
      </section>
      <Next tall label="行くと決めたら" title="受診の準備" href="/soudan" button="持ち物と、当日の流れを見る" />
      <footer className="ts-foot">
        <p>出典：<a href="https://www.mhlw.go.jp/kokoro/parent/consultation/hospital/hospital_01.html" rel="noopener">厚生労働省「こころを専門に診る病院について」</a>、<a href="https://www.mhlw.go.jp/kokoro/parent/docs/know_01_pdf.pdf" rel="noopener">厚生労働省「うつ病」</a></p>
        <p>{NOTE}</p>
      </footer>
    </TsPage>
  );
}
