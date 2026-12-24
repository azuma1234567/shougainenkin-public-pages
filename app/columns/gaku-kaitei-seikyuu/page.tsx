import type { Metadata } from "next";

import articleSource, { lead } from "@/content/columns/gaku-kaitei-seikyuu";
import { columnMetadata, getColumn } from "@/lib/columns";
import SourcePage, { type SectionOpts } from "@/components/column-compact/FromSource";

/* 新しい原稿(docs/columns-compact-2026-12-24/gaku-kaitei-seikyuu.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   ここで決めるのは、どの節をどの部品で見せるかだけ。 */
const column = { ...getColumn("gaku-kaitei-seikyuu"), lead };
export const metadata: Metadata = columnMetadata(column);

const SECTIONS: Record<string, SectionOpts> = {
  "空振りしたときの代償": { subs: "cards", tail: "却下決定に不服があるときは" },
  "出す前のセルフチェック7項目": { subs: "checks" },
};

const RELATED = ["koushin-kakuninhodo", "shikyuu-teishi-fukkatsu", "tokyu-hantei-guideline"];
const REFERENCES = [
      {
            "label": "日本年金機構「障害の程度が変わったとき」",
            "href": "https://www.nenkin.go.jp/service/jukyu/tetsuduki/shougai/jukyu/20140421-24.html"
      },
      {
            "label": "日本年金機構「障害給付 額改定請求書（様式・記入例）」",
            "href": "https://www.nenkin.go.jp/shinsei/jukyu/shougai/20180213.html"
      },
      {
            "label": "厚生労働省「精神の障害に係る等級判定ガイドライン」",
            "href": "https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000130379.html"
      }
];

export default function Page() {
  return <SourcePage column={column} source={articleSource} references={REFERENCES} relatedSlugs={RELATED} sectionOpts={SECTIONS} />;
}
