import type { Metadata } from "next";
import SourcePage from "@/components/column-compact/FromSource";
import {
  MHLW_REFERENCES,
  NENKIN_REFERENCES,
} from "@/components/ColumnFooter";
import articleSource, { lead } from "@/content/columns/hitorigurashi-furi";
import { columnMetadata, getColumn } from "@/lib/columns";

/* 新しい原稿(docs/columns-compact-2026-12-24/hitorigurashi-furi.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   部品は、原稿の書き方だけで決まる(auto)。 */
const column = { ...getColumn("hitorigurashi-furi"), lead };
export const metadata: Metadata = columnMetadata(column);

export default function Page() {
  return (
    <SourcePage auto
      column={column}
      source={articleSource}
      relatedSlugs={[
        "nichijo-seikatsu-7koumoku",
        "shinsatsu-mae-memo",
        "koushin-kakuninhodo",
      ]}
      references={[
        MHLW_REFERENCES.seishinGuideline,
        NENKIN_REFERENCES.diagnosis,
      ]}
    />
  );
}
