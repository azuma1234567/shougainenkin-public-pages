import type { Metadata } from "next";
import SourcePage from "@/components/column-compact/FromSource";
import articleSource, { lead } from "@/content/columns/muryou-soudan-psw";
import { columnMetadata, getColumn } from "@/lib/columns";

/* 新しい原稿(docs/columns-compact-2026-12-24/muryou-soudan-psw.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   部品は、原稿の書き方だけで決まる(auto)。 */
const column = { ...getColumn("muryou-soudan-psw"), lead };
export const metadata: Metadata = columnMetadata(column);

export default function Page() {
  return (
    <SourcePage auto
      column={column}
      source={articleSource}
      relatedSlugs={[
        "sharoushi-kawaranai-koto",
        "nenkin-jimusho-soudan",
        "jibun-de-shinsei",
        "sagyousho-hajimeru-tsutaeru",
        "shinsei-shindoi",
      ]}
      references={[
        {
          label: "日本年金機構「予約相談について」",
          href: "https://www.nenkin.go.jp/section/guidance/yoyaku.html",
        },
        {
          label: "厚生労働省「障害福祉サービスの内容」",
          href: "https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/hukushi_kaigo/shougaishahukushi/service/naiyou.html",
        },
        {
          label: "日本年金機構「病歴・就労状況等申立書を提出するとき」",
          href: "https://www.nenkin.go.jp/shinsei/jukyu/shougai/shindansho/20140516.html",
        },
      ]}
    />
  );
}
