import type { Metadata } from "next";
import SourcePage from "@/components/column-compact/FromSource";
import { NENKIN_REFERENCES } from "@/components/ColumnFooter";
import articleSource, { lead } from "@/content/columns/tekio-shogai-shogai-nenkin";
import { columnMetadata, getColumn } from "@/lib/columns";

/* 新しい原稿(docs/columns-compact-2026-12-24/tekio-shogai-shogai-nenkin.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   部品は、原稿の書き方だけで決まる(auto)。 */
const column = { ...getColumn("tekio-shogai-shogai-nenkin"), lead };
export const metadata: Metadata = columnMetadata(column);

export default function Page() {
  return (
    <SourcePage auto
      column={column}
      source={articleSource}
      relatedSlugs={[
        "taishou-shoubyou-kyoukai",
        "shoshinbi-wakaranai",
        "shoubyou-teatekin",
        "shinsatsu-mae-memo",
      ]}
      references={[
        NENKIN_REFERENCES.seido,
        NENKIN_REFERENCES.jukyuYoken,
        NENKIN_REFERENCES.firstVisit,
      ]}
    />
  );
}
