import type { Metadata } from "next";
import SourcePage from "@/components/column-compact/FromSource";
import articleSource, { lead } from "@/content/columns/shougaisha-koyou-nenkin";
import { columnMetadata, getColumn } from "@/lib/columns";

/* 新しい原稿(docs/columns-compact-2026-12-24/shougaisha-koyou-nenkin.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   部品は、原稿の書き方だけで決まる(auto)。 */
const column = { ...getColumn("shougaisha-koyou-nenkin"), lead };
export const metadata: Metadata = columnMetadata(column);

export default function Page() {
  return (
    <SourcePage auto
      column={column}
      source={articleSource}
      relatedSlugs={["hatarakinagara","techou-to-nenkin","koushin-kakuninhodo"]}
      references={[
        {
                "label": "日本年金機構「障害認定基準（精神の障害）」",
                "href": "https://www.nenkin.go.jp/service/jukyu/shougainenkin/ninteikijun/20140604.files/3-1-8.pdf"
        },
        {
                "label": "日本年金機構「精神の障害に係る等級判定ガイドライン」",
                "href": "https://www.nenkin.go.jp/service/jukyu/seido/shougainenkin/ninteikijun/20160715.html"
        },
        {
                "label": "日本年金機構「20歳前傷病による障害基礎年金の支給制限」",
                "href": "https://www.nenkin.go.jp/service/jukyu/seido/shougainenkin/jukyu-yoken/20200805.html"
        }
]}
    />
  );
}
