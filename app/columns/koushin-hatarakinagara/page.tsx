import type { Metadata } from "next";
import SourcePage from "@/components/column-compact/FromSource";
import articleSource, { lead } from "@/content/columns/koushin-hatarakinagara";
import { columnMetadata, getColumn } from "@/lib/columns";

/* 新しい原稿(docs/columns-compact-2026-12-24/koushin-hatarakinagara.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   部品は、原稿の書き方だけで決まる(auto)。 */
const column = { ...getColumn("koushin-hatarakinagara"), lead };
export const metadata: Metadata = columnMetadata(column);

export default function Page() {
  return (
    <SourcePage auto
      column={column}
      source={articleSource}
      relatedSlugs={[
        "koushin-kakuninhodo",
        "shindansho-shurojokyo",
        "kousei-3kyu-hataraku",
        "shikyuu-teishi-fukkatsu",
        "fushikyuu-shinsa-seikyu",
      ]}
      references={[
        {
          label: "日本年金機構「障害状態確認届（診断書）が届いたとき」",
          href: "https://www.nenkin.go.jp/service/jukyu/tetsuduki/shougai/jukyu/2019091905.html",
        },
        {
          label: "厚生労働省「障害年金の診断書(精神の障害用)記載要領」",
          href: "https://www.mhlw.go.jp/file/04-Houdouhappyou-12512000-Nenkinkyoku-Jigyoukanrika/0000130048.pdf",
        },
        {
          label: "日本年金機構（厚生労働省の通知）「精神の障害に係る等級判定ガイドライン」",
          href: "https://www.nenkin.go.jp/service/jukyu/seido/shougainenkin/ninteikijun/20160715.files/A.pdf",
        },
      ]}
    />
  );
}
