import type { ReactNode } from "react";
import { articleHeadings, inlineContent } from "@/components/MarkdownArticle";
import { DouguCards } from "@/components/platform/DouguCard";
import { type Reference } from "@/components/ColumnFooter";
import { PLACEMENTS } from "@/data/dougu";
import { getColumn, type Column } from "@/lib/columns";
import { Body, CcPage, Checks, Faq, First, Head, HeadFold, Jump, NextRead, Prose, Related, Sources, Steps, Toc, Updated, hasOwnNumber } from "./Parts";
import CopyBox from "./CopyBox";
import Pick from "./Pick";
import NayamiIriguchi from "@/components/NayamiIriguchi";

/* デザインの無いコラム。原稿(content/columns/*.ts)の本文を、上から順にそのまま出す。
   文は1字も書き足さない・削らない。節ごとに「どの部品で見せるか」だけを、ページから渡す(SectionOpts)。
   指定の無い節・段落は、今までのコラムと同じ組み方(Prose)で出るので、リンクや表・裁決の行・アプリの案内もそのまま出る。 */
export type SectionOpts = {
  auto?: boolean;                  // 原稿の書き方だけで決める: 番号つき→手順、□・☐→チェック、「---」ではさんだ所→見本の箱(「先生へ」で始まるものだけ「文をコピー」)
  steps?: boolean;                 // 番号つきの並び(1. 2. …)を、番号つきの手順の形に
  checks?: boolean;                // 箇条書き(「- 」「- □ 」「☐ 」)を、確認のチェックに
  boxes?: boolean;                 // 箇条書きを、小さな箱の並びに
  copy?: "rule" | "quote" | "card"; // 「---」で囲んだ所／引用(>)／[カード開始:…]〜[カード終了] を、見本の箱に。card でコピーするのは、番号と「 — 」よりあとを除いた文だけ
  copyFor?: string[];              // 「文をコピー」を付ける小見出し(はじまりの文)。省くと、見本の箱の全部に付ける
  contrast?: boolean;              // 「×… → ○…」の行を、× と ○ の対比に
  subs?: "folds" | "pick" | "cards" | "steps" | "checks"; // ### の小見出しごとに: 折りたたむ／選ぶと出る／小さな箱／番号つき／確認のチェック
  open?: number | null;            // folds で、はじめに開いておく番号(0 から)。null は全部閉じる。省くと 0
  tail?: string;                   // 最後の ### のあとに、ふつうの本文として出す段落のはじまりの文
  sub?: SectionOpts;               // ### の中身に当てる指定(省くと、この節の指定と同じ)
};

const stripNumber = (line: string) => line.replace(/^\d+\.\s*/, "");
const stripBullet = (line: string) => line.replace(/^(?:-\s*□\s*|-\s+|☐\s*)/, "");
/* かっこが閉じていない(=「:」が、リンクやかっこの中にある) */
const unclosed = (text: string) => [["(", ")"], ["（", "）"], ["[", "]"], ["「", "」"]].some(([a, b]) => text.split(a).length !== text.split(b).length);
/* 「**太字。** つづき」を、題と説明に分ける(文は変えない) */
const titled = (item: string, colon = false): { title?: ReactNode; text?: ReactNode } => {
  const m = item.match(/^\*\*(.+?)\*\*\s*(.*)$/);
  if (!m && colon) {
    /* 番号つきの手順: 「題:説明」の1文は、最初の「:」の前を題、後ろを説明にする(「:」は出さない。文は変えない)。
       リンクやかっこの中の「:」、URL の「:」、時刻(10:30)の「:」では分けない */
    const at = item.search(/[:：]/);
    const before = item.slice(0, at), after = item.slice(at + 1);
    if (at > 0 && after.trim() && !unclosed(before) && !after.startsWith("//") && !(/\d$/.test(before) && /^\d/.test(after))) return { title: inlineContent(before.trim()), text: inlineContent(after.trim()) };
  }
  if (!m) return { text: inlineContent(item) };
  return { title: inlineContent(m[1]), text: m[2] ? inlineContent(m[2]) : undefined };
};

