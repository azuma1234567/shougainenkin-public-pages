import type { Metadata } from "next";
import SourcePage from "@/components/column-compact/FromSource";
import articleSource, { lead } from "@/content/columns/kiso-kousei-chigai";
import { columnMetadata, getColumn } from "@/lib/columns";

/* 新しい原稿(docs/columns-compact-2026-12-24/kiso-kousei-chigai.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   部品は、原稿の書き方だけで決まる(auto)。 */
const column = { ...getColumn("kiso-kousei-chigai"), lead };
export const metadata: Metadata = columnMetadata(column);

export default function Page() {
  return (
    <SourcePage auto
      column={column}
      source={articleSource}
      relatedSlugs={["ikura-moraeru", "shoshinbi-wakaranai", "nofu-yoken"]}
      references={[
      {
            "label": "日本年金機構「障害基礎年金の受給要件・請求時期・年金額」",
            "href": "https://www.nenkin.go.jp/service/jukyu/seido/shougainenkin/jukyu-yoken/20150514.html"
      },
      {
            "label": "日本年金機構「障害厚生年金の受給要件・請求時期・年金額」",
            "href": "https://www.nenkin.go.jp/service/jukyu/seido/shougainenkin/jukyu-yoken/20150401-02.html"
      },
      {
            "label": "日本年金機構「年金の併給または選択」",
            "href": "https://www.nenkin.go.jp/service/jukyu/seido/kyotsu/shikyu/20140421-02.html"
      }
]}
    />
  );
}
