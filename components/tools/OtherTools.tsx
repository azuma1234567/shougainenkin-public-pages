import { Fragment } from "react";
import Link from "next/link";
import { rise } from "@/components/kz/Parts";
import { TOOLS, type ToolId } from "@/data/dougu";
import { SHOUBYOU } from "@/lib/tsuin";

/* ツールのページの下の「ほかの無料のツール」(design/site-2026-12/Tool.html)。名前は /shougainenkin の「無料のツール」と同じ。
   2つに分けてあるものは、その所で改行する */
const NAMES: [ToolId | "shoubyou", string[]][] = [
  ["moushitatesho", ["申立書をつくる"]],
  ["shorui", ["必要書類をしらべる"]],
  ["mitate", ["自分はあてはまるか", "等級を調べる"]],
  ["kingaku", ["もらえる金額を", "計算する"]],
  ["madoguchi", ["年金事務所を探す"]],
  ["kougin", ["工賃・賃金と", "年金の計算"]],
  ["koushin", ["更新カウントダウン"]],
  /* 通院ガイドの1枚(data/dougu.ts の TOOLS には入れていない。名前は lib/tsuin.ts) */
  ["shoubyou", [SHOUBYOU.name]],
];

export default function OtherTools({ current }: { current: ToolId }) {
  return (
    <>
      <h2 className={`kz-h2-plain ${rise().className}`}>ほかの無料のツール</h2>
      <div className="other-tools">
        {NAMES.filter(([id]) => id !== current).map(([id, lines], i) => (
          <Link key={id} className={`kz-tool ${rise(i + 1).className}`} style={rise(i + 1).style} href={id === "shoubyou" ? SHOUBYOU.path : TOOLS[id].path}>
            <span>{lines.map((line, n) => <Fragment key={line}>{n > 0 ? <br /> : null}{line}</Fragment>)}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
