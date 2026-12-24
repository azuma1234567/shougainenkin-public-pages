import type { Metadata } from "next";

import articleSource, { lead } from "@/content/columns/shindansho-irai-timing";
import { columnMetadata, getColumn } from "@/lib/columns";
import SourcePage, { type SectionOpts } from "@/components/column-compact/FromSource";

/* 新しい原稿(docs/columns-compact-2026-12-24/shindansho-irai-timing.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   ここで決めるのは、どの節をどの部品で見せるかだけ。 */
const column = { ...getColumn("shindansho-irai-timing"), lead };
export const metadata: Metadata = columnMetadata(column);

const SECTIONS: Record<string, SectionOpts> = {
  "だから、取得の順番はこうなる": { subs: "steps", tail: "診断書を最後に持ってくるのが" },
  "依頼前に準備する3点セット": { subs: "steps", tail: "7項目以外にも" },
  "依頼は、3回の診察に分ける": { sub: { copy: "quote" }, tail: "3ステップに分ける最大の利点は" },
};

const RELATED = [
        "shinsatsu-mae-memo",
        "shindansho-kaitekurenai",
        "shindansho-kakunin",
        "shindansho-ishi-ni-tsutaeru",
      ];
const REFERENCES = [
  {
    "label": "日本年金機構「障害年金の診断書を作成する医師の方へ」",
    "href": "https://www.nenkin.go.jp/tokusetsu/ishimuke.html"
  },
  {
    "label": "日本年金機構「障害年金の請求手続き等に使用する診断書・関連書類」",
    "href": "https://www.nenkin.go.jp/shinsei/jukyu/shougai/shindansho/index.html"
  }
];

export default function Page() {
  return <SourcePage column={column} source={articleSource} references={REFERENCES} relatedSlugs={RELATED} sectionOpts={SECTIONS} />;
}
