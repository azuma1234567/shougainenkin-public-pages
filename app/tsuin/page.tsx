import type { Metadata } from "next";
import Link from "next/link";
import { TsPage } from "@/components/tsuin/Parts";
import Stages, { type Stage } from "@/components/tsuin/Stages";
import { TSUIN_PAGES, TSUIN_PATH, tsuinJsonLd, tsuinMetadata } from "@/lib/tsuin";

/* 通院ガイドの入口(設計: docs/design/tsuin/1-tsuin.dc.html)。文は設計がもと。運営者の指示で、資料に合わせて一部を置きかえた(2026-12-24)。 */
/* 連絡先の一覧(相談・受診のページの #sos)。頭の「SOS」と同じ行き先 */
const SOS_HREF = "/soudan#sos";
const { title: TITLE, description: DESCRIPTION } = TSUIN_PAGES[TSUIN_PATH];

export const metadata: Metadata = tsuinMetadata({ title: TITLE, description: DESCRIPTION, path: TSUIN_PATH });

const STAGES: Stage[] = [
  {
    feel: "「病院に行くほどなのか、分からない」", title: "行くか迷っている",
    links: [
      { href: "/tsuin/mayou", title: "行くべきか、迷っている", note: "行く基準、心療内科と精神科の違い" },
      { href: "/tsuin/tsuinreki", title: "通院歴は、バレる？ 不利になる？", note: "保険、住宅ローン、就職への影響" },
      { href: "/check", title: "いまの状態を、数字で見る", note: "セルフチェック。約2分" },
    ],
  },
  {
    feel: "「予約が取れない。何を聞かれるのだろう」", title: "予約から、初診まで",
    links: [
      { href: "/tsuin/mayou", title: "予約が取れない", note: "すぐ取れなくても、あきらめない" },
      { href: "/soudan", title: "受診の準備", note: "持ち物と、当日の流れ" },
    ],
  },
  {
    feel: "「診察が5分で終わった。病名も言われない」", title: "通いはじめ",
    links: [
      { href: "/tsuin/shinsatsu-jikan", title: "診察が5分で終わる", note: "ふつうです。話せる場所は、別にある" },
      { href: "/tsuin/byoumei", title: "病名を教えてくれない", note: "隠しているわけではない" },
      { href: "/tsuin/itsumade", title: "薬が怖い。悪くなった気がする", note: "通いはじめの、よくある不安" },
      { href: "/tsuin/seido", title: "医療費が安くなる制度がある", note: "だれも教えてくれない、4つの制度" },
    ],
  },
  {
    feel: "「休みたい。でも、お金が心配」", title: "仕事とお金",
    links: [
      { href: "/tsuin/kyushoku", title: "休職を考えたとき", note: "診断書が出たら、その日から休める" },
      { href: "/tsuin/fukushoku", title: "元の働き方に戻るのが怖いとき", note: "リワークと就労移行支援" },
      { href: "/tsuin/shindansho", title: "診断書をもらいたいとき", note: "頼み方と、もらったあと" },
      { href: "/dougu/shoubyou", title: "休んでいる間のお金", note: "傷病手当金は、いつまで、いくら" },
      { href: "/tsuin/shirareru", title: "通院は、会社に知られる？", note: "伝わる場面と、伝わらない場面" },
    ],
  },
  {
    feel: "「いつまで通うのだろう」", title: "長く通っている",
    links: [
      { href: "/tsuin/itsumade", title: "いつまで通う？ 意味はある？", note: "薬をもらうだけになったとき" },
      { href: "/tsuin/awanai", title: "病院が合わないとき", note: "変えてよいこと、変える前に知ること" },
      { href: "/tsuin/fukushoku", title: "元の働き方に戻るのが怖いとき", note: "リワークと就労移行支援" },
      { href: "/shougainenkin", title: "1年6か月たっても、働けない", note: "障害年金を申請できることがある" },
    ],
  },
];

export default function Page() {
  return (
    <TsPage jsonLd={tsuinJsonLd({ path: TSUIN_PATH })} close entry>
      <div className="ts-head is-entry">
        <h1>通院ガイド</h1>
        <p className="ts-lead is-entry">心療内科・精神科に行こうか考えはじめた時から、長く通う時まで。いまの段階を選ぶと、その時期によくある悩みが出ます。</p>
      </div>
      <section className="ts-card ts-route" aria-labelledby="route">
        <h2 id="route" className="ts-h2-plain">いまどの段階ですか</h2>
        <Stages stages={STAGES} />
      </section>
      <section className="ts-sos">
        <p>今どうしようもないほど辛いとき</p>
        <Link className="ts-sos-button" href={SOS_HREF}>今すぐ相談できる窓口</Link>
      </section>
      <p className="ts-note">診断や治療の代わりにはなりません。休むか、働くかは、主治医と決めてください。</p>
    </TsPage>
  );
}
