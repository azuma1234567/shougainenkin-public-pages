import type { Metadata } from "next";
import SourcePage from "@/components/column-compact/FromSource";
import { NENKIN_REFERENCES } from "@/components/ColumnFooter";
import articleSource, { lead } from "@/content/columns/nofu-yoken";
import { columnMetadata, getColumn } from "@/lib/columns";

/* 新しい原稿(docs/columns-compact-2026-12-24/nofu-yoken.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   部品は、原稿の書き方だけで決まる(auto)。 */
const column = { ...getColumn("nofu-yoken"), lead };
export const metadata: Metadata = columnMetadata(column);

export default function Page() {
  return (
    <SourcePage auto
      column={column}
      source={articleSource}
      relatedSlugs={[
        "shoshinbi-wakaranai",
        "hatachi-mae",
        "shoshinbi-karute-nashi",
        "nenkin-jimusho-soudan",
        "techou-to-nenkin",
      ]}
      references={[
        NENKIN_REFERENCES.jukyuYoken,
        NENKIN_REFERENCES.beforeTwenty,
        NENKIN_REFERENCES.seido,
      ]}
    />
  );
}
