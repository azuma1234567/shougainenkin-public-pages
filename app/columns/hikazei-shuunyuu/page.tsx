import type { Metadata } from "next";

import articleSource, { lead } from "@/content/columns/hikazei-shuunyuu";
import { columnMetadata, getColumn } from "@/lib/columns";
import SourcePage, { type SectionOpts } from "@/components/column-compact/FromSource";

/* 新しい原稿(docs/columns-compact-2026-12-24/hikazei-shuunyuu.md)。デザインは無いので、原稿の本文を上から順にそのまま出す。
   ここで決めるのは、どの節をどの部品で見せるかだけ。 */
const column = { ...getColumn("hikazei-shuunyuu"), lead };
export const metadata: Metadata = columnMetadata(column);

const SECTIONS: Record<string, SectionOpts> = {
  "ケースで見る — 扶養に入っている3人の分岐": { subs: "pick", tail: "3人に共通するのは" },
  "外れると、手続きが連鎖する": { steps: true },
};

const RELATED = [
        "jukyuugo-tetsuduki",
        "ikura-moraeru",
        "koushin-kakuninhodo",
        "gaku-kaitei-seikyuu",
      ];
const REFERENCES = [
        {
          label:
            "日本年金機構「障害年金や遺族年金を受けている人にも公的年金等の源泉徴収票は送付されるのでしょうか。」",
          href: "https://www.nenkin.go.jp/section/faq/jukyu/uketori/tsuchisho/gensen/20140421-05.html",
        },
        {
          label:
            "日本年金機構「従業員が家族を被扶養者にするとき、被扶養者に異動があったときの手続き」",
          href: "https://www.nenkin.go.jp/service/kounen/tekiyo/hihokensha1/20141202.html",
        },
        {
          label: "日本年金機構「障害年金生活者支援給付金の概要」",
          href: "https://www.nenkin.go.jp/service/jukyu/seido/sonota-kyufu/shienkyufukin/syougai.html",
        },
        {
          label:
            "日本年金機構「20歳前の傷病による障害基礎年金にかかる支給制限等」",
          href: "https://www.nenkin.go.jp/service/jukyu/seido/shougainenkin/jukyu-yoken/20200805.html",
        },
      ];

export default function Page() {
  return <SourcePage column={column} source={articleSource} references={REFERENCES} relatedSlugs={RELATED} sectionOpts={SECTIONS} />;
}
