import type { Metadata } from "next";

import articleSource, { lead } from "@/content/columns/nichijo-seikatsu-7koumoku";
import { columnMetadata, getColumn } from "@/lib/columns";
import SourcePage, { type SectionOpts } from "@/components/column-compact/FromSource";

/* 新しい原稿(docs/columns-compact-2026-12-24/nichijo-seikatsu-7koumoku.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   ここで決めるのは、どの節をどの部品で見せるかだけ。 */
const column = { ...getColumn("nichijo-seikatsu-7koumoku"), lead };
export const metadata: Metadata = columnMetadata(column);

const SECTIONS: Record<string, SectionOpts> = {
  "7項目は何を見ているのか": { steps: true },
  "7項目ごとの「伝わらない言い方」と「伝わる言い方」": { subs: "pick", tail: "右側の言い方に共通しているのは" },
};

const RELATED = [
        "shinsatsu-mae-memo",
        "shindansho-kakunin",
        "tokyu-hantei-guideline",
        "shindansho-ishi-ni-tsutaeru",
        "shoshinbi-wakaranai",
      ];
const REFERENCES = [
        {
                "label": "日本年金機構「障害年金の診断書を作成する医師の方へ」",
                "href": "https://www.nenkin.go.jp/shinsei/jukyu/shougai/shindansho/sakusei.html"
        },
        {
                "label": "日本年金機構「精神の障害に係る等級判定ガイドライン」",
                "href": "https://www.nenkin.go.jp/service/jukyu/seido/shougainenkin/ninteikijun/20160715.html"
        }
];

export default function Page() {
  return <SourcePage column={column} source={articleSource} references={REFERENCES} relatedSlugs={RELATED} sectionOpts={SECTIONS} />;
}
