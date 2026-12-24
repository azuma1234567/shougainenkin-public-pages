import type { Metadata } from "next";
import SourcePage from "@/components/column-compact/FromSource";
import articleSource, { lead } from "@/content/columns/jukyuugo-tetsuduki";
import { columnMetadata, getColumn } from "@/lib/columns";

/* 新しい原稿(docs/columns-compact-2026-12-24/jukyuugo-tetsuduki.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   部品は、原稿の書き方だけで決まる(auto)。 */
const column = { ...getColumn("jukyuugo-tetsuduki"), lead };
export const metadata: Metadata = columnMetadata(column);

export default function Page() {
  return (
    <SourcePage auto
      column={column}
      source={articleSource}
      relatedSlugs={[
        "hikazei-shuunyuu",
        "koushin-kakuninhodo",
        "ikura-moraeru",
        "hatachi-mae",
      ]}
      references={[
        {
          label: "日本年金機構「障害年金生活者支援給付金の概要」",
          href: "https://www.nenkin.go.jp/service/jukyu/seido/sonota-kyufu/shienkyufukin/syougai.html",
        },
        {
          label: "日本年金機構「国民年金保険料の法定免除制度」",
          href: "https://www.nenkin.go.jp/service/kokunen/menjo/20140710.html",
        },
        {
          label:
            "日本年金機構「20歳前の傷病による障害基礎年金にかかる支給制限等」",
          href: "https://www.nenkin.go.jp/service/jukyu/seido/shougainenkin/jukyu-yoken/20200805.html",
        },
        {
          label:
            "厚生労働省「年金証書等の写しによる精神障害者保健福祉手帳の障害等級の認定事務について」",
          href: "https://www.mhlw.go.jp/web/t_doc?dataId=00ta4623&dataType=1&pageNo=1",
        },
      ]}
    />
  );
}
