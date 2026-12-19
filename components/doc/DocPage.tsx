import { Children, cloneElement, Fragment, isValidElement, type ReactElement, type ReactNode } from "react";
import Link from "next/link";
import { Fold, rise, Tick } from "@/components/kz/Parts";
import PrintOpen from "@/components/kz/PrintOpen";
import { Breadcrumb } from "@/components/platform/Platform";
import "./doc.css";

/* 文書のページの型(2026-12-19。design/site-2026-12/ の Doc.html・Terms.html)。
   規約・プライバシーポリシー・広告掲載・情報の作り方・特定商取引法の表記が、同じ並びで使う。
   上から: パンくず → h1 → (切りかえ) → 最終更新日 → ほかの版への案内 → 大事な点 → 目次(折りたたみ) → 本文。
   本文は折りたたまず、全部見せる。動くのは h1 だけ。 */

type Heading = { id: string; text: string; sub: boolean };

const textOf = (node: ReactNode): string =>
  Children.toArray(node)
    .map((child) => (isValidElement<{ children?: ReactNode }>(child) ? textOf(child.props.children) : String(child)))
    .join("");

/* 本文の見出し(h2・h3)に id を付けて、目次の行を集める。見出しの文を目次に書き写さないので、ずれない */
function collect(children: ReactNode, toc: Heading[]): ReactNode {
  return Children.map(children, (child) => {
    if (!isValidElement<{ id?: string; children?: ReactNode }>(child)) return child;
    if (child.type === Fragment) return <>{collect(child.props.children, toc)}</>;
    if (child.type !== "h2" && child.type !== "h3") return child;
    const text = textOf(child.props.children);
    const id = child.props.id ?? `s${/^(\d+)\. /.exec(text)?.[1] ?? `-${toc.length + 1}`}`;
    toc.push({ id, text, sub: child.type === "h3" });
    return cloneElement(child as ReactElement<{ id?: string }>, { id });
  });
}

/* 「大事な点だけ、先に」。出すのは、そのページの本文にある文だけ。
   本文を直して文が合わなくなったら、ビルドで止める(古い約束が枠にだけ残るのを防ぐ) */
function KeyPoints({ points, body }: { points: string[]; body: string }) {
  const flat = (text: string) => text.replace(/\s+/g, "");
  for (const point of points) if (!flat(body).includes(flat(point))) throw new Error(`「大事な点だけ、先に」の文が、本文にありません: ${point}`);
  return (
    <section className="doc-points" aria-labelledby="doc-points" data-yougo-skip="">
      <h2 id="doc-points">大事な点だけ、先に</h2>
      <ul className="kz-checks">{points.map((point) => <li key={point}><Tick /><span>{point}</span></li>)}</ul>
      <p>全文は下にあります。</p>
    </section>
  );
}

/* 利用規約とプライバシーポリシーの切りかえ(Terms.html)。どちらも別々のページへのリンク */
const TABS = [
  { href: "/terms", label: "利用規約" },
  { href: "/privacy", label: "プライバシーポリシー" },
];

const TOP = [{ href: "/", label: "トップ" }];

export default function DocPage({ title, crumb, parents = TOP, label, tab, meta = [], guide, points, children, className = "" }: {
  title: string;
  /* パンくずの、このページの名前(構造化データと同じ) */
  crumb: string;
  /* パンくずの、上のページ。無ければトップ */
  parents?: { href: string; label: string }[];
  /* h1 の上に置くもの(事務所のページの「掲載(広告)」と断り書き) */
  label?: ReactNode;
  tab?: "/terms" | "/privacy";
  /* 最終更新日などの、小さな行 */
  meta?: ReactNode[];
  /* ほかの版への案内など */
  guide?: ReactNode;
  /* 大事な点だけ、先に。本文の文のまま */
  points?: string[];
  children: ReactNode;
  className?: string;
}) {
  const toc: Heading[] = [];
  const body = collect(children, toc);
  const articles = toc.filter((h) => /^\d+\. /.test(h.text)).length;
  return (
    <div className={`kz kz-narrow kz-doc ${className}`.trim()}>
      <section className="kz-box doc-top">
        <Breadcrumb items={[...parents, { label: crumb }]} jsonLd={false} separator=" ＞ " />
        {label}
        <h1 {...rise(0, true)}>{title}</h1>
        {tab ? (
          <nav className="doc-tabs" aria-label="規約とプライバシー">
            {TABS.map(({ href, label }) => <Link key={href} href={href} aria-current={href === tab ? "page" : undefined}>{label}</Link>)}
          </nav>
        ) : null}
        {meta.map((line, i) => <p className="doc-meta" key={i}>{line}</p>)}
        {guide ? <aside className="doc-guide">{guide}</aside> : null}
        {points ? <KeyPoints points={points} body={textOf(children)} /> : null}
        {toc.length > 0 ? (
          <nav className="doc-toc" aria-label="目次" data-yougo-skip="">
            <Fold title="目次" note={articles > 0 ? `全${articles}条` : undefined}>
              <ol>{toc.map((h) => <li key={h.id} className={h.sub ? "doc-toc-sub" : undefined}><a href={`#${h.id}`}>{h.text}</a></li>)}</ol>
            </Fold>
          </nav>
        ) : null}
      </section>
      <div className="kz-box doc-text">{body}</div>
      <PrintOpen />
    </div>
  );
}
