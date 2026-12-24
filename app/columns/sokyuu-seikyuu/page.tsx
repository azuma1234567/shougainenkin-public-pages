import type { Metadata } from "next";
import SourcePage from "@/components/column-compact/FromSource";
import articleSource, { lead } from "@/content/columns/sokyuu-seikyuu";
import { columnMetadata, getColumn } from "@/lib/columns";

/* 新しい原稿(docs/columns-compact-2026-12-24/sokyuu-seikyuu.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   部品は、原稿の書き方だけで決まる(auto)。 */
const column = { ...getColumn("sokyuu-seikyuu"), lead };
export const metadata: Metadata = columnMetadata(column);

export default function Page() {
  return (
    <SourcePage auto
      column={column}
      source={articleSource}
      relatedSlugs={["ninteibi-jigojusho","shoshinbi-wakaranai","shindansho-kaitekurenai"]}
      references={[
        {
                "label": "日本年金機構「障害厚生年金を受けられるとき」",
                "href": "https://www.nenkin.go.jp/service/jukyu/tetsuduki/shougai/seikyu/20140519-02.html"
        },
        {
                "label": "日本年金機構「年金の時効」",
                "href": "https://www.nenkin.go.jp/service/jukyu/seido/kyotsu/shikyu/20140421-01.html"
        },
        {
                "label": "日本年金機構「令和8年度の年金額」",
                "href": "https://www.nenkin.go.jp/oshirase/taisetu/kojin/2026/202604/0401.html"
        }
]}
    />
  );
}
