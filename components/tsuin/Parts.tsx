import type { ReactNode } from "react";
import Link from "next/link";
import { TSUIN_PATH } from "@/lib/tsuin";
import "@/components/kz/kz.css";
import "./tsuin.css";
import "@/components/motion/motion.css";

/* 通院ガイドのページで使う部品(設計は docs/design/tsuin/)。文は各ページに書く。ここでは足さない。 */

/* 用語の自動リンクは止める(data-yougo-skip)。設計の文を1字も変えないため。
   動きは、LP(lp)はページの側で名前を付け、ほかのページは並びから自動で付く。still: 付けない(障害年金の側の /jukyuugo/hataraku) */
export function TsPage({ jsonLd, children, close = false, lp = false, still = false, className }: { jsonLd: object; children: ReactNode; close?: boolean; lp?: boolean; still?: boolean; className?: string }) {
  return (
    <div className="kz kz-narrow ts" data-yougo-skip="">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className={`ts-main${close ? " is-close" : ""}${lp ? " is-lp" : still ? "" : " mv mv-ts"}${className ? ` ${className}` : ""}`}>{children}</div>
    </div>
  );
}

export const Back = () => <Link className="ts-back" href={TSUIN_PATH}>← 一覧にもどる</Link>;

export const Right = () => (
  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="var(--ink-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 5l5 5-5 5" /></svg>
);
export const Down = () => (
  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="var(--ink-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 8l5 5 5-5" /></svg>
);

/* place: 申立書の道具へのリンクで、押された場所を数えるときの名前(components/Analytics.tsx の tool_link_click) */
export type LinkTo = { href: string; label: string; place?: string };
const A = ({ to, className }: { to: LinkTo; className?: string }) => /^https?:/.test(to.href)
  ? <a className={className} href={to.href} target="_blank" rel="noopener noreferrer">{to.label}</a>
  : <Link className={className} href={to.href} data-tool-place={to.place}>{to.label}</Link>;

/* 「まず、これだけ」。記事と Q&A は左に緑の線、休職と診断書は線なし */
export function First({ text, plain = false }: { text: string; plain?: boolean }) {
  return plain ? (
    <div className="ts-first is-plain"><p className="ts-label">まず、これだけ</p><p>{text}</p></div>
  ) : (
    <section className="ts-first"><p className="ts-label">まず、これだけ</p><p className="ts-sf ts-first-text">{text}</p></section>
  );
}

export type Item = { title: string; text: string; link?: LinkTo; more?: { text: string; link: LinkTo } };
/* 題と説明の行を、線で区切って1つの箱に並べる */
export function Items({ list, wide = false }: { list: Item[]; wide?: boolean }) {
  return (
    <div className={`ts-card ts-items${wide ? " is-18" : ""}`}>
      {list.map((item) => (
        <div key={item.title}><b>{item.title}</b><p>{item.text}</p>{item.link ? <A to={item.link} /> : null}{item.more ? <><p>{item.more.text}</p><A to={item.more.link} /></> : null}</div>
      ))}
    </div>
  );
}

/* 押すと開く行。中の文は、閉じていても HTML に入っている。
   heading: 題を見出し(h3)にする。bodyId: ほかの所から飛んでくる名前。中の文に付けると、JavaScript なしでも、飛んできたときにブラウザが開く */
export function Fold({ q, a, link, open = false, chip, heading = false, bodyId, bodyClass, children }: { q: string; a?: string[]; link?: LinkTo; open?: boolean; chip?: { kind: "yes" | "some" | "no"; label: string }; heading?: boolean; bodyId?: string; bodyClass?: string; children?: ReactNode }) {
  return (
    <details className="ts-fold" open={open || undefined}>
      <summary>{heading ? <h3>{q}</h3> : <span>{q}</span>}{chip ? <span className={`ts-chip is-${chip.kind}`}>{chip.label}</span> : <Down />}</summary>
      <div id={bodyId} className={`ts-fold-body${bodyClass ? ` ${bodyClass}` : ""}`}>
        {a?.map((p) => <p key={p}>{p}</p>)}
        {children}
        {link ? <A to={link} /> : null}
      </div>
    </details>
  );
}

/* 「よくある心配」の、印のない折りたたみ */
export function SimpleFold({ q, a }: { q: string; a: string }) {
  return <details className="ts-fold is-simple"><summary>{q}</summary><p>{a}</p></details>;
}

/* 下の「次に読む」の箱。濃い緑はボタンだけ */
export function Next({ label, title, text, href, button, wash = false, tall = false }: { label: string; title: string; text?: string; href: string; button: string; wash?: boolean; tall?: boolean }) {
  return (
    <section className={`ts-next${wash ? " is-wash" : ""}`}>
      <p className="ts-label">{label}</p>
      <h2 className={tall ? "is-145" : undefined}>{title}</h2>
      {text ? <p>{text}</p> : null}
      <Link className="ts-button" href={href}>{button}</Link>
    </section>
  );
}

export const NOTE = "診断や治療の代わりにはなりません。";
