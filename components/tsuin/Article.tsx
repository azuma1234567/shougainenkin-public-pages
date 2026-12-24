import type { ReactNode } from "react";
import { Back, First, NOTE } from "./Parts";

/* 記事3枚(通院歴・診察時間・病名)の型。上から、見出し → まず、これだけ → 目次 → 本文 → 次に読む → 出典 */
export function ArticleTop({ h1, lead, first, toc }: { h1: string; lead: string; first: string; toc: { id: string; text: string }[] }) {
  return (
    <>
      <div className="ts-head">
        <Back />
        <h1 className="is-28">{h1}</h1>
        <p className="ts-lead">{lead}</p>
      </div>
      <First text={first} />
      <nav className="ts-card ts-toc" aria-label="目次">
        <p>この記事の内容</p>
        <ol>{toc.map((item) => <li key={item.id}><a href={`#${item.id}`}>{item.text}</a></li>)}</ol>
      </nav>
    </>
  );
}

export function Sources({ children }: { children: ReactNode }) {
  return (
    <section className="ts-src" aria-labelledby="src">
      <h2 id="src" className="ts-h2-plain">出典</h2>
      <ul>{children}</ul>
      <p>{NOTE}</p>
    </section>
  );
}

/* 外のサイトへのリンク(出典) */
export const Ext = ({ href, children }: { href: string; children: ReactNode }) => <a href={href} rel="noopener">{children}</a>;
