import type { Metadata } from "next";
import Link from "next/link";
import { Chevron } from "@/components/kz/Parts";
import { ListEnd, ListPage, ListTop } from "@/components/list/ListParts";
import YougoAnchorLanding from "@/components/YougoAnchorLanding";
import YougoCopyLink from "@/components/YougoCopyLink";
import { YOUGO, YOUGO_CATEGORIES, type YougoCategory, type YougoEntry } from "@/data/yougo";
import { SITE_URL } from "@/lib/constants";
import { isPublishedRelatedPath, kanaGroup, YOUGO_KANA_GROUPS } from "@/lib/yougo";
import { pageMetadata } from "@/lib/seo";

// 用語辞典は1ページに40語(docs/codex-phase2-yougo-revision-2026-09-02.md)。
// 各語は <section id="<slug>"> で、/yougo#<slug> で直接飛べる。

const META_TITLE = "障害年金の用語辞典";
const DESCRIPTION = "障害年金の手続きや審査で使われる40の用語を、やさしい言葉で説明しています。初診日、障害認定日、事後重症請求、現症日、保険料納付要件、日常生活能力の判定、額改定請求、障害状態確認届、支給停止、法定免除など、書類に出てくる言葉の意味をその場で確かめられます。";
export const metadata: Metadata = pageMetadata({ title: `${META_TITLE}｜書類と審査に出てくる40の言葉`, description: DESCRIPTION, path: "/yougo" });

const CATEGORY_IDS: Record<YougoCategory, string> = {
  "初診日まわり": "cat-shoshinbi",
  "書類": "cat-shorui",
  "審査": "cat-shinsa",
  "お金・要件": "cat-okane",
  "受給後": "cat-jukyugo",
};

// 五十音の各行から、ページ順で最初に出てくる語へ飛ぶ
function firstSlugOfKana(group: (typeof YOUGO_KANA_GROUPS)[number]): string | null {
  return YOUGO.find((item) => kanaGroup(item.slug, item.yomi) === group)?.slug ?? null;
}

function definedTermSetJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "DefinedTermSet",
    "@id": `${SITE_URL}/yougo`,
    name: META_TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/yougo`,
    hasDefinedTerm: YOUGO.map((item) => ({
      "@type": "DefinedTerm",
      "@id": `${SITE_URL}/yougo#${item.slug}`,
      url: `${SITE_URL}/yougo#${item.slug}`,
      name: item.term,
      ...(item.yomi ? { alternateName: item.yomi } : {}),
      description: `${item.paraphrase}${item.body.replace(/\n/g, "")}`,
      inDefinedTermSet: `${SITE_URL}/yougo`,
    })),
  };
}

/* 用語ひとつ。押すと開く行。説明は、はじめから HTML に入っている。/yougo#<slug> で来たときは、YougoAnchorLanding が開く */
function TermCard({ item }: { item: YougoEntry }) {
  const related = item.related.filter(({ href }) => isPublishedRelatedPath(href));
  return (
    <section className="yougo-term" id={item.slug} data-yougo-slug={item.slug} aria-labelledby={`${item.slug}-title`}>
      <details className="kz-fold">
        <summary>
          <span>
            <h2 id={`${item.slug}-title`}>
              {item.term}
              {item.yomi && <span className="yougo-yomi">({item.yomi})</span>}
            </h2>
            <small className="yougo-paraphrase">{item.paraphrase}</small>
          </span>
          <Chevron />
        </summary>
        <div className="kz-fold-body">
          {item.body.split("\n").map((paragraph, index) => <p className="yougo-body" key={index}>{paragraph}</p>)}
          {item.note && <p className="yougo-note">{item.note}</p>}
          {related.length > 0 && (
            <p className="yougo-related">
              関連: {related.map((link, index) => (
                <span key={link.href}>
                  {index > 0 && " / "}
                  <Link href={link.href}>{link.label}</Link>
                </span>
              ))}
            </p>
          )}
          <YougoCopyLink slug={item.slug} term={item.term} />
        </div>
      </details>
    </section>
  );
}

export default function YougoPage() {
  return (
    <ListPage className="yougo-page" hashOpen={false}>
      <YougoAnchorLanding />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(definedTermSetJsonLd()).replace(/</g, "\\u003c") }} />
      <section>
        <ListTop crumbs={[{ label: "用語辞典" }]} path="/yougo" updated="2026-12-19" h1="用語辞典" lead="障害年金でよく出てくる言葉を、むずかしくない言い方から説明します(40語)。" />
      </section>

      <div className="kz-box yougo-content">
        <nav className="yougo-index" aria-label="用語の目次" data-yougo-skip>
          <div role="group" aria-labelledby="yougo-category-heading">
            <p className="yougo-index-label" id="yougo-category-heading">カテゴリから探す</p>
            <ul className="yougo-tabs">
              {YOUGO_CATEGORIES.map((category) => (
                <li key={category}>
                  <a href={`#${CATEGORY_IDS[category]}`} data-yougo-tab={CATEGORY_IDS[category]}>
                    {category}<span className="yougo-tab-count">{YOUGO.filter((item) => item.category === category).length}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div role="group" aria-labelledby="yougo-kana-heading">
            <p className="yougo-index-label" id="yougo-kana-heading">五十音から探す</p>
            <ul className="yougo-kana">
              {YOUGO_KANA_GROUPS.map((group) => {
                const slug = firstSlugOfKana(group);
                return (
                  <li key={group}>
                    {slug
                      ? <a href={`#${slug}`} data-yougo-kana={group}>{group}</a>
                      : <span aria-disabled="true" data-yougo-kana={group}>{group}</span>}
                  </li>
                );
              })}
            </ul>
          </div>
        </nav>

        {YOUGO_CATEGORIES.map((category) => (
          <div className="yougo-group" id={CATEGORY_IDS[category]} key={category} data-yougo-category={category}>
            <p className="yougo-group-label"><span>{category}</span><small>{YOUGO.filter((item) => item.category === category).length}語</small></p>
            {YOUGO.filter((item) => item.category === category).map((item) => <TermCard item={item} key={item.slug} />)}
          </div>
        ))}

        <aside className="yougo-sources" data-yougo-skip>
          <p>出典: 厚生労働省・日本年金機構の公表資料</p>
        </aside>

        <div className="yougo-search-cta" data-yougo-skip>
          <p>ここに無い言葉は、サイト内検索でも探せます。</p>
          <Link className="ls-more" href="/columns#site-search-input">サイト内検索へ →</Link>
        </div>
      </div>
      <ListEnd />
    </ListPage>
  );
}
