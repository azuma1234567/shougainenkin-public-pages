import type { Metadata } from "next";
import Link from "next/link";
import { Chevron, Fold, RowLink } from "@/components/kz/Parts";
import { ListPage, ListTop } from "@/components/list/ListParts";
import { PageDate } from "@/components/platform/Platform";
import SiteSearch from "@/components/platform/SiteSearch";
import { CATEGORY_ANCHORS, CATEGORY_ORDER, COLUMNS, columnsInCategory, WORRY_SHORTCUTS, type Column, type ColumnCategory } from "@/lib/columns";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { SITE_SEARCH_ITEMS } from "@/lib/site-search-items";
import { NENKIN_ROOT } from "@/lib/entrance";

/* コラム一覧(2026-12-19。design/site-2026-12/Columns.html)。
   上から: 検索 → いま困っていることから(8つ) → 段階から → まず読まれている3本 → 段階ごとの記事の一覧(折りたたみ) → 記事で探しにくいときは。
   記事は全部 HTML に入っている。「段階から」の札を押すと、その段階の折りたたみが開く(components/kz/HashOpen.tsx)。 */

const DESCRIPTION =
  `障害年金の申請と更新の疑問に、${COLUMNS.length}本のコラムで答えます。初診日の探し方、納付要件、診断書の頼み方、申立書の書き方、結果待ち、不支給のあと、受給が始まってからまで。日本年金機構と厚生労働省の資料の出典つきで、段階ごとに探せます。`;
export const metadata: Metadata = pageMetadata({ title: "障害年金の申請準備コラム", description: DESCRIPTION, path: "/columns" });
const breadcrumb = breadcrumbJsonLd([NENKIN_ROOT, { name: "コラム", path: "/columns" }]);

// Search Console(2026-09-02 時点・過去3か月)のクリック上位3本。実測で選ぶ。増やさない。
const MOST_READ = ["moushitatesho-a4-insatsu", "moushitatesho-kikan-kugiri", "teishutsusaki-yuusou"] as const;

// 悩みの入口は、記事ではなく悩みハブへ送る(記事はハブの中から辿れる)。
const WORRIES = [
  ["初診日がわからない", "/nayami/shoshinbi-karute"],
  ["診断書で困った", "/nayami/shindansho-komatta"],
  ["不支給と言われた", "/nayami/fushikyu"],
  ["更新が不安", "/nayami/koushin"],
  ["さかのぼって請求したい", "/nayami/sokyuu"],
  ["働きながら申請したい", "/joukyou/hatarakinagara"],
  ["いくらもらえる?", "/okane/ikura"],
] as const;

const HUB_PAGES = [
  ["病気から探す", "/byoki"],
  ["困りごと別", "/nayami"],
  ["状況から探す", "/joukyou"],
  ["よくある誤解", "/gokai"],
  ["結論が変わった実例", "/jitsurei"],
] as const;

const CATEGORY_COPY: Record<ColumnCategory, string> = {
  "申請の前に": "対象になるか・金額・手帳との関係",
  初診日: "証明のしかた・カルテがないとき",
  納付要件: "保険料の条件と特例",
  "相談・進め方": "年金事務所との付き合い方",
  "必要書類・提出": "そろえる物と提出前の確認",
  "診断書 — 主治医に伝える": "生活の実態が伝わる準備",
  申立書: "書き方と期間の区切り方",
  "結果を待つ・不支給のとき": "待ち方と、次の選択肢",
  "受給が始まってから": "更新・手続き・暮らし",
};

// 一覧用の短いタイトル。metaTitle があればそれ、無ければ副題(「 — 」「｜」以降)を落とす。
function shortTitle(column: Column): string {
  if (column.metaTitle) return column.metaTitle.replace(/【[^】]*】$/, "");
  return column.title.split(/\s*[—｜]\s*/)[0];
}
function subTitle(column: Column): string | null {
  const parts = column.title.split(/\s*—\s*/);
  return parts.length > 1 ? parts.slice(1).join(" — ") : null;
}
function fmtDate(value: string): string {
  const [y, m, d] = value.split("-");
  return `${y}年${Number(m)}月${Number(d)}日`;
}

