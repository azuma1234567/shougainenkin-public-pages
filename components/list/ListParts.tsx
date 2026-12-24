import { PageDate } from "@/components/platform/Platform";
import type { ReactNode } from "react";
import HashOpen from "@/components/kz/HashOpen";
import Motion from "@/components/kz/Motion";
import { EndBox } from "@/components/kz/Parts";
import PrintOpen from "@/components/kz/PrintOpen";
import { Breadcrumb } from "@/components/platform/Platform";
import { NENKIN_CRUMB } from "@/lib/entrance";
import "@/components/article/article.css";
import "./list.css";

/* 一覧のページの型(2026-12-19。design/site-2026-12/Hub.html)。/byoki などの一覧・/columns・/hajimete・/shinsei が使う。
   上から: パンくず → h1 → 説明の文 → 絞り込み → 行のリンクの一覧 → 緑の帯(見つからないときは・はじめての方へ)。 */

/* 画面に入ったときに動かす所(見出しと枠)。文の段落は動かさない */
const MOVING = [".kz-list h2:not(summary h2)", ".kz-list .ls-card", ".kz-list .hub-gokai-card", ".kz-list :is(.js-after .p-card, .suuji-chart-card, .gk-card)"].join(", ");

/* いちばん外側。中身は1列・最大幅 720 */
export function ListPage({ children, className = "", hashOpen = true }: { children: ReactNode; className?: string; hashOpen?: boolean }) {
  return (
    <div className={`kz kz-narrow kz-list ${className}`.trim()}>
      {children}
      {hashOpen ? <HashOpen /> : null}
      <Motion also={MOVING} />
      <PrintOpen />
    </div>
  );
}

/* いちばん上。h1 は、動かすときも、うすくしない */
/* updated を渡すと、リードのすぐ下に「最終更新日」を出す(/gokai の一覧と同じ形)。日付は、そのページの文を最後に変えた日 */
export function ListTop({ crumbs, path, jsonLd = true, h1, lead, updated, children }: { updated?: string; crumbs: { href?: string; label: string }[]; path: string; jsonLd?: boolean; h1: string; lead?: ReactNode; children?: ReactNode }) {
  return (
    <div className="kz-box kz-entry ls-top">
      <Breadcrumb items={[NENKIN_CRUMB, ...crumbs]} currentPath={path} jsonLd={jsonLd} separator=" ＞ " />
      <h1 className="kz-rise kz-now">{h1}</h1>
      {lead ? <p>{lead}</p> : null}
      {updated ? <PageDate updated={updated} /> : null}
      {children}
    </div>
  );
}

/* 2つの枠の言葉は、下書き(Hub.html)のまま */
export const CHECK_BOX = { title: "いまの状態を、数字で確かめる", text: "通院中の方も使えます。結果は、診察で今の状態を伝える材料になります。", href: "/check", go: "セルフチェックをする" };
const FIND = { text: "困りごとや、いまの状況からも探せます。", href: "/nayami", go: "困りごと別へ" };

export function ListEnd({ find = FIND, children }: { find?: { text: string; href: string; go: string }; children?: ReactNode }) {
  return (
    <section className="kz-band">
      <div className="kz-box ls-end">
        {children}
        <EndBox title="見つからないときは" text={find.text} href={find.href} go={find.go} />
        <EndBox title="はじめての方へ" text="障害年金をゼロから学ぶページです。" href="/hajimete" go="読む" i={1} />
      </div>
    </section>
  );
}
