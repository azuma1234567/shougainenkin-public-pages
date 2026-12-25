import type { ReactNode } from "react";
import Link from "next/link";
import MarkdownArticle, { inlineContent } from "@/components/MarkdownArticle";
import Breadcrumb from "@/components/Breadcrumb";
import { ColumnReferences, ColumnRelated, type Reference } from "@/components/ColumnFooter";
import { Down, Right, Next } from "@/components/tsuin/Parts";
import { columnBreadcrumbParents, columnJsonLd, columnParentIsHub, formatDate, type Column } from "@/lib/columns";
import "@/components/kz/kz.css";
import "@/components/article/article.css";
import "@/components/tsuin/tsuin.css";
import "./cc.css";
import NayamiIriguchi from "@/components/NayamiIriguchi";

/* 新しい見せ方のコラム(デザインは docs/columns-compact-2026-12-24/design/)。
   - 使うのは、作り直したコラムだけ。ほかのコラムは components/ColumnArticle.tsx のまま。
   - 見た目の土台は通院ガイドと同じ(components/tsuin/tsuin.css の .ts-)。足りない分だけ cc.css の .cc- で足す。
   - 画面の文は各ページに書く。原稿(content/columns/*.ts)からそのまま出すのは、
     よくある質問・出典・折りたたむ節(SourceFold)。構造化データは今までと同じ columnJsonLd。 */


/* いちばん外側。用語の自動リンクは止める(文を1字も変えないため) */
export function CcPage({ column, source, references, extraJsonLd = [], children }: {
  column: Column; source: string; references: Reference[]; extraJsonLd?: Record<string, unknown>[]; children: ReactNode;
}) {
  return (
    <article className="kz kz-narrow ts cc" data-yougo-skip="">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(columnJsonLd(column, references, { source, extra: extraJsonLd })).replace(/</g, "\\u003c") }} />
      <div className="ts-main">{children}</div>
      {/* 悩みの入口(下から出るカード)。data/nayami-iriguchi.ts にあるコラムだけ */}
      <NayamiIriguchi slug={column.slug} source={source} />
    </article>
  );
}

/* もどるリンク・分類・h1・冒頭の文 */
export function Head({ column, lead }: { column: Column; lead?: string }) {
  return (
    <div className="ts-head">
      {/* パンくずは、ほかのコラムと同じ部品・同じ形 */}
      <Breadcrumb current={column.title} parents={columnBreadcrumbParents(column)} showColumns={!columnParentIsHub(column)} />
      <p className="cc-category">{column.category}</p>
      <h1 className="cc-h1">{column.title}</h1>
      {lead ? <p className="ts-lead">{lead}</p> : null}
    </div>
  );
}

/* 「まず、これだけ」。1つ目は大きく。つづきがあれば、その下に並べる(デザインの無いコラム用) */
export function First({ text, more = [] }: { text: string; more?: string[] }) {
  return (
    <section className="ts-first">
      <p className="ts-label">まず、これだけ</p>
      <p className="ts-sf ts-first-text">{text}</p>
      {more.map((line) => <p key={line} className="cc-first-more">{line}</p>)}
    </section>
  );
}

/* 記事の上のほうに置く、ページの中へのリンク(lib/columns.ts の jumpLink。ほかのコラムと同じ文) */
export function Jump({ column }: { column: Column }) {
  return column.jumpLink ? <p className="cc-jump"><Link href={`#${column.jumpLink.hash}`}>{column.jumpLink.label}</Link></p> : null;
}

export type TocItem = { id: string; text: string };
/* fold: はじめは閉じた <details> にする(デザインの無いコラム。ほかのコラムの目次と同じ扱い)。項目は閉じていても HTML に入っている */
export function Toc({ items, fold = false }: { items: TocItem[]; fold?: boolean }) {
  const list = <ol>{items.map((item) => <li key={item.id}><a href={`#${item.id}`}>{item.text}</a></li>)}</ol>;
  if (fold) return <details className="ts-card ts-toc cc-toc-fold"><summary><span>この記事の内容</span><Down /></summary><nav aria-label="目次">{list}</nav></details>;
  return (
    <nav className="ts-card ts-toc" aria-label="目次">
      <p>この記事の内容</p>
      <ol>{items.map((item) => <li key={item.id}><a href={`#${item.id}`}>{item.text}</a></li>)}</ol>
    </nav>
  );
}

