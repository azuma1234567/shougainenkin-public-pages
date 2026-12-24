import type { Metadata } from "next";

import articleSource, { lead } from "@/content/columns/koushin-kakuninhodo";
import { columnMetadata, getColumn } from "@/lib/columns";
import SourcePage, { type SectionOpts } from "@/components/column-compact/FromSource";

/* 新しい原稿(docs/columns-compact-2026-12-24/koushin-kakuninhodo.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   ここで決めるのは、どの節をどの部品で見せるかだけ。 */
const column = { ...getColumn("koushin-kakuninhodo"), lead };
export const metadata: Metadata = columnMetadata(column);

const SECTIONS: Record<string, SectionOpts> = {
  "届いた日から出す日までの流れ": { steps: true },
  "支給が止まった人に、よくある4つの経過": { subs: "folds", tail: "4つとも、症状がよくなったから" },
  "支給が止まったときに、戻す方法は2つ": { boxes: true },
};

const RELATED = [
        "shinsatsu-mae-memo",
        "nichijo-seikatsu-7koumoku",
        "fushikyuu-shinsa-seikyu",
        "shindansho-jittai-chigau",
      ];
const REFERENCES = [
        {
                "label": "日本年金機構「障害状態確認届（診断書）が届いたとき」",
                "href": "https://www.nenkin.go.jp/service/jukyu/tetsuduki/shougai/jukyu/2019091905.html"
        },
        {
                "label": "日本年金機構「障害状態確認届（診断書）のQ&A」",
                "href": "https://www.nenkin.go.jp/section/faq/jukyu/jukyushatodoke/shougai/kakunintodoke/2019091901.html"
        }
];

export default function Page() {
  return <SourcePage linksAfter={{ "働き始めた人の更新": { href: "/jukyuugo/hataraku", label: "更新のとき、働いていると不利になるのか" } }} column={column} source={articleSource} references={REFERENCES} relatedSlugs={RELATED} sectionOpts={SECTIONS} />;
}