type Chunk =
  | { kind: "prose" | "rule"; lines: string[] }
  | { kind: "quote" | "ol" | "ul" | "card"; lines: string[] }
  | { kind: "squares"; items: string[][] }
  | { kind: "contrast"; line: string }
  | { kind: "boxes"; items: string[] };

/* 節の文を、上から順に「かたまり」に分ける。指定のある形だけを取り出し、残りは本文(prose)のまま */
function chunks(text: string, opts: SectionOpts): Chunk[] {
  const lines = text.split("\n");
  const out: Chunk[] = [];
  let prose: string[] = [];
  const flush = () => { if (prose.some((line) => line.trim())) out.push({ kind: "prose", lines: prose }); prose = []; };
  const run = (start: number, test: (line: string) => boolean) => { let end = start; while (end < lines.length && test(lines[end].trim())) end += 1; return end; };
  for (let i = 0; i < lines.length;) {
    const line = lines[i].trim();
    if ((opts.copy === "rule" || opts.auto) && line === "---") {
      const close = lines.findIndex((l, n) => n > i && l.trim() === "---");
      if (close > i) { flush(); out.push({ kind: "rule", lines: lines.slice(i + 1, close) }); i = close + 1; continue; }
    }
    if (opts.copy === "card" && /^\[カード開始(:[^\]]+)?\]$/.test(line)) {
      const close = lines.findIndex((l, n) => n > i && l.trim() === "[カード終了]");
      if (close > i) { flush(); out.push({ kind: "card", lines: lines.slice(i + 1, close) }); i = close + 1; continue; }
    }
    /* 「□ 書類の名前」の行と、その下につづく説明の行(入手先・※)。空行をはさんで次の □ へつづく */
    if (opts.checks && line.startsWith("□")) {
      const items: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("□")) {
        const end = run(i + 1, (l) => l !== "" && !l.startsWith("□") && l !== "---" && !l.startsWith("#"));
        items.push(lines.slice(i, end).map((l) => l.trim()));
        i = end;
        while (i < lines.length && lines[i].trim() === "" && lines.slice(i).find((l) => l.trim())?.trim().startsWith("□")) i += 1;
      }
      flush(); out.push({ kind: "squares", items }); continue;
    }
    /* auto: 「□ …」「- □ …」「☐ …」の行。1行に □ がいくつも並ぶときは、□ ごとに1項目にする(文は変えない) */
    if (opts.auto && /^(?:-\s*)?[□☐]/.test(line)) {
      const end = run(i, (l) => /^(?:-\s*)?[□☐]/.test(l));
      flush(); out.push({ kind: "boxes", items: lines.slice(i, end).flatMap((l) => l.trim().replace(/^-\s*/, "").split(/[□☐]/).map((item) => item.trim()).filter(Boolean)) }); i = end; continue;
    }
    if (opts.copy === "quote" && line.startsWith(">")) { const end = run(i, (l) => l.startsWith(">")); flush(); out.push({ kind: "quote", lines: lines.slice(i, end) }); i = end; continue; }
    if ((opts.steps || opts.auto) && /^\d+\.\s/.test(line)) { const end = run(i, (l) => /^\d+\.\s/.test(l)); flush(); out.push({ kind: "ol", lines: lines.slice(i, end) }); i = end; continue; }
    if ((opts.checks || opts.boxes) && /^(?:-\s|☐)/.test(line)) { const end = run(i, (l) => /^(?:-\s|☐)/.test(l)); flush(); out.push({ kind: "ul", lines: lines.slice(i, end) }); i = end; continue; }
    if (opts.contrast && /^×.* → ○/.test(line)) { flush(); out.push({ kind: "contrast", line }); i += 1; continue; }
    prose.push(lines[i]); i += 1;
  }
  flush();
  return out;
}