/* 本文。h2 の上に線が入る */
export const Body = ({ children }: { children: ReactNode }) => <div className="ts-article cc-body">{children}</div>;

/* 図の箱 */
export function Figure({ caption, children }: { caption: string; children: ReactNode }) {
  return <figure className="ts-card ts-figure cc-figure"><figcaption>{caption}</figcaption>{children}</figure>;
}
/* デザインから写した図(components/column-compact/figures.ts) */
export const Svg = ({ html }: { html: string }) => <div className="cc-svg" dangerouslySetInnerHTML={{ __html: html }} />;

/* 番号つきの手順・番号つきの一覧。数字だけを左に置き(丸で囲まない)、項目のあいだは細い線で区切る。
   題と説明は2段。題の無い項目は、全文を1段で出す。数字は見た目だけで、順番は <ol> が伝える */
export type Step = { title?: ReactNode; text?: ReactNode };
/* 項目の題が、自分の番号から始まっているか(①、(1)、1.、Q1.、「原則1:」「パターン1」「ケースA」など) */
const OWN_NUMBER = /^(?:[①-⑳]|[(（]\s*[0-9０-９]+\s*[)）]|[0-9０-９]+\s*[.．)）]|[QＱ]\s*[0-9０-９]+|(?:原則|条件|理由|パターン|例|ステップ|ケース|手順|方法|質問|ポイント|段階|場面|副作用|勘違い|誤解|準備|対処|対策|選択肢|ルート|タイプ|STEP|Step|step)\s*(?:[0-9０-９]+|[A-ZＡ-Ｚ](?![A-Za-z])|[①-⑳]))/;
export const hasOwnNumber = (head: string) => OWN_NUMBER.test(head.trim().replace(/^\*\*/, "").replace(/^[「『]/, ""));
/* plain: 項目がどれも自分の番号を持っているとき。緑の数字を出さず、題を左端から始める(<ol>・横線・字下げは同じ) */
export function Steps({ items, plain = false }: { items: Step[]; plain?: boolean }) {
  return (
    <ol className={`ts-card cc-steps${plain ? " is-plain" : ""}`}>
      {items.map((item, i) => (
        <li key={i}>
          {plain ? null : <span className="cc-step-n" aria-hidden="true">{i + 1}</span>}
          <div>{item.title ? <p className="cc-step-title">{item.title}</p> : null}{item.text ? <div className={item.title ? "cc-step-text" : "cc-step-only"}>{item.text}</div> : null}</div>
        </li>
      ))}
    </ol>
  );
}

/* 道具やほかのページへのリンクの箱 */
export function ToolLink({ href, title, note }: { href: string; title: string; note?: string }) {
  return (
    <Link className="cc-tool" href={href}>
      <span><span>{title}</span>{note ? <span>{note}</span> : null}</span>
      <Right />
    </Link>
  );
}

/* 赤い注意の箱(月末の注意など) */
export function Alert({ title, children }: { title: string; children: ReactNode }) {
  return <div className="cc-alert"><p>{title}</p><p>{children}</p></div>;
}

/* 大きな数字つきの、2つ並びの箱 */
export function Pair({ items }: { items: { title: string; text: string }[] }) {
  return (
    <div className="cc-pair">
      {items.map((item, i) => <div key={item.title}><span className="ts-sf">{i + 1}</span><span>{item.title}</span><span>{item.text}</span></div>)}
    </div>
  );
}

