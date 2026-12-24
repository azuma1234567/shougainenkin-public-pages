import type { Metadata } from "next";
import { MHLW_REFERENCES, NENKIN_REFERENCES } from "@/components/ColumnFooter";
import articleSource, { lead } from "@/content/columns/shindansho-jittai-chigau";
import { columnMetadata, getColumn } from "@/lib/columns";
import SourcePage, { type SectionOpts } from "@/components/column-compact/FromSource";

/* 新しい原稿(docs/columns-compact-2026-12-24/shindansho-jittai-chigau.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   ここで決めるのは、どの節をどの部品で見せるかだけ。 */
const column = { ...getColumn("shindansho-jittai-chigau"), lead };
export const metadata: Metadata = columnMetadata(column);

const SECTIONS: Record<string, SectionOpts> = {
  "まず分ける — 事実の誤りか、評価の軽さか": { subs: "cards", tail: "Aは訂正を依頼できます" },
  "提出してしまった後にできること": { subs: "folds", open: null },
};

const RELATED = [
        "shindansho-kakunin",
        "shindansho-ishi-ni-tsutaeru",
        "fushikyuu-shinsa-seikyu",
        "koushin-kakuninhodo",
      ];
const REFERENCES = [NENKIN_REFERENCES.diagnosis, MHLW_REFERENCES.seishinGuideline];

export default function Page() {
  return <SourcePage column={column} source={articleSource} references={REFERENCES} relatedSlugs={RELATED} sectionOpts={SECTIONS} />;
}
