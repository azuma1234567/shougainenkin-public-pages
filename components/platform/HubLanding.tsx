import MarkdownArticle from "@/components/MarkdownArticle";
import { DouguCards } from "@/components/platform/DouguCard";
import { PLACEMENTS, visiblePlacements } from "@/data/dougu";
import HubGokai from "@/components/platform/HubGokai";
import Link from "next/link";
import { Breadcrumb, PageDate } from "@/components/platform/Platform";
import { getHubContent } from "@/lib/hub-content";
import { hubJsonLd } from "@/lib/hub-jsonld";
import { hubColumnSlugs, type HubDefinition, HUBS } from "@/lib/hubs";
import { COLUMNS, type Column } from "@/lib/columns";
import { isPublishedInternalPath } from "@/lib/published-links";
import { SHOW_LISTINGS } from "@/lib/ads";
import { NENKIN_CRUMB } from "@/lib/entrance";
import CheckFootBox from "@/components/CheckFootBox";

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
  return <div className={`platform hub-landing${hub.kind === "erabu" ? " hub-erabu" : ""}`}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
    <header className="p-page-hero"><div className="p-container hub-reading-width"><Breadcrumb items={crumbs} currentPath={hub.path} jsonLd={false} /><h1>{content.title}</h1><PageDate updated={content.dateModified} /></div></header>
    <article className="p-container hub-reading-width hub-content" {...(hub.kind === "erabu" ? { "data-yougo-skip": "" } : {})}>
      <MarkdownArticle
        source={content.source}
        appCtaSlug={`hub-${hub.path.split("/").filter(Boolean).join("-")}`}
        faqAccordion
        /* 道具カードはリードの直後に差し込む。ハブ本文(data/hubs/*.json)は触らない。 */
        leadNotice={visiblePlacements(PLACEMENTS.hubs[hub.path]).length
          ? <DouguCards key="dougu" placements={PLACEMENTS.hubs[hub.path]} variant="hub" />
          : undefined}
      />
      {hub.kind !== "erabu" ? <HubGokai hubPath={hub.path} /> : null}
      {siblingLinks[hub.path]?.length ? <nav className="hub-sibling-links" aria-label="関連する病名ハブ">
        {siblingLinks[hub.path].map((path) => <Link key={path} href={path}>{siblingLabels[path] ?? HUBS.find((item) => item.path === path)?.shortLabel ?? path} →</Link>)}
      </nav> : null}
      {themeColumns.length > 0 ? <section className="related-columns hub-theme-columns">
        <h2>このテーマの記事</h2>
        <ul>{themeColumns.map((column) => <li key={column.slug}><Link href={`/columns/${column.slug}`}>{column.title}</Link></li>)}</ul>
      </section> : null}
      {SHOW_LISTINGS && SHAROUSHI_LINK_HUBS.has(hub.path) ? <p className="sr-find-link">相談先を探す → <Link href="/sharoushi">社労士を探す</Link></p> : null}
      <CheckFootBox />
    </article>
  </div>;
}
