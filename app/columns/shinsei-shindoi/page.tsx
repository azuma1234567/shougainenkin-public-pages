import type { Metadata } from "next";
import SourcePage from "@/components/column-compact/FromSource";
import articleSource, { lead } from "@/content/columns/shinsei-shindoi";
import { columnMetadata, getColumn } from "@/lib/columns";

/* 新しい原稿(docs/columns-compact-2026-12-24/shinsei-shindoi.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   部品は、原稿の書き方だけで決まる(auto)。 */
const column = { ...getColumn("shinsei-shindoi"), lead };
export const metadata: Metadata = columnMetadata(column);

export default function Page() {
  return (
    <SourcePage auto
      column={column}
      source={articleSource}
      relatedSlugs={["nenkin-jimusho-soudan","moushitatesho-kakikata","shinsei-kikan"]}
      references={[
      {
            "label": "日本年金機構「障害年金」",
            "href": "https://www.nenkin.go.jp/service/jukyu/shougainenkin/"
      }
]}
    />
  );
}
