import type { Metadata } from "next";
import SourcePage from "@/components/column-compact/FromSource";
import articleSource, { lead } from "@/content/columns/shinsa-shikumi-nintei-i";
import { columnMetadata, getColumn } from "@/lib/columns";

/* 新しい原稿(docs/columns-compact-2026-12-24/shinsa-shikumi-nintei-i.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   部品は、原稿の書き方だけで決まる(auto)。 */
const column = { ...getColumn("shinsa-shikumi-nintei-i"), lead };
export const metadata: Metadata = columnMetadata(column);

export default function Page() {
  return (
    <SourcePage auto
      column={column}
      source={articleSource}
      relatedSlugs={["nichijo-seikatsu-7koumoku","tokyu-hantei-guideline","moushitatesho-kakikata"]}
      references={[
      {
            "label": "日本年金機構「障害年金」",
            "href": "https://www.nenkin.go.jp/service/jukyu/shougainenkin/"
      },
      {
            "label": "日本年金機構「国民年金・厚生年金保険 障害認定基準」",
            "href": "https://www.nenkin.go.jp/service/jukyu/shougainenkin/ninteikijun/"
      },
      {
            "label": "厚生労働省「精神の障害に係る等級判定ガイドライン」",
            "href": "https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000130379.html"
      }
]}
    />
  );
}
