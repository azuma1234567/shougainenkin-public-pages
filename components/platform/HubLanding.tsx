import ArticleToc from "@/components/ArticleToc";
import MarkdownArticle, { articleHeadings, headingId } from "@/components/MarkdownArticle";
import { ArticleEnd, ArticlePage, Conclusion, NextRows, rise } from "@/components/article/ArticleParts";
import { DouguCards } from "@/components/platform/DouguCard";
import { PLACEMENTS } from "@/data/dougu";
import { Fold } from "@/components/kz/Parts";
import HubGokai from "@/components/platform/HubGokai";
import Link from "next/link";
import { Breadcrumb, PageDate } from "@/components/platform/Platform";
import { getHubContent, hubParts } from "@/lib/hub-content";
import { hubLayout, hubNumbers } from "@/lib/hub-layout";
import { hubJsonLd } from "@/lib/hub-jsonld";
import { hubColumnSlugs, type HubDefinition, HUBS } from "@/lib/hubs";
import { COLUMNS, type Column } from "@/lib/columns";
import { isPublishedInternalPath } from "@/lib/published-links";
import { SHOW_LISTINGS } from "@/lib/ads";
import { NENKIN_CRUMB } from "@/lib/entrance";

/* 「社労士を探す」への導線を末尾に出すハブ(docs/claude-code-sharoushi-list-2026-09-16-instructions.md §4-3)。
   SHOW_LISTINGS が true のときだけ。本文の途中には入れない。これ以外のハブ・47記事には置かない。 */
const SHAROUSHI_LINK_HUBS = new Set([
  "/erabu/jibun-ka-irai", "/erabu/erabikata", "/erabu/hiyou-souba", "/erabu/fushikyu-no-ato", "/erabu/irai-subeki-case",
  "/nayami/fushikyu",
]);

const siblingLinks: Record<string, string[]> = {
  "/byoki/utsu-soukyoku": ["/byoki/tougou"],
  "/byoki/tekiou-fuan": ["/byoki/tougou", "/byoki/izon"],
  "/byoki/tougou": ["/byoki/izon"],
  "/byoki/tounyou": ["/byoki/jinzou-touseki", "/byoki/shikaku"],
  "/byoki/jinzou-touseki": ["/byoki/tounyou", "/byoki/shinzou"],
  "/byoki/shinzou": ["/byoki/shitai", "/byoki/kokyuuki"],
  "/byoki/shitai": ["/byoki/nanbyou"],
  "/byoki/chiteki": ["/byoki/hattatsu"],
  "/byoki/hattatsu": ["/byoki/chiteki"],
  "/byoki/ninchishou": ["/byoki/koujinou"],
  "/byoki/koujinou": ["/byoki/ninchishou", "/byoki/gengo", "/byoki/nanbyou"],
  "/byoki/gengo": ["/byoki/koujinou", "/byoki/choukaku"],
  "/byoki/kanzou": ["/byoki/gan"],
  "/byoki/gan": ["/byoki/kanzou", "/byoki/ketsueki"],
  "/byoki/ketsueki": ["/byoki/gan", "/byoki/kokyuuki"],
  "/byoki/kokyuuki": ["/byoki/shinzou"],
  "/byoki/shikaku": ["/byoki/tounyou", "/byoki/choukaku"],
  "/byoki/choukaku": ["/byoki/gengo", "/byoki/shikaku"],
  "/byoki/nanbyou": ["/byoki/shitai", "/byoki/ninchishou", "/byoki/tenkan"],
};
const siblingLabels: Record<string, string> = {
  "/byoki/tounyou": "糖尿病", "/byoki/jinzou-touseki": "腎臓病・人工透析",
  "/byoki/shinzou": "心臓病", "/byoki/shitai": "肢体の障害",
  "/byoki/chiteki": "知的障害", "/byoki/hattatsu": "発達障害",
  "/byoki/ninchishou": "認知症(若年性を含む)", "/byoki/koujinou": "高次脳機能障害", "/byoki/izon": "依存症",
  "/byoki/kanzou": "肝臓の病気", "/byoki/kokyuuki": "呼吸器の病気", "/byoki/ketsueki": "血液・造血器の病気",
  "/byoki/shikaku": "目の障害", "/byoki/choukaku": "耳の障害・めまい", "/byoki/gengo": "話す・食べる機能の障害", "/byoki/nanbyou": "難病・その他の病気",
};

export const HUB_RELATED_LIMIT = 8;

/* ハブの関連記事: 逆引き(primary → secondary)→ relatedSlugs の順。重複は1枚、存在しない slug と未公開の記事は除き、上限8枚。 */
export function relatedColumnsOfHub(hub: HubDefinition): Column[] {
  const bySlug = new Map(COLUMNS.map((column) => [column.slug, column] as const));
  const seen = new Set<string>();
  const out: Column[] = [];
  for (const slug of [...hubColumnSlugs(hub.path), ...hub.relatedSlugs]) {
    if (seen.has(slug)) continue;
    const column = bySlug.get(slug);
    if (!column || !isPublishedInternalPath(`/columns/${slug}`)) continue;
    seen.add(slug);
    out.push(column);
  }
  return out.slice(0, HUB_RELATED_LIMIT);
}

