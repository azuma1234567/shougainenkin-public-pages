import { Fold, type LinkTo } from "./Parts";
import type { TsuinFaq } from "@/lib/tsuin";

export type Qa = TsuinFaq & { link?: LinkTo };

/* Q&A の折りたたみ。同じ配列から、FAQPage の構造化データも作る(lib/tsuin.ts)。はじめの1つだけ開く */
export function QaList({ list }: { list: Qa[] }) {
  return <div className="ts-folds">{list.map((item, i) => <Fold key={item.q} open={i === 0} q={item.q} a={item.a} link={item.link} />)}</div>;
}
