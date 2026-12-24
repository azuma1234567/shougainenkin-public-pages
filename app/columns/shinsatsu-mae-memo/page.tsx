import type { Metadata } from "next";
import { MHLW_REFERENCES, NENKIN_REFERENCES, } from "@/components/ColumnFooter";
import articleSource, { lead } from "@/content/columns/shinsatsu-mae-memo";
import { columnMetadata, getColumn } from "@/lib/columns";
import SourcePage, { type SectionOpts } from "@/components/column-compact/FromSource";

/* 新しい原稿(docs/columns-compact-2026-12-24/shinsatsu-mae-memo.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   ここで決めるのは、どの節をどの部品で見せるかだけ。 */
const column = { ...getColumn("shinsatsu-mae-memo"), lead };
export const metadata: Metadata = columnMetadata(column);

const SECTIONS: Record<string, SectionOpts> = {
  /* 「文をコピー」は、空欄の型だけ */
  "先に、渡す紙。空欄の型と、書き込んだ例": { copy: "quote", copyFor: ["空欄の型"] },
  "書き方の決まり5つ": { contrast: true },
  "受け取ったら、その場で封を開ける": { checks: true },
};

const RELATED = [
        "moushitatesho-kakikata",
        "moushitatesho-a4-insatsu",
        "shindansho-kakunin",
        "shindansho-ishi-ni-tsutaeru",
        "shoshinbi-wakaranai",
      ];
const REFERENCES = [
        MHLW_REFERENCES.seishinGuideline,
        NENKIN_REFERENCES.seido,
      ];

export default function Page() {
  return <SourcePage column={column} source={articleSource} references={REFERENCES} relatedSlugs={RELATED} sectionOpts={SECTIONS} />;
}
