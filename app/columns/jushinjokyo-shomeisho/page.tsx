import type { Metadata } from "next";

import articleSource, { lead } from "@/content/columns/jushinjokyo-shomeisho";
import { columnMetadata, getColumn } from "@/lib/columns";
import SourcePage, { type SectionOpts } from "@/components/column-compact/FromSource";
import { sectionOf } from "@/components/column-compact/Parts";

/* 新しい原稿(docs/columns-compact-2026-12-24/jushinjokyo-shomeisho.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   ここで決めるのは、どの節をどの部品で見せるかだけ。 */
const column = { ...getColumn("jushinjokyo-shomeisho"), lead };
export const metadata: Metadata = columnMetadata(column);

/* 本文「頼み方」の5つを HowTo で出す。手順の文は原稿から取り出すので、画面と一字一句同じ */
const STEPS = sectionOf(articleSource, "頼み方 — 電話1本で、4つ聞く").split("\n").filter((line) => /^\d+\.\s/.test(line)).map((line) => line.replace(/^\d+\.\s*/, ""));
const HOW_TO_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: "受診状況等証明書を病院に依頼する流れ",
  description: "障害年金の初診日を証明する受診状況等証明書を、初診の病院に依頼して受け取るまでの5ステップ。",
  step: STEPS.map((text, index) => ({ "@type": "HowToStep", position: index + 1, text })),
};

const SECTIONS: Record<string, SectionOpts> = {
  "頼み方 — 電話1本で、4つ聞く": { steps: true, copy: "rule" },
  "郵送で頼むとき": { checks: true, copy: "rule" },
  "カルテがない、病院がないとき": { subs: "folds" },
};

const RELATED = [
        "shoshinbi-wakaranai",
        "shoshinbi-karute-nashi",
        "shoshinbi-haiin",
        "nenkin-jimusho-soudan",
        "hitsuyou-shorui-seishin",
        "shindansho-irai-timing",
      ];
const REFERENCES = [
  {
    "label": "日本年金機構「障害年金の請求手続き等に使用する診断書・関連書類」",
    "href": "https://www.nenkin.go.jp/shinsei/jukyu/shougai/shindansho/index.html"
  },
  {
    "label": "日本年金機構「初診日」",
    "href": "https://www.nenkin.go.jp/service/yougo/sagyo/syosinbi.html"
  }
];

export default function Page() {
  return <SourcePage column={column} source={articleSource} references={REFERENCES} relatedSlugs={RELATED} sectionOpts={SECTIONS} extraJsonLd={[HOW_TO_JSON_LD]} faqFirst={6} />;
}
