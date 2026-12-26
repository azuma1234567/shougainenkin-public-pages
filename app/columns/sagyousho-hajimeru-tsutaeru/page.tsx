import type { Metadata } from "next";
import SourcePage from "@/components/column-compact/FromSource";
import articleSource, { lead } from "@/content/columns/sagyousho-hajimeru-tsutaeru";
import { columnMetadata, getColumn } from "@/lib/columns";

/* 新しい原稿(docs/columns-compact-2026-12-24/sagyousho-hajimeru-tsutaeru.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   部品は、原稿の書き方だけで決まる(auto)。 */
const column = { ...getColumn("sagyousho-hajimeru-tsutaeru"), lead };
export const metadata: Metadata = columnMetadata(column);

export default function Page() {
  return (
    <SourcePage auto
      column={column}
      source={articleSource}
      relatedSlugs={[
        "shindansho-shurojokyo",
        "kougin-nenkin-tedori",
        "sagyousho-kayoenai",
        "shinsatsu-mae-memo",
        "muryou-soudan-psw",
      ]}
      references={[
        {
          label: "日本年金機構（厚生労働省の通知）「精神の障害に係る等級判定ガイドライン」",
          href: "https://www.nenkin.go.jp/service/jukyu/seido/shougainenkin/ninteikijun/20160715.files/A.pdf",
        },
        {
          label: "厚生労働省「障害年金の診断書(精神の障害用)記載要領」",
          href: "https://www.mhlw.go.jp/file/04-Houdouhappyou-12512000-Nenkinkyoku-Jigyoukanrika/0000130048.pdf",
        },
        {
          label: "厚生労働省「障害福祉サービス等」",
          href: "https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/hukushi_kaigo/shougaishahukushi/service/index.html",
        },
      ]}
    />
  );
}