/* 確認のチェック。数は自由。保存はしない(ページを開き直すと外れる) */
export function Checks({ items }: { items: { title: ReactNode; text?: ReactNode }[] }) {
  return (
    <ul className="ts-card cc-checks">
      {items.map((item, i) => (
        <li key={i}>
          <label>
            <input type="checkbox" />
            <span><span>{item.title}</span>{item.text ? <span>{item.text}</span> : null}</span>
          </label>
        </li>
      ))}
    </ul>
  );
}

/* 見出しを見せて、中身を折りたたむ。中身は閉じていても HTML に入っている */
/* id: ページの中のリンクの行き先にするとき(悩みの入口など) */
export function HeadFold({ title, open = false, id, children }: { title: string; open?: boolean; id?: string; children: ReactNode }) {
  return (
    <details className="ts-fold cc-hfold" id={id} open={open || undefined}>
      <summary><span>{title}</span><Down /></summary>
      <div className="cc-hfold-body">{children}</div>
    </details>
  );
}

/* ---- 原稿からそのまま出す部品 ---- */

/* 原稿の「## 見出し」の節の中身(見出しの行はふくまない) */
export function sectionOf(source: string, heading: string): string {
  const lines = source.split("\n");
  const start = lines.findIndex((line) => line.trim() === `## ${heading}`);
  if (start < 0) throw new Error(`原稿に見出しがありません: ${heading}`);
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => /^## /.test(line));
  return (end < 0 ? rest : rest.slice(0, end)).join("\n").trim();
}

/* 原稿の文を、今までのコラムと同じ組み方で出す(リンク・表・裁決の行も同じ) */
export function Prose({ source, slug }: { source: string; slug: string }) {
  return <div className="kz-article cc-prose"><div className="ar-text column-body"><MarkdownArticle columnStyle source={source} appCtaSlug={slug} /></div></div>;
}

/* 原稿の節から、段落(空行で区切ったかたまり)を選んで取り出す。文は1字も変えない。
   heading が null なら、最初の見出しより前の文。from〜until で範囲(その文をふくむ段落から／その段落の手前まで)、
   only で残す段落、omit で外す段落を、段落の中の文の一部で指す(当たらなければエラー) */
