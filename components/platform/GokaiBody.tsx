import Link from "next/link";
import type { GokaiBlock, GokaiBody as Body } from "@/data/gokai-bodies";
import { isPublishedInternalPath } from "@/lib/gokai";
import CaseLead from "@/components/platform/CaseLead";
import { headingId } from "@/components/MarkdownArticle";
import { ConclusionMore, NextRead } from "@/components/article/ArticleParts";
import { stripCheckedDate } from "@/lib/checked-date";

/* 出典の節では「確認日 …」を画面に出さない(データには残す) */
const noChecked = (block: GokaiBlock): GokaiBlock =>
  block.type === "ul" ? { ...block, items: block.items.map(stripCheckedDate) } : block.type === "p" ? { ...block, text: stripCheckedDate(block.text) } : block;

// 原稿の文字列は保持し、承認された **太字** と、出典の [資料の名前](https://…) だけを要素へ変換する。
function Inline({ text }: { text: string }) {
  return <>{text.split(/(\*\*[^*\n]+\*\*|\[[^[\]\n]+\]\(https:\/\/[^\s()]+\))/g).map((part, i) => {
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const link = part.match(/^\[(.+)\]\((https:.+)\)$/);
    return link ? <a key={i} href={link[2]} rel="noopener">{link[1]}</a> : part;
  })}</>;
}

function Block({ block, arrow }: { block: GokaiBlock; arrow: boolean }) {
  switch (block.type) {
    case "p": return <p><Inline text={block.text} /></p>;
    case "h3": return <h3><Inline text={block.text} /></h3>;
    case "ul": return <ul>{block.items.map((text, i) => <li key={i}><Inline text={text} /></li>)}</ul>;
    case "faq": return <div className="gokai-faq"><h3 className="faq-question" data-yougo-skip>Q. <Inline text={block.q} /></h3><p>A. <Inline text={block.a} /></p></div>;
    case "link": return isPublishedInternalPath(block.href) ? <Link href={block.href}>{arrow ? "→ " : ""}{block.label}</Link> : null;
    case "case": {
      return <div className="gokai-case"><p><CaseLead lead={block.lead} caseId={block.caseId} /> — <Inline text={block.text} /></p></div>;
    }
  }
}

const sectionClasses: Record<string, string> = {
  "結論": "ar-conclusion",
  "窓口で聞く一言": "gokai-ask",
  "出典": "gokai-sources",
};

/* 節ひとつ。見出しの id は、目次から飛ぶ先 */
export function GokaiSection({ section }: { section: Body["sections"][number] }) {
  return (
    <section className={sectionClasses[section.heading]}
      data-yougo-skip={section.heading === "出典" || section.heading === "同じ状況の人が、どうなったか" ? true : undefined}>
      <h2 id={headingId(section.heading)}>{section.heading}</h2>
      {section.heading === "結論" ? <>
        <Block block={section.blocks[0]} arrow />
        <ConclusionMore count={section.blocks.length - 1}>{section.blocks.slice(1).map((block, i) => <Block key={i} block={block} arrow />)}</ConclusionMore>
      </> : section.blocks.map((block, i) => <Block key={i} block={section.heading === "出典" ? noChecked(block) : block} arrow />)}
    </section>
  );
}

/* 「次に読む」の節は、緑の帯の中に出す。1本目は大きな枠、のこりは行のリンク */
export function GokaiNext({ section }: { section: Body["sections"][number] }) {
  const rows = section.blocks.flatMap((block) => block.type === "link" && isPublishedInternalPath(block.href) ? [{ href: block.href, title: block.label }] : []);
  return <NextRead rows={rows} headingId={headingId(section.heading)} />;
}
