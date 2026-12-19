import type { Metadata } from "next";
import Link from "next/link";
import { Chevron } from "@/components/kz/Parts";
import { ListEnd, ListPage, ListTop } from "@/components/list/ListParts";
import { PageDate } from "@/components/platform/Platform";
import { GOKAI, GOKAI_CATEGORIES, GOKAI_UPDATED, type GokaiCategory } from "@/data/gokai";
import { pageMetadata } from "@/lib/seo";

const TITLE = "障害年金のよくある誤解";
const DESCRIPTION = `「手帳がないともらえない」「働いていたら無理」「貯金があると通らない」など、障害年金でよく信じられている${GOKAI.length}の誤解を、本当はどうなのか、公的資料の出典つきで1枚ずつ確かめられます。あきらめる前に、自分の思い込みがないか見てください。`;
export const metadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/gokai" });

type Props = { searchParams: Promise<{ category?: string }> };

export default async function GokaiPage({ searchParams }: Props) {
  const query = await searchParams;
  const category = GOKAI_CATEGORIES.includes(query.category as GokaiCategory) ? query.category as GokaiCategory : undefined;
  const items = GOKAI.filter((card) => !category || card.category === category);

  return (
    <ListPage className="gokai-page">
      <section>
        <ListTop crumbs={[{ label: TITLE }]} path="/gokai" h1={TITLE} lead={`よく信じられている誤解を${GOKAI.length}枚に分けました。1枚ずつ「本当は」まで読めます。`}>
          <PageDate updated={GOKAI_UPDATED} />
          <nav className="ls-chips" aria-label="誤解の絞り込み" data-yougo-skip>
            <Link className={!category ? "is-active" : ""} href="/gokai">すべて</Link>
            {GOKAI_CATEGORIES.map((name) => (
              <Link className={category === name ? "is-active" : ""} href={`/gokai?category=${encodeURIComponent(name)}`} key={name}>{name}</Link>
            ))}
          </nav>
          <div className="ls-group-head"><h2 className="kz-h2-plain">{category ?? `全${GOKAI.length}枚`}</h2><small>{items.length}枚</small></div>
          <ul className="ls-rows">
            {items.map((card) => (
              <li key={card.slug}>
                <Link className="kz-row ls-row" href={`/gokai/${card.slug}`} data-gokai-slug={card.slug}>
                  <div className="kz-row-text">
                    <span className="kz-tag">{card.category}</span>
                    <h3>{card.misconception}</h3>
                    <p><b className="ls-truth">本当は</b>{card.truth}</p>
                  </div>
                  <Chevron />
                </Link>
              </li>
            ))}
          </ul>
          {items.length === 0 && <p className="ls-empty">このカテゴリの誤解はまだありません。</p>}
        </ListTop>
      </section>
      <ListEnd />
    </ListPage>
  );
}
