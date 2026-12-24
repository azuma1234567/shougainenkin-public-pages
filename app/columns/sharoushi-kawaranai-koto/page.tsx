import type { Metadata } from "next";
import { NENKIN_REFERENCES } from "@/components/ColumnFooter";
import SourcePage from "@/components/column-compact/FromSource";
import articleSource, { lead } from "@/content/columns/sharoushi-kawaranai-koto";
import { columnMetadata, getColumn } from "@/lib/columns";

/* 新しい原稿(docs/columns-compact-2026-12-24/sharoushi-kawaranai-koto.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   部品は、原稿の書き方だけで決まる(auto)。 */
const column = { ...getColumn("sharoushi-kawaranai-koto"), lead };
export const metadata: Metadata = columnMetadata(column);

export default function Page() {
  return <SourcePage auto references={[NENKIN_REFERENCES.seido]} column={column} source={articleSource}
    relatedSlugs={["jibun-de-shinsei", "shindansho-ishi-ni-tsutaeru", "fushikyuu-shinsa-seikyu"]} />;
}
