import type { Metadata } from "next";
import { MHLW_REFERENCES, NENKIN_REFERENCES } from "@/components/ColumnFooter";
import articleSource, { lead } from "@/content/columns/shindansho-kakunin";
import { columnMetadata, getColumn } from "@/lib/columns";
import SourcePage, { type SectionOpts } from "@/components/column-compact/FromSource";

/* 新しい原稿(docs/columns-compact-2026-12-24/shindansho-kakunin.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   ここで決めるのは、どの節をどの部品で見せるかだけ。 */
const column = { ...getColumn("shindansho-kakunin"), lead };
export const metadata: Metadata = columnMetadata(column);

const SECTIONS: Record<string, SectionOpts> = {
  "出す前に確かめる7つ": { subs: "folds", tail: "表面の⑦欄" },
};

const RELATED = [
        "shinsatsu-mae-memo",
        "shindansho-jittai-chigau",
        "nichijo-seikatsu-7koumoku",
        "tokyu-hantei-guideline",
        "koushin-kakuninhodo",
      ];
const REFERENCES = [
        NENKIN_REFERENCES.diagnosis,
        MHLW_REFERENCES.seishinGuideline,
      ];

export default function Page() {
  return <SourcePage column={column} source={articleSource} references={REFERENCES} relatedSlugs={RELATED} sectionOpts={SECTIONS} />;
}