/* かたまりを画面にする。title は、見本の箱の題(その節・小見出しの見出し) */
function Blocks({ text, opts, slug, title }: { text: string; opts: SectionOpts; slug: string; title: string }) {
  return (
    <>
      {chunks(text, opts).map((chunk, i) => {
        if (chunk.kind === "prose") return <Prose key={i} source={chunk.lines.join("\n").trim()} slug={slug} />;
        if (chunk.kind === "ol") {
          const heads = chunk.lines.map((line) => stripNumber(line.trim()));
          return <Steps key={i} plain={heads.every(hasOwnNumber)} items={heads.map((head) => titled(head, true))} />;
        }
        if (chunk.kind === "ul") {
          const items = chunk.lines.map((line) => titled(stripBullet(line.trim())));
          if (opts.boxes) return <div key={i} className="cc-boxes">{items.map((item, n) => <div key={n} className="ts-card cc-box">{item.title ? <p className="cc-box-title">{item.title}</p> : null}{item.text ? <p>{item.text}</p> : null}</div>)}</div>;
          return <Checks key={i} items={items.map((item) => (item.title ? { title: item.title, text: item.text } : { title: item.text }))} />;
        }
        if (chunk.kind === "squares") return <Checks key={i} items={chunk.items.map(([head, ...rest]) => ({ title: inlineContent(head.replace(/^□\s*/, "")), text: rest.length ? rest.map((line, n) => <span key={n} className="cc-check-line">{inlineContent(line)}</span>) : undefined }))} />;
        if (chunk.kind === "boxes") return <Checks key={i} items={chunk.items.map((item) => ({ title: inlineContent(item) }))} />;
        if (chunk.kind === "contrast") {
          const m = chunk.line.match(/^×(.*?) → ○(.*)$/)!;
          return (
            <div key={i} className="ts-card cc-vs">
              <p className="is-ng"><span aria-hidden="true">×</span><span className="cc-sr">×</span>{inlineContent(m[1])}</p>
              <span className="cc-vs-arrow" aria-hidden="true">→</span><span className="cc-sr"> → </span>
              <p className="is-ok"><span aria-hidden="true">○</span><span className="cc-sr">○</span>{inlineContent(m[2])}</p>
            </div>
          );
        }
        const withButton = !opts.copyFor || opts.copyFor.some((key) => title.startsWith(key));
        if (chunk.kind === "quote") {
          const lines = chunk.lines.map((line) => line.trim().replace(/^>\s?/, ""));
          return (
            <CopyBox key={i} title={title} copy={withButton ? lines.join("\n") : undefined}>
              {lines.map((line, k) => (line ? <p key={k}>{inlineContent(line)}</p> : <span key={k} className="cc-copy-gap" />))}
            </CopyBox>
          );
        }
        const inner = chunk.lines.join("\n").trim();
        if (chunk.kind === "card") {
          const only = chunk.lines.map((line) => line.trim()).filter(Boolean).map((line) => stripNumber(line).split(" — ")[0]);
          return <CopyBox key={i} title={title} copy={only.join("\n")}><Prose source={inner} slug={slug} /></CopyBox>;
        }
        /* auto: 「先生へ」で始まる見本(医師に渡すメモ)だけ、コピーできる。記入例には付けない */
        const button = opts.auto && opts.copy !== "rule" ? inner.startsWith("先生へ") : withButton;
        return <CopyBox key={i} title={title} copy={button ? inner : undefined}><Prose source={inner} slug={slug} /></CopyBox>;
      })}
    </>
  );
}

function splitSubs(text: string): string[] {
  const lines = text.split("\n");
  const rules = lines.map((line, n) => (line.trim() === "---" ? n : -1)).filter((n) => n >= 0);
  const inside = (n: number) => { for (let k = 0; k + 1 < rules.length; k += 2) if (n > rules[k] && n < rules[k + 1]) return true; return false; };
  const parts: string[][] = [[]];
  lines.forEach((line, n) => { if (line.startsWith("### ") && !inside(n)) parts.push([line.slice(4)]); else parts[parts.length - 1].push(line); });
  return parts.map((part) => part.join("\n"));
}