function ArticleRow({ column, withCategory = false }: { column: Column; withCategory?: boolean }) {
  const sub = subTitle(column);
  return (
    <li>
      <Link className="kz-row ls-row" data-column-slug={column.slug} href={`/columns/${column.slug}`}>
        <div className="kz-row-text">
          {withCategory ? <span className="kz-tag">{column.category}</span> : null}
          <h3>{shortTitle(column)}</h3>
          {sub ? <p>{sub}</p> : null}
          <p className="ls-desc">{column.description}</p>
          <small><time dateTime={column.dateModified}>更新 {fmtDate(column.dateModified)}</time></small>
        </div>
        <Chevron />
      </Link>
    </li>
  );
}

export default function ColumnsPage() {
  const mostRead = MOST_READ.map((slug) => COLUMNS.find((column) => column.slug === slug)).filter((c): c is Column => Boolean(c));
  return (
    <ListPage className="columns-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb).replace(/</g, "\\u003c") }} />

      <section>
        <ListTop crumbs={[{ label: "コラム" }]} path="/columns" jsonLd={false} h1="コラム" lead="申請の段階ごとに疑問に詳しくお答えします。">
          <PageDate updated={COLUMNS.map((column) => column.dateModified).sort().at(-1) ?? "2026-09-02"} />
          <div className="ls-search"><SiteSearch items={SITE_SEARCH_ITEMS} /></div>
          <h2 className="kz-h2-plain kz-choose" id="columns-worries-heading">いま困っていることから</h2>
          <ul className="ls-rows">
            {WORRY_SHORTCUTS.map(({ label, slug }, i) => <li key={slug}><RowLink href={`/columns/${slug}`} title={label} i={i} /></li>)}
          </ul>
        </ListTop>
      </section>

      <section className="kz-band">
        <div className="kz-box">
          <h2 className="kz-h2" id="columns-stage-heading">段階から</h2>
          <nav className="ls-chips" aria-labelledby="columns-stage-heading">
            {CATEGORY_ORDER.map((category) => (
              <a href={`#${CATEGORY_ANCHORS[category]}`} key={category}>{category}<b>{columnsInCategory(category).length}</b></a>
            ))}
          </nav>
        </div>
      </section>

      <section>
        <div className="kz-box">
          <h2 className="kz-h2" id="columns-mostread-heading">まず読まれている3本</h2>
          <p className="ls-note">実際に検索から読まれている順です。書類の実務で詰まった人が来ています。</p>
          <ul className="ls-rows">{mostRead.map((column) => <ArticleRow column={column} withCategory key={column.slug} />)}</ul>

          <div className="ls-folds columns-folds">
            {CATEGORY_ORDER.map((category) => {
              const items = columnsInCategory(category);
              return (
                <Fold key={category} note={CATEGORY_COPY[category]} title={<h2 id={CATEGORY_ANCHORS[category]}>{category} <span className="ls-count">{items.length}本</span></h2>}>
                  <ul className="ls-rows">{items.map((column) => <ArticleRow column={column} key={column.slug} />)}</ul>
                </Fold>
              );
            })}
          </div>
        </div>
      </section>

      <section className="kz-band">
        <div className="kz-box ls-end">
          <h2 className="kz-h2-plain" id="columns-tail-heading">記事で探しにくいときは</h2>
          <p className="ls-note">病気・悩み・状況ごとに、関係する記事と実例をまとめたページがあります。</p>
          <nav className="ls-grid" aria-label="まとめページ">
            {HUB_PAGES.map(([label, href]) => <Link className="kz-tool" href={href} key={href}>{label}</Link>)}
          </nav>
          <div className="ls-folds">
            <Fold title={<h2>記事ではなく、いま困っていることから</h2>} note="悩みごとの入口は、関係する記事をまとめて置いています。">
              <nav className="ls-chips ls-chips-first" aria-label="よくある悩み">{WORRIES.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}</nav>
            </Fold>
          </div>
        </div>
      </section>
    </ListPage>
  );
}
