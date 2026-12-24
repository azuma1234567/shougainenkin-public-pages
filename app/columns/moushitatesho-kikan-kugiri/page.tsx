import type { Metadata } from "next";

import articleSource, { lead } from "@/content/columns/moushitatesho-kikan-kugiri";
import { columnMetadata, getColumn } from "@/lib/columns";
import SourcePage, { type SectionOpts } from "@/components/column-compact/FromSource";

/* 新しい原稿(docs/columns-compact-2026-12-24/moushitatesho-kikan-kugiri.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   ここで決めるのは、どの節をどの部品で見せるかだけ。 */
const column = { ...getColumn("moushitatesho-kikan-kugiri"), lead };
export const metadata: Metadata = columnMetadata(column);

const SECTIONS: Record<string, SectionOpts> = {
  "区切りの3原則": { subs: "steps" },
  "区切り目になりやすい出来事": { checks: true },
  "つまずきパターン別の区切り方": { subs: "folds" },
  "区切るときに気をつける3つ": { subs: "cards", tail: "3つに共通するのは" },
  "一気に書かない。5つの手順": { steps: true },
};

const RELATED = [
        "moushitatesho-mijushin-kikan",
        "moushitatesho-a4-insatsu",
        "hatarakinagara",
        "hitorigurashi-furi",
      ];
const REFERENCES = [
        {
                "label": "日本年金機構「病歴・就労状況等申立書（続紙）」",
                "href": "https://www.nenkin.go.jp/shinsei/jukyu/shougai/shindansho/20140516.files/03.pdf"
        },
        {
                "label": "日本年金機構「障害基礎年金を受けられるとき」",
                "href": "https://www.nenkin.go.jp/service/jukyu/tetsuduki/shougai/seikyu/20140519-01.html"
        }
];

export default function Page() {
  return <SourcePage column={column} source={articleSource} references={REFERENCES} relatedSlugs={RELATED} sectionOpts={SECTIONS} />;
}
