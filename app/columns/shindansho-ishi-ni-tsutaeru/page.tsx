import type { Metadata } from "next";

import articleSource, { lead } from "@/content/columns/shindansho-ishi-ni-tsutaeru";
import { columnMetadata, getColumn } from "@/lib/columns";
import { MHLW_REFERENCES, NENKIN_REFERENCES } from "@/components/ColumnFooter";
import SourcePage, { type SectionOpts } from "@/components/column-compact/FromSource";

/* 新しい原稿(docs/columns-compact-2026-12-24/shindansho-ishi-ni-tsutaeru.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   ここで決めるのは、どの節をどの部品で見せるかだけ。 */
const column = { ...getColumn("shindansho-ishi-ni-tsutaeru"), lead };
export const metadata: Metadata = columnMetadata(column);

const SECTIONS: Record<string, SectionOpts> = {
  "主治医に伝える6つのこと": { subs: "folds" },
  "伝えてはいけないこと": { subs: "cards" },
};

const RELATED = [
        "shinsatsu-mae-memo",
        "nichijo-seikatsu-7koumoku",
        "shindansho-kakunin",
        "shindansho-jittai-chigau",
        "shoshinbi-wakaranai",
      ];
const REFERENCES = [NENKIN_REFERENCES.diagnosis, MHLW_REFERENCES.seishinGuideline];

export default function Page() {
  return <SourcePage column={column} source={articleSource} references={REFERENCES} relatedSlugs={RELATED} sectionOpts={SECTIONS} />;
}
