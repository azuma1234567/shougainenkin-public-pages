import Link from "next/link";
import { Chevron } from "@/components/kz/Parts";
import type { ArticleHeading } from "@/components/MarkdownArticle";

/* 記事の目次。本文の h2 を並べる。はじめは閉じている(design/site-2026-12/Article.html)。
   中身は、はじめから HTML に入っている。前は開いたあとにブラウザで作っていたので、目次の高さの分だけ下がずれていた(2026-12-19)。
   見出しへのリンクは next/link で出す。素の <a href="#id"> は history.state が null の履歴を作り、
   そこへ「戻る」で戻ったとき App Router が popstate を無視して画面が前の記事のまま・page_view も出なかった(10/9 の調査)。 */
export default function ArticleToc({ headings }: { headings: ArticleHeading[] }) {
  if (headings.length === 0) return null;
  const count = headings.length < 10 ? `${headings.length}つ` : `${headings.length}個`;
  return (
    <details className="article-toc">
      <summary><span>目次<small>見出し{count}</small></span><Chevron /></summary>
      <ol>
        {headings.map((h) => <li key={h.id}><Link href={`#${h.id}`}>{h.text}</Link></li>)}
      </ol>
    </details>
  );
}
