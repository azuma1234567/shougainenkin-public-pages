import type { Metadata } from "next";
import SourcePage from "@/components/column-compact/FromSource";
import articleSource, { lead } from "@/content/columns/shoubyou-teatekin";
import { columnMetadata, getColumn } from "@/lib/columns";

/* 新しい原稿(docs/columns-compact-2026-12-24/shoubyou-teatekin.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   部品は、原稿の書き方だけで決まる(auto)。 */
const column = { ...getColumn("shoubyou-teatekin"), lead };
export const metadata: Metadata = columnMetadata(column);

export default function Page() {
  return (
    <SourcePage auto
      column={column}
      source={articleSource}
      relatedSlugs={["ninteibi-jigojusho", "hatarakinagara", "shoshinbi-wakaranai"]}
      references={[
        { label: "協会けんぽ「傷病手当金」", href: "https://www.kyoukaikenpo.or.jp/benefit/injury_and_sickness_allowance/index.html" },
        { label: "協会けんぽ「電子申請システムQ&A」", href: "https://www.kyoukaikenpo.or.jp/electronic_application/faq/index.html" },
        { label: "日本年金機構「障害基礎年金の受給要件・請求時期・年金額」", href: "https://www.nenkin.go.jp/service/jukyu/seido/shougainenkin/jukyu-yoken/20150514.html" },
        { label: "ハローワーク「基本手当・受給期間延長」", href: "https://www.hellowork.mhlw.go.jp/help/question05.html" },
      ]}
    />
  );
}
