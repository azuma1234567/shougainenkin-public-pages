import type { Metadata } from "next";

import articleSource, { lead } from "@/content/columns/moushitatesho-kakikata";
import { columnMetadata, getColumn } from "@/lib/columns";
import { NENKIN_REFERENCES } from "@/components/ColumnFooter";
import SourcePage, { type SectionOpts } from "@/components/column-compact/FromSource";

/* 新しい原稿(docs/columns-compact-2026-12-24/moushitatesho-kakikata.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   ここで決めるのは、どの節をどの部品で見せるかだけ。 */
const column = { ...getColumn("moushitatesho-kakikata"), lead };
export const metadata: Metadata = columnMetadata(column);

const SECTIONS: Record<string, SectionOpts> = {
  "同じ事実が、書き方でこう変わる": { subs: "cards", tail: "書き直し前が" },
  "記入例 — うつ病・発病から現在まで": { subs: "folds", tail: "この4枠で" },
  "一気に書かない。記録を溜めてから整える": { steps: true },
};

const RELATED = [
        "moushitatesho-a4-insatsu",
        "shinsatsu-mae-memo",
        "moushitatesho-kikan-kugiri",
        "shindansho-ishi-ni-tsutaeru",
      ];
const REFERENCES = [
        NENKIN_REFERENCES.moushitatesho,
        NENKIN_REFERENCES.seido,
      ];

export default function Page() {
  return <SourcePage column={column} source={articleSource} references={REFERENCES} relatedSlugs={RELATED} sectionOpts={SECTIONS} />;
}
