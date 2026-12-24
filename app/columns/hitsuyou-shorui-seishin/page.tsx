import type { Metadata } from "next";

import articleSource, { lead } from "@/content/columns/hitsuyou-shorui-seishin";
import { columnMetadata, getColumn } from "@/lib/columns";
import SourcePage, { type SectionOpts } from "@/components/column-compact/FromSource";

/* 新しい原稿(docs/columns-compact-2026-12-24/hitsuyou-shorui-seishin.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   ここで決めるのは、どの節をどの部品で見せるかだけ。 */
const column = { ...getColumn("hitsuyou-shorui-seishin"), lead };
export const metadata: Metadata = columnMetadata(column);

const SECTIONS: Record<string, SectionOpts> = {
  "全員に必要な書類": { checks: true },
  "ケース別の追加書類": { subs: "folds", open: null },
  "取得の順番 — ここを間違えると二度手間になる": { subs: "steps" },
  "提出前の最終確認リスト": { checks: true },
};

const RELATED = ["nenkin-jimusho-soudan","jushinjokyo-shomeisho","shindansho-irai-timing"];
const REFERENCES = [
  {
    "label": "日本年金機構「障害基礎年金を受けられるとき」",
    "href": "https://www.nenkin.go.jp/service/jukyu/tetsuduki/shougai/seikyu/20140519-01.html"
  },
  {
    "label": "日本年金機構「障害厚生年金を受けられるとき」",
    "href": "https://www.nenkin.go.jp/service/jukyu/tetsuduki/shougai/seikyu/20140519-02.html"
  }
];

export default function Page() {
  return <SourcePage column={column} source={articleSource} references={REFERENCES} relatedSlugs={RELATED} sectionOpts={SECTIONS} />;
}
