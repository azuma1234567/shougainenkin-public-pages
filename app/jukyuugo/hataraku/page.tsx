import type { Metadata } from "next";
import Link from "next/link";
import { AdCard, AdFrame, AdOutside, AdTop, AD_KENGAKU, Lines } from "@/components/ads/A8";
import { Prose, sectionOf } from "@/components/column-compact/Parts";
import { Items, NOTE, TsPage } from "@/components/tsuin/Parts";
import { QaList, type Qa } from "@/components/tsuin/Qa";
import { extractHubFaqs, getHubContent } from "@/lib/hub-content";
import { hubJsonLd } from "@/lib/hub-jsonld";
import { hubForRoute, hubMetadata } from "@/lib/hub-pages";
import { formatDate } from "@/lib/columns";

/* 受給が始まってから › 働く(2026-12-24 に作り直した。広告のあるページ)。
   上は運営者の指示文(shiji-koukoku-3page.md の3番)のまま。言い回しを変えない。
   その下に、前のページから残すと決めた中身(4つの働き方の表、道具2つ、質問8つ、関連ページへのリンク)を置く。
   文のもとは data/hubs/jukyuugo-hataraku.json(一覧・llms.txt・構造化データも同じ文を使う)。
   - 無料の窓口を、広告より上に置く。広告は3件(2026-12-25 に障害者雇用バンクを足した)
   - 広告のリンクは components/ads/A8.tsx のコードをそのまま使う */
const hub = hubForRoute("jukyuugo", "hataraku");
const content = getHubContent(hub.path)!;
const H1 = content.title;

export const metadata: Metadata = hubMetadata(hub);

const lines = (heading: string) => sectionOf(content.source, heading).split("\n").filter((l) => l.startsWith("- ")).map((l) => l.slice(2));
const FAQS = extractHubFaqs(content.source);
/* 前のページの質問8つは「Q.」つきのまま。下の3つ(よくある不安)は、指示文のとおり「Q.」なし */
const KEPT = 8;
const strip = (q: string) => q.replace(/^Q[.．]\s*/, "");
const QA_KEPT: Qa[] = FAQS.slice(0, KEPT).map((f) => ({ q: f.question, a: [f.answer.replace(/^A[.．]\s*/, "")] }));
const QA_NEW: Qa[] = FAQS.slice(KEPT).map((f) => ({ q: strip(f.question), a: [f.answer.replace(/^A[.．]\s*/, "")] }));

/* 構造化データは、画面の文のまま(下の3つの質問は「Q.」を外し、答えの頭の「A.」も外す) */
const base = hubJsonLd(hub, content);
const jsonLd = {
  ...base,
  "@graph": base["@graph"].map((node) => {
    const n = node as { "@type"?: string; mainEntity?: { name: string; acceptedAnswer: { text: string } }[] };
    if (n["@type"] !== "FAQPage" || !n.mainEntity) return node;
    return { ...n, mainEntity: n.mainEntity.map((q, i) => ({ ...q, name: i >= KEPT ? strip(q.name) : q.name, acceptedAnswer: { ...q.acceptedAnswer, text: q.acceptedAnswer.text.replace(/^A[.．]\s*/, "") } })) };
  }),
};

const MORE = [
  { title: "保険料 — 厚生年金に入ると、減るのではなく増える", href: "/jukyuugo/okane", label: "受給後のお金" },
  { title: "主治医に渡すメモの型", href: "/columns/shindansho-shurojokyo", label: "診断書の「就労状況」欄には何が書かれるのか" },
  { title: "書き方の型", href: "/joukyou/hatarakinagara", label: "働きながら申請する・受け取る" },
];

export default function Page() {
  return (
    <TsPage jsonLd={jsonLd} close>
      <div className="ts-head">
        <AdTop />
        <Link className="ts-back" href="/jukyuugo">← 受給が始まってから</Link>
        <h1>{H1}</h1>
        <p className="ts-lead is-b">働いているというだけで、すぐに止まるわけではありません。見られるのは、更新のときの診断書と、働き方の中身です。</p>
        <p className="ts-note">出典：厚生労働省・日本年金機構「精神の障害に係る等級判定ガイドライン」</p>
      </div>
      <section className="ts-sec" aria-labelledby="koushin">
        <h2 id="koushin">更新のときに、見られること</h2>
        <Lines list={lines("更新のときに、見られること")} />
      </section>
      <section className="ts-sec" aria-labelledby="michi">
        <h2 id="michi">少しずつ働きたい人の、3つの道</h2>
        <Lines list={lines("少しずつ働きたい人の、3つの道")} />
        <h3 className="ad-h3">就労移行支援とは</h3>
        <p className="ad-text">働く準備を、通いながら練習できる福祉サービスです。使えるのは原則2年まで。料金は前の年の所得で決まり、多くの人は無料で使っています。</p>
      </section>
      <section className="ts-sec" aria-labelledby="madoguchi">
        <h2 id="madoguchi">無料の公的な窓口</h2>
        <Lines list={lines("無料の公的な窓口")} />
        <AdFrame title="障害者雇用の求人を探す">
          <AdCard sub
            name="atGPジョブトレ"
            lines={[
              "うつ症状・発達障害など、症状ごとにコースが分かれた就労移行支援です。",
              "通える場所：東京（大手町・お茶の水・秋葉原）、横浜、名古屋、大阪（梅田）。平日に週4〜5日通える人が対象です。見学は本人だけで行きます。",
            ]}
            id="atgp" before={AD_KENGAKU}
          />
          <AdCard sub name="dodaチャレンジ" lines={["障害者手帳を持っている人向けの転職サービスです。60歳以上の人は対象外です。"]} id="doda" />
          <AdCard sub name="自分で求人を見比べたい人に" lines={["障害のある人向けの求人サイトです。企業の求人、ハローワークの求人、支援施設をまとめて探せます。"]} id="koyoubank" />
        </AdFrame>
      </section>
      <section className="ts-sec" aria-labelledby="hatarakikata">
        <h2 id="hatarakikata">まず、働き方が4つある</h2>
        <Prose source={sectionOf(content.source, "まず、働き方が4つある")} slug="" />
        <Items list={[
          { title: "自分の年収を、国の線に当てる", text: "20歳前の所得制限と、健康保険の扶養の線。入力は送信されません。", link: { href: "/dougu/kougin", label: "年収を当ててみる" } },
          { title: "次の更新まで、あと何日か", text: "年金証書の提出年月を入れるだけ。準備の順番も日付つきで出ます。", link: { href: "/dougu/koushin", label: "更新の日付を出す" } },
        ]} />
        <ul className="ad-lines">
          {MORE.map((m) => <li key={m.href}><b>{m.title}</b><Link href={m.href}>{m.label}</Link></li>)}
        </ul>
      </section>
      <section className="ts-sec is-8" aria-labelledby="faq">
        <h2 id="faq">よくある質問</h2>
        <QaList list={QA_KEPT} />
      </section>
      <section className="ts-sec is-8" aria-label="よくある不安">
        <QaList list={QA_NEW} />
      </section>
      {/* 枠の外に残るボタン(ページの終わり)。すぐ上に小さく「広告」と出す */}
      <AdOutside id="atgp" before={AD_KENGAKU} />
      <footer className="ts-foot">
        <p>出典：{sectionOf(content.source, "出典").split("\n").filter((l) => l.startsWith("- ")).map((l) => l.slice(2)).join("、")}</p>
        <p>最終更新 <time dateTime={content.dateModified}>{formatDate(content.dateModified)}</time></p>
        <p>{NOTE}</p>
      </footer>
    </TsPage>
  );
}
