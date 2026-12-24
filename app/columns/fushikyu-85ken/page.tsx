import type { Metadata } from "next";
import { NENKIN_REFERENCES } from "@/components/ColumnFooter";
import SourcePage from "@/components/column-compact/FromSource";
import articleSource, { lead } from "@/content/columns/fushikyu-85ken";
import { columnMetadata, getColumn } from "@/lib/columns";

/* 新しい原稿(docs/columns-compact-2026-12-24/fushikyu-85ken.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   部品は、原稿の書き方だけで決まる(auto)。 */
const column = { ...getColumn("fushikyu-85ken"), lead };
export const metadata: Metadata = columnMetadata(column);

export default function Page() {
  return <SourcePage auto references={[NENKIN_REFERENCES.seido]} column={column} source={articleSource}
    relatedSlugs={["fushikyuu-shinsa-seikyu", "shindansho-jittai-chigau", "nichijo-seikatsu-7koumoku"]} />;
}
