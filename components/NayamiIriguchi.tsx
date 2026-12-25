import { articleHeadings } from "@/components/MarkdownArticle";
import { NAYAMI_IRIGUCHI, type NayamiTo } from "@/data/nayami-iriguchi";
import NayamiCard from "@/components/NayamiCard";
import "./nayami-iriguchi.css";

/* コラムの「悩みの入口」。data/nayami-iriguchi.ts にスラッグがあるコラムだけに出る。
   本文には埋め込まない。本文を読み終えたころに、画面の下から出るカード(NayamiCard)で見せる。
   ここでは、行き先の住所を決めるだけ。同じページの節は、data に id があればそれを、
   無ければ原稿(source)の見出しの文から id を引く(見出しが原稿に無ければ、ビルドを止める)。 */
export default function NayamiIriguchi({ slug, source }: { slug: string; source: string }) {
  const data = NAYAMI_IRIGUCHI[slug];
  if (!data) return null;
  const headings = articleHeadings(source, { columnStyle: true });
  const hrefOf = (to: NayamiTo): string => {
    if ("page" in to) return to.page;
    if (to.id) return `#${to.id}`;
    const hit = headings.find((heading) => heading.text === to.heading);
    if (!hit) throw new Error(`原稿に見出しがありません(悩みの入口): ${to.heading}`);
    return `#${hit.id}`;
  };
  return (
    <NayamiCard
      slug={slug}
      items={data.nayami.map((item) => ({ id: item.id, text: item.text, href: hrefOf(item.to) }))}
      hoka={{ short: data.hoka.short, href: hrefOf(data.hoka.to) }}
    />
  );
}
