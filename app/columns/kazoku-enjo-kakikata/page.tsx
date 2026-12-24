import type { Metadata } from "next";
import SourcePage from "@/components/column-compact/FromSource";
import articleSource, { lead } from "@/content/columns/kazoku-enjo-kakikata";
import { columnMetadata, getColumn } from "@/lib/columns";

/* 新しい原稿(docs/columns-compact-2026-12-24/kazoku-enjo-kakikata.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   部品は、原稿の書き方だけで決まる(auto)。 */
const column = { ...getColumn("kazoku-enjo-kakikata"), lead };
export const metadata: Metadata = columnMetadata(column);

export default function Page() {
  return (
    <SourcePage auto
      column={column}
      source={articleSource}
      relatedSlugs={[
        "moushitatesho-kakikata",
        "nichijo-seikatsu-7koumoku",
        "moushitatesho-kikan-kugiri",
      ]}
      references={[
        {
          label: "日本年金機構「病歴・就労状況等申立書」",
          href: "https://www.nenkin.go.jp/shinsei/jukyu/shougai/shindansho/20140516.files/03.pdf",
        },
        {
          label: "日本年金機構「精神の障害に係る等級判定ガイドライン」",
          href: "https://www.nenkin.go.jp/service/jukyu/seido/shougainenkin/ninteikijun/20160715.html",
        },
      ]}
    />
  );
}