export function pick(source: string, heading: string | null, { from, until, only, omit = [] }: { from?: string; until?: string; only?: string[]; omit?: string[] } = {}): string {
  const text = heading === null ? source.split(/^## /m)[0].trim() : sectionOf(source, heading);
  let blocks = text.split(/\n{2,}/).filter((block) => block.trim());
  const find = (key: string) => {
    const hits = blocks.filter((block) => block.includes(key));
    if (hits.length !== 1) throw new Error(`原稿の段落が1つに決まりません: ${key}(${hits.length})`);
    return blocks.indexOf(hits[0]);
  };
  const drop = new Set(omit.map(find));
  const keep = only ? new Set(only.map(find)) : null;
  const start = from ? find(from) : 0;
  const end = until ? find(until) : blocks.length;
  blocks = blocks.filter((_, i) => i >= start && i < end && !drop.has(i) && (!keep || keep.has(i)));
  return blocks.join("\n\n");
}

/* 「くわしく」。デザインの文に入っていない原稿の段落を、その節の下に閉じて置く。中身は pick() で取り出した原稿の文 */
export function Kuwashiku({ text, slug }: { text: string; slug: string }) {
  return (
    <details className="ts-fold is-simple cc-kuwashiku">
      <summary>くわしく</summary>
      <Prose source={text} slug={slug} />
    </details>
  );
}

/* 原稿の節を、見出しを見せて折りたたむ。見出しも文も原稿のまま */
export function SourceFold({ source, heading, slug, open = false, id }: { source: string; heading: string; slug: string; open?: boolean; id?: string }) {
  return <HeadFold title={heading} open={open} id={id}><Prose source={sectionOf(source, heading)} slug={slug} /></HeadFold>;
}

/* 原稿のよくある質問(リンクつきのまま)。構造化データは lib/columns.ts の extractColumnFaqs が同じ所から作る */
function rawFaqs(source: string): { question: string; answer: string[] }[] {
  const heading = source.split("\n").find((line) => /^## .*よくある質問/.test(line));
  if (!heading) throw new Error("原稿に、よくある質問の節がありません");
  const section = sectionOf(source, heading.slice(3).trim());
  return [...section.matchAll(/^\*\*Q[.．]\s*(.+?)\*\*\s*\n([\s\S]*?)(?=^\*\*Q[.．]|$(?![\s\S]))/gm)].map((m) => ({
    question: m[1],
    answer: m[2].trim().replace(/^A[.．]\s*/, "").split(/\n+/).filter(Boolean),
  }));
}

function FaqItem({ faq }: { faq: { question: string; answer: string[] } }) {
  /* .faq-question は scripts/verify-columns.mjs の検査9が見る印(今までのコラムと同じ名前) */
  return (
    <details className="ts-fold">
      <summary className="faq-question"><span>{inlineContent(faq.question)}</span><Down /></summary>
      <div className="ts-fold-body">{faq.answer.map((p, i) => <p key={i}>{inlineContent(p, `a-${i}`)}</p>)}</div>
    </details>
  );
}

/* よくある質問。first は先に見せる質問(原稿の質問文の一部。1つだけに当たること)。
   残りは「ほかの質問を…見る」の中。質問も答えも原稿の文のまま */
export function Faq({ source, first, moreLabel }: { source: string; first: string[] | number; moreLabel: (count: number) => string }) {
  const all = rawFaqs(source);
  const head = typeof first === "number" ? all.slice(0, first) : first.map((key) => {
    const hit = all.filter((faq) => faq.question.includes(key));
    if (hit.length !== 1) throw new Error(`先に見せる質問が1つに決まりません: ${key}(${hit.length})`);
    return hit[0];
  });
  const rest = all.filter((faq) => !head.includes(faq));
  return (
    <>
      <div className="ts-folds">{head.map((faq) => <FaqItem key={faq.question} faq={faq} />)}</div>
      {rest.length ? (
        <details className="cc-more">
          <summary>{moreLabel(rest.length)}</summary>
          <div className="ts-folds">{rest.map((faq) => <FaqItem key={faq.question} faq={faq} />)}</div>
        </details>
      ) : null}
    </>
  );
}

/* 出典の折りたたみ。中身は原稿の「## 出典」の節 */
export function Sources({ source, slug, references = [] }: { source: string; slug: string; references?: Reference[] }) {
  return (
    <details className="cc-src">
      <summary>出典を見る</summary>
      <Prose source={`## 出典\n\n${sectionOf(source, "出典")}`} slug={slug} />
      {/* 構造化データ(Article.citation)と同じ一覧。今までのコラムと同じ部品を、そのまま中に置く */}
      <ColumnReferences references={references} />
    </details>
  );
}

/* 「次に読む 1 本」。今までのコラムと同じ目印(.column-next)を付ける(サイトのつながりの検査が見る) */
export function NextRead({ id, ...props }: Parameters<typeof Next>[0] & { id?: string }) {
  return <div className="column-next" id={id}><Next {...props} /></div>;
}

/* 「次に読む」の箱の下の「特に関係が近い記事」「あわせて読みたい」(ほかのコラムと同じ選び方・同じ行の形) */
export function Related({ column, relatedSlugs, nextSlug }: { column: Column; relatedSlugs: string[]; nextSlug: string }) {
  return <div className="cc-related"><ColumnRelated column={column} relatedSlugs={relatedSlugs} nextSlug={nextSlug} /></div>;
}

/* いちばん下の行。「最終更新」の日付と、デザインの断り書き */
export function Updated({ column, note }: { column: Column; note?: string }) {
  return <p className="cc-updated">最終更新 <time dateTime={column.dateModified}>{formatDate(column.dateModified)}</time>{note ? `。${note}` : ""}</p>;
}
