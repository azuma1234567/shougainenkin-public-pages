import type { ReactNode } from "react";
import { EndBox, RowLink, rise } from "@/components/kz/Parts";
import Motion from "@/components/kz/Motion";
import PrintOpen from "@/components/kz/PrintOpen";
import "./article.css";

/* 記事のページの型(2026-12-19。design/site-2026-12/Article.html)。
   コラム・病気別などのハブ・よくある誤解・森田療法の記事が、同じ部品で同じ順に並べる。
   上から: パンくず → h1 → 日付 → 結論 → 目次 → 本文(よくある質問・出典まで) → 緑の帯(次に読む・2つの枠)。
   記事の文は、ここには書かない。 */

/* 本文の中で、画面に入ったときに動かす所。枠・表・見出しだけで、文の段落は動かさない */
const MOVING = [
  "h2", "blockquote", ".article-table-figure", ".gokai-case", ".column-inline-card",
  ".article-card", ".envelope-sample", ".mt-column-card", ".app-cta",
].map((s) => `.ar-text ${s}`).concat(".ar-next h2:not(.kz-h2-plain)", ".hub-gokai-card").join(", ");

/* いちばん外側。中身は1列・最大幅 720 */
export function ArticlePage({ children, className = "", skipYougo = false }: { children: ReactNode; className?: string; skipYougo?: boolean }) {
  return (
    <article className={`kz kz-narrow kz-article ${className}`.trim()} {...(skipYougo ? { "data-yougo-skip": "" } : {})}>
      {children}
      <Motion also={MOVING} />
      <PrintOpen />
    </article>
  );
}

/* 緑の線の枠「この記事の結論」。開いたときに見えている所なので、うすくはせず、上がるだけ(表示を遅くしない) */
export function Conclusion({ children }: { children: ReactNode }) {
  const motion = rise(1, true);
  return (
    <section className={`ar-conclusion ${motion.className}`} style={motion.style} aria-labelledby="ar-conclusion-heading">
      <h2 id="ar-conclusion-heading">この記事の結論</h2>
      {children}
    </section>
  );
}

export type NextRow = { href: string; title: string; note?: string };

/* ほかの記事への行。title は、その記事の題のまま */
export function NextRows({ rows }: { rows: NextRow[] }) {
  return (
    <ul className="ar-rows">
      {rows.map((row, i) => <li key={row.href}><RowLink href={row.href} title={row.title} note={row.note} i={i} /></li>)}
    </ul>
  );
}

/* 緑の帯。次に読む記事のあとに、どの記事にも同じ2つの枠を出す */
export function ArticleEnd({ children }: { children?: ReactNode }) {
  return (
    <div className="kz-band">
      <div className="kz-box ar-next">
        {children}
        <div className="ar-boxes" data-yougo-skip="">
          <EndBox title="次のステップ" text="今現在、自分は申請のどの段階にいるか確かめてみましょう。" href="/shinsei" go="申請の流れを見る" />
          <EndBox title="いまの状態を、数字に落とし込む" text="通院中の方も使えます。結果は、診察で今の状態を伝える材料になります。" href="/check" go="セルフチェックをする" i={1} />
        </div>
      </div>
    </div>
  );
}

export { rise };
