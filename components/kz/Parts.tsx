import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import "./kz.css";

/* 2026-12-18 サイト刷新の新しいページで使う小さな部品。見た目は components/kz/kz.css(下書きの数字のまま)。 */

/* 出るときの順番(0.07秒ずつ遅らせる)。now は、開いたときに見えている所 */
export function rise(i = 0, now = false): { className: string; style: CSSProperties } {
  return { className: `kz-rise${now ? " kz-now" : ""}`, style: { "--i": i } as CSSProperties };
}

/* 見出しを、at のうしろで折り返せるようにする。文字は変えない */
export function Breakable({ text, at }: { text: string; at: string }) {
  if (!text.startsWith(at)) return <>{text}</>;
  return <>{at}<wbr />{text.slice(at.length)}</>;
}

export function Tick() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M3.5 9.5 L7.5 13 L14.5 5" fill="none" stroke="var(--primary)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Chevron() {
  return (
    <svg className="kz-chevron" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M6 3 L12 9 L6 15" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Shield({ color = "var(--primary)" }: { color?: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
      <path d="M10 2 L16.5 4.5 V9.5 C16.5 13.5 13.8 16.6 10 18 C6.2 16.6 3.5 13.5 3.5 9.5 V4.5 Z" fill="none" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M7 10 L9.2 12.2 L13 8" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* 番号つきのカード。「」の気持ち → 題 → 説明 → 行き先 */
export function StepCard({ n, href, feel, title, text, go, i = 0, now = false }: { n: number; href: string; feel: string; title: string; text: string; go: string; i?: number; now?: boolean }) {
  const motion = rise(i, now);
  return (
    <Link href={href} className={`kz-step ${motion.className}`} style={motion.style}>
      <span className="kz-step-n" data-n={n} aria-hidden="true">{n}</span>
      <span className="kz-step-body">
        <span className="kz-step-feel">{feel}</span>
        <span className="kz-step-title">{title}</span>
        <span className="kz-step-text">{text}</span>
        <span className="kz-go">{go} →</span>
      </span>
    </Link>
  );
}

/* 左に点や印を置ける、1行のカード */
export function RowLink({ href, mark, title, note, external = false, i = 0, now = false }: { href: string; mark?: ReactNode; title: string; note?: string; external?: boolean; i?: number; now?: boolean }) {
  const motion = rise(i, now);
  const body = (
    <>
      {mark}
      <span className="kz-row-text">{title}{note ? <small>{note}</small> : null}</span>
      <Chevron />
    </>
  );
  const props = { className: `kz-row ${motion.className}`, style: motion.style };
  return external ? <a href={href} rel="noopener" {...props}>{body}</a> : <Link href={href} {...props}>{body}</Link>;
}

/* 折りたたみ(押すと開く行)。中の文は、はじめから HTML に入っている。印刷のときは全部開く(components/kz/PrintOpen.tsx) */
export function Fold({ title, note, children, open = false, className = "", id }: { title: ReactNode; note?: ReactNode; children: ReactNode; open?: boolean; className?: string; id?: string }) {
  return (
    <details className={`kz-fold ${className}`.trim()} open={open || undefined} id={id}>
      <summary><span>{title}{note ? <small>{note}</small> : null}</span><Chevron /></summary>
      <div className="kz-fold-body">{children}</div>
    </details>
  );
}

/* 下の枠(アプリの案内・障害年金の案内)。checkLink は、押された数だけを数える印(lib/check-track.ts) */
export function EndBox({ title, text, href, go, plain = false, i = 0, now = false, checkLink }: { title: string; text: string; href: string; go: string; plain?: boolean; i?: number; now?: boolean; checkLink?: string }) {
  const motion = rise(i, now);
  return (
    <div className={`kz-card kz-end${plain ? " kz-card-plain" : ""} ${motion.className}`} style={motion.style}>
      <h2 className="kz-h2-plain">{title}</h2>
      <p>{text}</p>
      <Link className="kz-go kz-end-go" href={href} data-check-link={checkLink}>{go} →</Link>
    </div>
  );
}
