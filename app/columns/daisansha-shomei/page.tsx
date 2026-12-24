import type { Metadata } from "next";
import SourcePage from "@/components/column-compact/FromSource";
import articleSource, { lead } from "@/content/columns/daisansha-shomei";
import { columnMetadata, getColumn } from "@/lib/columns";

/* 新しい原稿(docs/columns-compact-2026-12-24/daisansha-shomei.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   部品は、原稿の書き方だけで決まる(auto)。 */
const column = { ...getColumn("daisansha-shomei"), lead };
export const metadata: Metadata = columnMetadata(column);

export default function Page() {
  return (
    <SourcePage auto
      column={column}
      source={articleSource}
      relatedSlugs={["shoshinbi-karute-nashi", "shoshinbi-haiin", "jushinjokyo-shomeisho"]}
      references={[
      {
            "label": "日本年金機構「初診日に関する第三者からの申立書を提出するとき」",
            "href": "https://www.nenkin.go.jp/shinsei/jukyu/shougai/shindansho/2018042601.html"
      },
      {
            "label": "日本年金機構「受診状況等証明書を提出するとき」",
            "href": "https://www.nenkin.go.jp/shinsei/jukyu/shougai/shindansho/20140421-20.html"
      },
      {
            "label": "日本年金機構「障害年金の請求手続き等に使用する診断書・関連書類」",
            "href": "https://www.nenkin.go.jp/shinsei/jukyu/shougai/shindansho/index.html"
      }
]}
    />
  );
}