/* 1つの節(## の中身)。### の小見出しがあれば、指定の形に分ける */
export function Section({ text, opts = {}, slug, title }: { text: string; opts?: SectionOpts; slug: string; title: string }) {
  /* auto では、「---」ではさんだ見本の中の「### 」は小見出しにしない(見本の中身としてそのまま出す) */
  const parts = opts.auto ? splitSubs(text) : text.split(/^### /m);
  const intro = parts[0].trim();
  const subs = parts.slice(1).map((part) => { const at = part.indexOf("\n"); return { title: (at < 0 ? part : part.slice(0, at)).trim(), body: at < 0 ? "" : part.slice(at + 1).trim() }; });
  let tail = "";
  if (opts.tail && subs.length) {
    const last = subs[subs.length - 1];
    const blocks = last.body.split(/\n{2,}/);
    const at = blocks.findIndex((block) => block.startsWith(opts.tail!));
    if (at < 0) throw new Error(`原稿に段落がありません: ${opts.tail}`);
    last.body = blocks.slice(0, at).join("\n\n");
    tail = blocks.slice(at).join("\n\n");
  }
  const subOpts = opts.sub ?? { ...opts, subs: undefined, tail: undefined };
  const inner = (sub: { title: string; body: string }) => <Blocks text={sub.body} opts={subOpts} slug={slug} title={sub.title} />;
  const open = opts.open === undefined ? 0 : opts.open;
  return (
    <>
      {intro ? <Blocks text={intro} opts={opts} slug={slug} title={title} /> : null}
      {subs.length === 0 ? null
        : opts.subs === "folds" ? <div className="cc-hfolds">{subs.map((sub, i) => <HeadFold key={sub.title} title={sub.title} open={i === open}><div className="cc-stack">{inner(sub)}</div></HeadFold>)}</div>
        : opts.subs === "pick" ? <Pick options={subs.map((sub) => ({ label: sub.title, panel: <div className="cc-stack">{inner(sub)}</div> }))} />
        : opts.subs === "cards" ? <div className="cc-boxes">{subs.map((sub) => <div key={sub.title} className="ts-card cc-box"><h3>{inlineContent(sub.title)}</h3>{inner(sub)}</div>)}</div>
        : opts.subs === "checks" ? <Checks items={subs.map((sub) => ({ title: inlineContent(sub.title), text: sub.body ? sub.body.split(/\n{2,}/).map((block, n) => <span key={n} className="cc-check-line">{inlineContent(block.replace(/\n/g, " "))}</span>) : undefined }))} />
        : opts.subs === "steps" ? <Steps plain={subs.every((sub) => hasOwnNumber(sub.title))} items={subs.map((sub) => ({ title: inlineContent(sub.title), text: inner(sub) }))} />
        : subs.map((sub) => {
          /* 見本の箱がある小見出しは、箱の題に見出しを出すので、h3 をくり返さない */
          const boxed = subOpts.copy && chunks(sub.body, subOpts).some((chunk) => chunk.kind === "rule" || chunk.kind === "quote");
          return <div key={sub.title} className="cc-sub">{boxed ? null : <h3>{inlineContent(sub.title)}</h3>}{inner(sub)}</div>;
        })}
      {tail ? <Prose source={tail} slug={slug} /> : null}
    </>
  );
}

/* 原稿の ## ごとの中身(よくある質問・出典は別に出すので、ここには入れない) */
function sections(source: string): { preamble: string; list: { title: string; text: string }[] } {
  const parts = source.split(/^## /m);
  const list = parts.slice(1).map((part) => { const at = part.indexOf("\n"); return { title: part.slice(0, at).trim(), text: part.slice(at + 1).trim() }; })
    .filter((section) => !/よくある質問/.test(section.title) && section.title !== "出典");
  return { preamble: parts[0].trim(), list };
}

/* ページ全体。上から: パンくず・題・「まず、これだけ」(原稿の結論)・目次・本文・よくある質問・次に読む・関連記事・出典・最終更新 */
export default function SourcePage({ column, source, references, relatedSlugs, sectionOpts = {}, extraJsonLd, faqFirst = 5, auto = false, linksAfter = {} }: {
  /* 節の終わりに足す、サイト内リンク(節の見出し → 行き先)。原稿には無い行なので、ページの側で持つ */
  linksAfter?: Record<string, { href: string; label: string }>;
  column: Column; source: string; references: Reference[]; relatedSlugs: string[]; auto?: boolean;
  sectionOpts?: Record<string, SectionOpts>; extraJsonLd?: Record<string, unknown>[]; faqFirst?: number;
}) {
  const { preamble, list } = sections(source);
  for (const key of Object.keys(sectionOpts)) if (!list.some((section) => section.title === key)) throw new Error(`原稿に見出しがありません: ${key}`);
  const headings = articleHeadings(source, { columnStyle: true });
  const idOf = (title: string) => headings.find((heading) => heading.text === title)?.id ?? title;
  /* 悩みの入口の行き先。見出しが原稿に無ければ、ビルドを止める */
  const strictIdOf = (title: string) => { const hit = headings.find((heading) => heading.text === title); if (!hit) throw new Error(`原稿に見出しがありません(悩みの入口): ${title}`); return hit.id; };
  const lead = column.lead ?? [];
  const nextSlug = column.nextSlug ?? relatedSlugs[0];
  const next = getColumn(nextSlug);
  const placements = PLACEMENTS.columns[column.slug];
  return (
    <CcPage column={column} source={source} references={references} extraJsonLd={extraJsonLd}>
      <Head column={column} />
      {lead.length ? <First text={lead[0]} more={lead.slice(1)} /> : null}
      <Jump column={column} />
      <Toc fold items={[...list.map((section) => ({ id: idOf(section.title), text: section.title })), { id: "faq", text: "よくある質問" }]} />
      <Body>
        <DouguCards placements={placements} position="before" />
        {preamble ? <Prose source={preamble} slug={column.slug} /> : null}
        {list.map((section, i) => (
          <SectionBlock key={section.title} id={idOf(section.title)} title={section.title} before={i === 1 ? <NayamiIriguchi slug={column.slug} idOf={strictIdOf} /> : null}>
            <Section text={section.text} opts={sectionOpts[section.title] ?? (auto ? { auto: true } : undefined)} slug={column.slug} title={section.title} />
            {linksAfter[section.title] ? <Prose source={`→ ${linksAfter[section.title].label}(${linksAfter[section.title].href})`} slug={column.slug} /> : null}
          </SectionBlock>
        ))}
        <DouguCards placements={placements} position="after" />
        <h2 id="faq">よくある質問</h2>
        <Faq source={source} first={faqFirst} moreLabel={() => "ほかの質問を見る"} />
      </Body>
      {/* 「次に読む」「読む」は、今までのコラムと同じ言葉。題は「 — 」より前(今までと同じ決まり) */}
      <NextRead label="次に読む" title={next.title.split(/\s*—\s*/)[0]} href={`/columns/${nextSlug}`} button="読む" />
      <Related column={column} relatedSlugs={relatedSlugs} nextSlug={nextSlug} />
      <Sources source={source} slug={column.slug} references={references} />
      <Updated column={column} />
    </CcPage>
  );
}

/* before: この節の h2 の直前に置くもの(悩みの入口。2つ目の節の前=最初の節が終わった直後) */
function SectionBlock({ id, title, before, children }: { id: string; title: string; before?: ReactNode; children: ReactNode }) {
  return <>{before}<h2 id={id}>{inlineContent(title)}</h2>{children}</>;
}

