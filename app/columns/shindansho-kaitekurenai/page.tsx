import type { Metadata } from "next";

import articleSource, { lead } from "@/content/columns/shindansho-kaitekurenai";
import { columnMetadata, getColumn } from "@/lib/columns";
import SourcePage, { type SectionOpts } from "@/components/column-compact/FromSource";

/* 新しい原稿(docs/columns-compact-2026-12-24/shindansho-kaitekurenai.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   ここで決めるのは、どの節をどの部品で見せるかだけ。 */
const column = { ...getColumn("shindansho-kaitekurenai"), lead };
export const metadata: Metadata = columnMetadata(column);

const SECTIONS: Record<string, SectionOpts> = {
  "3つの質問で、自分の場合を確かめる": { subs: "steps" },
  "断られる理由は、おもに5つ": { subs: "folds" },
  "口でお願いするときの言い方": { copy: "quote" },
  "口で言えないときは、手紙で渡す": { copy: "rule" },
  "断られた直後にやってはいけないこと": { boxes: true },
};

const RELATED = [
        "shinsatsu-mae-memo",
        "nichijo-seikatsu-7koumoku",
        "shindansho-kakunin",
        "shindansho-ishi-ni-tsutaeru",
      ];
const REFERENCES = [
        {
                "label": "厚生労働省「医師法」",
                "href": "https://www.mhlw.go.jp/web/t_doc?dataId=80001000&dataType=0&pageNo=1"
        },
        {
                "label": "日本年金機構「障害年金の診断書を作成する医師の方へ」",
                "href": "https://www.nenkin.go.jp/shinsei/jukyu/shougai/shindansho/sakusei.html"
        },
        {
                "label": "日本年金機構「年金相談や手続きを代理人に委任するとき」",
                "href": "https://www.nenkin.go.jp/service/jukyu/tetsuduki/kyotsu/sonota/20140306.html"
        }
];

export default function Page() {
  return <SourcePage column={column} source={articleSource} references={REFERENCES} relatedSlugs={RELATED} sectionOpts={SECTIONS} />;
}
