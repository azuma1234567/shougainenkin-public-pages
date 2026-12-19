import type { ReactNode } from "react";
import { rise, RowLink } from "@/components/kz/Parts";
import { PageDate } from "@/components/platform/Platform";
import OtherTools from "@/components/tools/OtherTools";
import type { ToolId } from "@/data/dougu";
import { isPublishedInternalPath } from "@/lib/published-links";
import "./dougu.css";

/* 6つのツールのページで同じに使う部品。見た目は components/tools/dougu.css(下書きは design/site-2026-12/Tool.html)。 */

/* かかる時間と、送信しないことの1行。入力欄の近くに小さく置く */
export function ToolMeta({ time, children = "入力した内容は送信しません", className = "" }: { time: string; children?: ReactNode; className?: string }) {
  return <p className={`dg-meta ${className}`.trim()}>{time} ・ {children}</p>;
}

/* 折りたたみの題。見出しの段(h2)は、前の版のまま残す */
export const FoldTitle = ({ id, children }: { id?: string; children: ReactNode }) => <h2 id={id}>{children}</h2>;

export function Faq({ items, after }: { items: readonly { q: string; a: string }[]; after?: (q: string) => ReactNode }) {
  return <dl className="dg-faq">{items.map((f) => <div key={f.q}><dt>{f.q}</dt><dd>{f.a}{after?.(f.q)}</dd></div>)}</dl>;
}

export type NextRow = { href: string; title: string; note?: string };
/* 公開していないページへの行は出さない。/app と /jukyuugo は公開済みだが、公開判定の表には載っていない */
const shown = (r: NextRow) => r.href === "/app" || r.href === "/jukyuugo" || isPublishedInternalPath(r.href);
export const NextRows = ({ rows, from = 1 }: { rows: readonly NextRow[]; from?: number }) => (
  <div className="kz-stack">{rows.filter(shown).map((r, i) => <RowLink key={r.title} i={i + from} href={r.href} title={r.title} note={r.note} />)}</div>
);

/* 紙だけに出す「ここからできること」と、戻る先。金額・工賃・更新の紙は、前の版でこの並びだったので、そのまま残す。
   画面では、下の帯の「次にすること」に同じものを出す。 */
export const PrintNext = ({ rows }: { rows: readonly NextRow[] }) => (
  <section className="dg-print-only">
    <h2>ここからできること</h2>
    {rows.filter(shown).map((r) => <p key={r.title}><b>{r.title}</b><br />{r.note}</p>)}
  </section>
);
export const PrintBack = ({ rows, updated }: { rows: readonly NextRow[]; updated?: string }) => <div className="dg-print-only">{rows.map((r) => <p key={r.title}>{r.title}{r.href === "/app" && " →"}</p>)}{updated ? <PageDate updated={updated} /> : null}</div>;

/* いちばん下の帯:「次にすること」「ほかの無料のツール」 */
export function ToolEnd({ current, rows, updated, className = "" }: { current: ToolId; rows: readonly NextRow[]; updated?: string; className?: string }) {
  return (
    <section className={`kz-band ${className}`.trim()}>
      <div className="kz-box dg-end">
        <h2 className={`kz-h2-plain ${rise().className}`}>次にすること</h2>
        <NextRows rows={rows} />
        <OtherTools current={current} />
        {updated ? <PageDate updated={updated} /> : null}
      </div>
    </section>
  );
}
