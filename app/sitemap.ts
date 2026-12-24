import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";
import { COLUMNS_BY_DATE } from "@/lib/columns";
import { PUBLISHED_CONTENT_HUBS } from "@/lib/hubs";
import { GOKAI } from "@/data/gokai";
import { GOKAI_BODIES_UPDATED } from "@/data/gokai-bodies";
import { HUB_CONTENT } from "@/lib/hub-content";
import { articleSitemapDate, SITEMAP_STATIC_DATES } from "@/lib/sitemap-static-dates";
import { SHOW_LISTINGS } from "@/lib/ads";
import { PREFECTURES_47 } from "@/data/sharoushi/prefectures";
import { latestUpdated, OFFICES, officesForPref } from "@/lib/sharoushi";
import { MORITA_ARTICLES, moritaPath } from "@/lib/morita";

// 全エントリに lastModified を付ける(監査 §4-1)。changeFrequency と priority は付けない
// (Google は見ていない。付けるとノイズになる)。
// sitemap に意図的に入れないページは lib/sitemap-excluded.ts に理由つきで並べている。
// (理由をここに二重に書かない。公開前チェック C-1 はそのリストを見て、入れ忘れと区別する。)
/* 日付の出どころが無いまま new Date(undefined) にすると Invalid Date になり、
   ビルドが「/sitemap.xml の prerender に失敗」とだけ言って理由が分からない。ここで落とす。 */
function dateFor(path: string): string {
  const hub = HUB_CONTENT[path];
  const date = hub ? articleSitemapDate(hub.dateModified) : SITEMAP_STATIC_DATES[path];
  if (!date) throw new Error(`sitemap: ${path} の lastModified が無い。lib/sitemap-static-dates.ts に足すこと`);
  return date;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = [
    "/",
    // 障害年金の入口と、相談・受診(2026-12-18 サイト刷新)
    "/shougainenkin",
    "/soudan",
    "/hajimete",
    "/shinsei",
    "/byoki/utsu-soukyoku",
    "/jitsurei",
    "/nayami/fushikyu",
    "/columns",
    "/about",
    "/support",
    "/privacy",
    "/terms",
    "/ads",
    "/ads/sharoushi",
    "/app",
    // アプリ向けの法務ページ。サイト向けの /privacy /terms とは別文書。
    "/app/privacy",
    "/app/terms",
    // 運営者のもうひとつのアプリの紹介ページ。/kizuki/support・privacy・terms は noindex なので入れない。
    "/kizuki",
    // こころのセルフチェック(入口と3つのチェック)。data/check/texts.ts の CHECK_PUBLISHED が true のときに検索に出す。
    "/check",
    "/check/stress",
    "/check/utsu",
    "/check/fuan",
    "/check/jikokouteikan",
    "/quality",
    "/yougo",
    "/gokai",
    "/suuji",
    "/byoki",
    "/nayami",
    "/joukyou",
    "/okane",
    "/erabu",
    "/jukyuugo",
    "/dougu/mitate",
    "/dougu/kingaku",
    "/dougu/shorui",
    "/dougu/madoguchi",
    "/dougu/moushitatesho",
    "/dougu/kougin",
    "/dougu/koushin",
    // 通院ガイド(入口と11枚。傷病手当金の目安は /dougu の下)
    "/tsuin",
    "/tsuin/mayou",
    "/tsuin/tsuinreki",
    "/tsuin/shinsatsu-jikan",
    "/tsuin/byoumei",
    "/tsuin/itsumade",
    "/tsuin/seido",
    "/tsuin/kyushoku",
    "/tsuin/fukushoku",
    "/tsuin/shindansho",
    "/tsuin/shirareru",
    "/tsuin/awanai",
    "/dougu/shoubyou",
  ].map((path) => ({
    url: `${SITE_URL}${path === "/" ? "" : path}`,
    /* 一覧に入れているがハブが中身を持つページ(/byoki/utsu-soukyoku など)は、ハブの日付を使う */
    lastModified: new Date(dateFor(path)),
  }));

  const columnPages: MetadataRoute.Sitemap = COLUMNS_BY_DATE.map((column) => ({
    url: `${SITE_URL}/columns/${column.slug}`,
    lastModified: new Date(articleSitemapDate(column.dateModified, `/columns/${column.slug}`)),
  }));

  const gokaiPages: MetadataRoute.Sitemap = GOKAI.map((card) => ({
    url: `${SITE_URL}/gokai/${card.slug}`,
    lastModified: new Date(articleSitemapDate(GOKAI_BODIES_UPDATED)),
  }));

  const existing = new Set(staticPages.map((item) => item.url));
  const hubPages: MetadataRoute.Sitemap = PUBLISHED_CONTENT_HUBS
    .filter((hub) => !existing.has(`${SITE_URL}${hub.path}`))
    .map((hub) => ({ url: `${SITE_URL}${hub.path}`, lastModified: new Date(dateFor(hub.path)) }));
  /* 社労士を探す(docs/claude-code-sharoushi-list-2026-09-16-instructions.md §4-4)。SHOW_LISTINGS が true のときだけ。
     lastmod は事務所が updatedAt、都道府県は配下の最大、一覧は全体の最大(0件なら checkedOn)。 */
  const sharoushiPages: MetadataRoute.Sitemap = SHOW_LISTINGS
    ? [
        { url: `${SITE_URL}/sharoushi`, lastModified: new Date(latestUpdated(OFFICES)) },
        ...PREFECTURES_47.map((p) => ({ url: `${SITE_URL}/sharoushi/${p.pref}`, lastModified: new Date(latestUpdated(officesForPref(p.pref))) })),
        ...OFFICES.map((o) => ({ url: `${SITE_URL}/sharoushi/${o.pref}/${o.id}`, lastModified: new Date(o.updatedAt) })),
      ]
    : [];
  /* 森田療法の区画(docs/claude-code-morita-2026-10-06-instructions.md §7)。ハブも記事も lib/morita.ts の dateModified。 */
  const moritaPages: MetadataRoute.Sitemap = MORITA_ARTICLES.map((a) => ({ url: `${SITE_URL}${moritaPath(a)}`, lastModified: new Date(articleSitemapDate(a.dateModified, moritaPath(a))) }));
  return [...staticPages, ...hubPages, ...gokaiPages, ...columnPages, ...moritaPages, ...sharoushiPages];
}
