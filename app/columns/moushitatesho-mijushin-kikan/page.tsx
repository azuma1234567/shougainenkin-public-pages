import type { Metadata } from "next";

import articleSource, { lead } from "@/content/columns/moushitatesho-mijushin-kikan";
import { columnMetadata, getColumn } from "@/lib/columns";
import { NENKIN_REFERENCES } from "@/components/ColumnFooter";
import SourcePage, { type SectionOpts } from "@/components/column-compact/FromSource";

/* 新しい原稿(docs/columns-compact-2026-12-24/moushitatesho-mijushin-kikan.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   ここで決めるのは、どの節をどの部品で見せるかだけ。 */
const column = { ...getColumn("moushitatesho-mijushin-kikan"), lead };
export const metadata: Metadata = columnMetadata(column);

const SECTIONS: Record<string, SectionOpts> = {
  "未受診の理由は、5つのパターンに分かれる": { subs: "steps", tail: "複数が重なることもあります" },
  "パターン別の記入例": { subs: "pick", tail: "5つの例は、どれも同じ順番で" },
};

const RELATED = [
        "moushitatesho-kikan-kugiri",
        "moushitatesho-kakikata",
        "sokyuu-seikyuu",
      ];
const REFERENCES = [
        NENKIN_REFERENCES.moushitatesho,
        NENKIN_REFERENCES.seido,
      ];

export default function Page() {
  return <SourcePage column={column} source={articleSource} references={REFERENCES} relatedSlugs={RELATED} sectionOpts={SECTIONS} />;
}
