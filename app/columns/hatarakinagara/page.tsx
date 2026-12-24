import type { Metadata } from "next";
import SourcePage from "@/components/column-compact/FromSource";
import articleSource, { lead } from "@/content/columns/hatarakinagara";
import { columnMetadata, getColumn } from "@/lib/columns";

/* 新しい原稿(docs/columns-compact-2026-12-24/hatarakinagara.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   部品は、原稿の書き方だけで決まる(auto)。 */
const column = { ...getColumn("hatarakinagara"), lead };
export const metadata: Metadata = columnMetadata(column);

export default function Page() {
  return (
    <SourcePage auto linksAfter={{ "更新の90日前チェックリスト": { href: "/jukyuugo/hataraku", label: "受給が始まってから働くと、年金はどうなるか" } }}
      column={column}
      source={articleSource}
      relatedSlugs={[
        "moushitatesho-kakikata",
        "shinsatsu-mae-memo",
        "shindansho-kakunin",
        "shindansho-ishi-ni-tsutaeru",
        "shindansho-jittai-chigau",
      ]}
      references={[
        { label: "日本年金機構「障害基礎年金の受給要件・請求時期・年金額」", href: "https://www.nenkin.go.jp/service/jukyu/seido/shougainenkin/jukyu-yoken/20150514.html" },
        { label: "日本年金機構「精神の障害に係る等級判定ガイドライン」", href: "https://www.nenkin.go.jp/service/jukyu/seido/shougainenkin/ninteikijun/20160715.html" },
        { label: "日本年金機構「障害年金業務統計（令和6年度）」", href: "https://www.nenkin.go.jp/info/kokaitokei/johokokai/uneihyogikai/62.files/62-07.pdf" },
        { label: "ハローワーク「基本手当の所定給付日数」", href: "https://www.hellowork.mhlw.go.jp/help/question05.html" },
      ]}
    />
  );
}
