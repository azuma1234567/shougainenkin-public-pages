import type { Metadata } from "next";

import articleSource, { lead } from "@/content/columns/shindansho-tanomikata";
import { columnMetadata, getColumn } from "@/lib/columns";
import SourcePage, { type SectionOpts } from "@/components/column-compact/FromSource";

/* 新しい原稿(docs/columns-compact-2026-12-24/shindansho-tanomikata.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   ここで決めるのは、どの節をどの部品で見せるかだけ。 */
const column = { ...getColumn("shindansho-tanomikata"), lead };
export const metadata: Metadata = columnMetadata(column);

const SECTIONS: Record<string, SectionOpts> = {
  "頼むタイミング — いつ言うか、3つの条件": { subs: "steps", tail: "「診察のどのタイミングで言う" },
  "切り出し方の台本 — 3パターン": { sub: { copy: "quote" } },
  "言ってはいけないNGワード": { boxes: true },
  "「頼めない」の正体を分解する": { subs: "folds", open: null },
};

const RELATED = [
        "shindansho-irai-timing",
        "shinsatsu-mae-memo",
        "shindansho-kakunin",
        "shindansho-ishi-ni-tsutaeru",
      ];
const REFERENCES = [
        {
          label: "日本年金機構「診断書・関連書類」",
          href: "https://www.nenkin.go.jp/shinsei/jukyu/shougai/shindansho/index.html",
        },
        {
          label: "日本年金機構「障害年金を請求する方の手続き」",
          href: "https://www.nenkin.go.jp/service/jukyu/tetsuduki/shougai/seikyu/index.html",
        },
      ];

export default function Page() {
  return <SourcePage column={column} source={articleSource} references={REFERENCES} relatedSlugs={RELATED} sectionOpts={SECTIONS} />;
}