export default function HubLanding({ hub }: { hub: HubDefinition }) {
  const content = getHubContent(hub.path);
  if (!content) return null;
  /* 途中の階層(病気から探す など)にも href を付ける。付けないと BreadcrumbList から
     落ちてしまい、表示のパンくずと構造化データの経路がずれる(site-structure §8 検査5)。 */
  const sectionPath = `/${hub.path.split("/")[1]}`;
  const crumbs = content.breadcrumb.map((label, index, all) => index === 0 ? NENKIN_CRUMB : ({
    label,
    href: index === all.length - 1 ? undefined : sectionPath,
  }));
  /* 構造化データは lib/hub-jsonld.ts が1つの @graph にまとめる(Article ＋ BreadcrumbList ＋ FAQPage ＋ Person。
     docs/seo-aio-2026-09-16-instructions.md §1)。<Breadcrumb> 側の BreadcrumbList は止めて二重にしない。
     FAQ は本文から取り出したものだけ。画面に無い Q/A は入れない。 */
  const jsonLd = hubJsonLd(hub, content);
  /* ハブ → 記事 の導線(指示書 2026-09-04 その2 §2 T8)。
     手書きの siblingLinks は増やさず、記事側の棚割りを逆引き(primary → secondary)して出し、
     そのあとに hub の relatedSlugs を足す(2026-09-08)。重複は1枚、存在しない slug と未公開の記事は出さない。
     1ハブの上限は8枚(超える分は relatedSlugs の後ろから落とす)。 */
  const themeColumns = relatedColumnsOfHub(hub);
  /* 原稿のはじめの「リード(直答)」は、緑の線の枠「先に、答え」に入れる。残りは lib/hub-layout.ts が部品に分ける(文はそのまま) */
  const { lead, body } = hubParts(content.source);
  const [leadFirst, ...leadMore] = lead.split(/\n\s*\n/).map((block) => block.trim()).filter((block) => block && block !== "---");
  const { parts, outline, next } = hubLayout(body);
  const numbers = hubNumbers(hub.path, content.source);
  const text = { appCtaSlug: `hub-${hub.path.split("/").filter(Boolean).join("-")}`, faqAccordion: true };
  const siblings = siblingLinks[hub.path] ?? [];
  const themeRows = <NextRows rows={themeColumns.map((column) => ({ href: `/columns/${column.slug}`, title: column.title, note: column.category }))} />;
  return (
    <ArticlePage className="hub-landing" skipYougo={hub.kind === "erabu"}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="kz-box ar-top">
        <Breadcrumb items={crumbs} currentPath={hub.path} jsonLd={false} separator=" ＞ " />
        <h1 {...rise(0, true)}>{content.title}</h1>
        <PageDate updated={content.dateModified} />
        <Conclusion title="先に、答え" count={leadMore.length} first={<MarkdownArticle source={leadFirst} {...text} />} more={<MarkdownArticle source={leadMore.join("\n\n")} {...text} />} />
        {numbers.length > 0 ? <dl className="kz-numbers" data-yougo-skip="">
          {numbers.map(({ value, label }, i) => <div key={value} {...rise(i + 2, true)}><dt>{label.replace(" | ", " ")}</dt><dd data-long={value.length > 6 ? "" : undefined}>{value}</dd></div>)}
        </dl> : null}
        <ArticleToc headings={articleHeadings(outline, { faqAccordion: true })} />
      </div>
      <div className="kz-box ar-text">
        {/* 道具カードは本文の前に置く。ハブ本文(data/hubs/*.json)は触らない。 */}
        <DouguCards placements={PLACEMENTS.hubs[hub.path]} variant="hub" />
        <div className="hub-content">
          {parts.map((part, i) => part.kind === "text" ? <MarkdownArticle key={i} source={part.source} {...text} /> : part.items.map((item, n) => (
            <div className="hub-stumble" key={`${i}-${n}`}><p className="hub-stumble-n">つまずき {n + 1}</p><MarkdownArticle source={item} {...text} /></div>
          )))}
        </div>
      </div>
      <ArticleEnd before={next?.tired ? <section className="kz-card hub-tired"><h2 className="kz-h2-plain" id="しんどくなったら">しんどくなったら</h2><MarkdownArticle source={next.tired} {...text} /></section> : null}>
        {next ? <section className={`ar-nextbox hub-next ${rise().className}`} style={rise().style}>
          <h2 className="kz-h2-plain" id={headingId(next.heading)}>{next.heading}</h2>
          {next.blocks.map((block, i) => <div key={i} className={block.go ? "hub-next-go" : undefined}><MarkdownArticle source={block.source} {...text} /></div>)}
        </section> : null}
        {next?.related ? <p className="hub-related">{next.related}</p> : null}
        {next?.columnsSource ? <section><h2 id="関連コラム">関連コラム</h2>{next.columns ? <NextRows rows={next.columns} /> : <MarkdownArticle source={next.columnsSource} {...text} />}</section> : null}
        {/* 「関連コラム」があるページでは、自動で出す一覧は折りたたむ(行が続きすぎるため) */}
        {themeColumns.length > 0 ? <section className="hub-theme-columns">
          {next?.columnsSource ? <Fold title="このテーマの記事">{themeRows}</Fold> : <><h2>このテーマの記事</h2>{themeRows}</>}
        </section> : null}
        {hub.kind !== "erabu" ? <HubGokai hubPath={hub.path} /> : null}
        {siblings.length ? <nav className="hub-sibling-links" aria-label="関連する病名ハブ">
          {siblings.map((path) => <Link key={path} href={path}>{siblingLabels[path] ?? HUBS.find((item) => item.path === path)?.shortLabel ?? path} →</Link>)}
        </nav> : null}
        {SHOW_LISTINGS && SHAROUSHI_LINK_HUBS.has(hub.path) ? <p className="sr-find-link">相談先を探す → <Link href="/sharoushi">社労士を探す</Link></p> : null}
      </ArticleEnd>
    </ArticlePage>
  );
}
