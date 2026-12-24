import type { Metadata } from "next";
import SourcePage from "@/components/column-compact/FromSource";
import articleSource, { lead } from "@/content/columns/ikura-moraeru";
import { columnMetadata, getColumn } from "@/lib/columns";

/* 新しい原稿(docs/columns-compact-2026-12-24/ikura-moraeru.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   部品は、原稿の書き方だけで決まる(auto)。 */
const column = { ...getColumn("ikura-moraeru"), lead };
export const metadata: Metadata = columnMetadata(column);

export default function Page() {
  return (
    <SourcePage auto
      column={column}
      source={articleSource}
      relatedSlugs={["kiso-kousei-chigai", "sokyuu-seikyuu", "hatarakinagara"]}
      references={[
      {
            "label": "日本年金機構「令和8年度の年金額および年金生活者支援給付金支給金額の改定について」",
            "href": "https://www.nenkin.go.jp/tokusetsu/nenkingakutou_kaitei.html"
      },
      {
            "label": "日本年金機構「障害年金ガイド」",
            "href": "https://www.nenkin.go.jp/service/pamphlet/kyufu.html"
      },
      {
            "label": "日本年金機構「20歳前の傷病による障害基礎年金にかかる支給制限等」",
            "href": "https://www.nenkin.go.jp/service/jukyu/seido/shougainenkin/jukyu-yoken/20200805.html"
      }
]}
    />
  );
}
