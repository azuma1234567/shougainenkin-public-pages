import type { Metadata } from "next";
import SourcePage from "@/components/column-compact/FromSource";
import articleSource, { lead } from "@/content/columns/shindansho-shurojokyo";
import { columnMetadata, getColumn } from "@/lib/columns";

/* 新しい原稿(docs/columns-compact-2026-12-24/shindansho-shurojokyo.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   部品は、原稿の書き方だけで決まる(auto)。 */
const column = { ...getColumn("shindansho-shurojokyo"), lead };
export const metadata: Metadata = columnMetadata(column);

export default function Page() {
  return (
    <SourcePage auto linksAfter={{ "同じ状況の人が、どうなったか": { href: "/jukyuugo/hataraku", label: "働きはじめたら、障害年金は止まるのか" } }}
      column={column}
      source={articleSource}
      relatedSlugs={[
        "shinsatsu-mae-memo",
        "shougaisha-koyou-nenkin",
        "shindansho-kakunin",
        "koushin-hatarakinagara",
        "nichijo-seikatsu-7koumoku",
      ]}
      references={[
        {
          label: "厚生労働省「障害年金の診断書(精神の障害用)記載要領」",
          href: "https://www.mhlw.go.jp/file/04-Houdouhappyou-12512000-Nenkinkyoku-Jigyoukanrika/0000130048.pdf",
        },
        {
          label: "日本年金機構（厚生労働省の通知）「精神の障害に係る等級判定ガイドライン」",
          href: "https://www.nenkin.go.jp/service/jukyu/seido/shougainenkin/ninteikijun/20160715.files/A.pdf",
        },
        {
          label: "日本年金機構「障害年金の請求手続き等に使用する診断書・関連書類」",
          href: "https://www.nenkin.go.jp/shinsei/jukyu/shougai/shindansho/index.html",
        },
      ]}
    />
  );
}
