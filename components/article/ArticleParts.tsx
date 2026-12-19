import type { ReactNode } from "react";
import Link from "next/link";
import { EndBox, Fold, RowLink, rise } from "@/components/kz/Parts";
import ArticleBar from "@/components/article/ArticleBar";
import Motion from "@/components/kz/Motion";
import PrintOpen from "@/components/kz/PrintOpen";
import "./article.css";

/* 記事のページの型(2026-12-19。design/site-2026-12/Article.html と、ArticleFull.html の「結論のつづき」「次に読む」の枠・下の帯)。
   コラム・病気別などのハブ・よくある誤解・森田療法の記事が、同じ部品で同じ順に並べる。
   上から: パンくず → h1 → 日付 → 結論 → 目次 → 本文(よくある質問・出典まで) → 緑の帯(次に読む・枠) → 下に貼りつく帯。
   記事の文は、ここには書かない。 */

/* 本文の中で、画面に入ったときに動かす所。枠・表・見出しだけで、文の段落は動かさない */
const MOVING = [
  "h2", "blockquote", ".article-table-figure", ".gokai-case", ".column-inline-card",
  ".article-card", ".envelope-sample", ".mt-column-card", ".app-cta", ".hub-stumble",
].map((s) => `.ar-text ${s}`).concat(".ar-next h2:not(.kz-h2-plain)", ".hub-gokai-card").join(", ");

/* いちばん外側。中身は1列・最大幅 720 */
export function ArticlePage({ children, className = "", skipYougo = false }: { children: ReactNode; className?: string; skipYougo?: boolean }) {
  return (
    <article className={`kz kz-narrow kz-article ${className}`.trim()} {...(skipYougo ? { "data-yougo-skip": "" } : {})}>
      {children}
      <ArticleBar />
      <Motion also={MOVING} />
      <PrintOpen />
    </article>
  );
}

/* 結論の2つ目から。折りたたむだけで、文は全部 HTML に入っている */
export function ConclusionMore({ count, children }: { count: number; children: ReactNode }) {
  return count > 0 ? <Fold title={`結論のつづき（あと${count}つ）`}>{children}</Fold> : null;
}

/* 緑の線の枠「この記事の結論」(病気別などのページでは「先に、答え」)。はじめの1つ(first)だけを出し、のこり(more)は折りたたむ。
   開いたときに見えている所なので、うすくはせず、上がるだけ(表示を遅くしない) */
export function Conclusion({ first, more, count, title = "この記事の結論" }: { first: ReactNode; more?: ReactNode; count: number; title?: string }) {
  const motion = rise(1, true);
  return (
    <section className={`ar-conclusion ${motion.className}`} style={motion.style} aria-labelledby="ar-conclusion-heading">
      <h2 id="ar-conclusion-heading">{title}</h2>
      {first}
      <ConclusionMore count={count}>{more}</ConclusionMore>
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

/* 「次に読む」。はじめの1本を、緑の線の大きな枠とボタンで出す。2本目から(誤解・森田療法)は、その下に行で出す */
export function NextRead({ rows, className, headingId }: { rows: NextRow[]; className?: string; headingId?: string }) {
  const [first, ...others] = rows;
  if (!first) return null;
  const motion = rise();
  return (
    <section className={className}>
      <div className={`ar-nextbox ${motion.className}`} style={motion.style} data-yougo-skip="">
        <h2 className="kz-h2-plain" id={headingId}>次に読む</h2>
        <p id="ar-next-title">{first.title}</p>
        <Link className="kz-button" href={first.href} aria-labelledby="ar-next-title ar-next-go"><span id="ar-next-go">読む</span></Link>
      </div>
      {others.length > 0 ? <NextRows rows={others} /> : null}
    </section>
  );
}

/* 緑の帯。次に読む記事のあとに、どの記事にも同じ枠を出す。
   before: 2つの枠のすぐ上に置く枠(病気別などのページの「しんどくなったら」)。
   nenkin={false}: 年金へ進む「次のステップ」を出さない(森田療法の区画。2026-10-06 の決まり) */
export function ArticleEnd({ children, before, nenkin = true }: { children?: ReactNode; before?: ReactNode; nenkin?: boolean }) {
  return (
    <div className="kz-band">
      <div className="kz-box ar-next">
        {children}
        {before}
        <div className="ar-boxes" data-yougo-skip="">
          {nenkin ? <EndBox title="次のステップ" text="今現在、自分は申請のどの段階にいるか確かめてみましょう。" href="/shinsei" go="申請の流れを見る" /> : null}
          <EndBox title="いまの状態を、数字に落とし込む" text="通院中の方も使えます。結果は、診察で今の状態を伝える材料になります。" href="/check" go="セルフチェックをする" i={nenkin ? 1 : 0} />
        </div>
      </div>
    </div>
  );
}

export { rise };
