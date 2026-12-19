"use client";
/* 一覧ページの行と、病名の絞り込み。
   絞り込みはこのブラウザの中だけで動く。何も送信しない。
   行も折りたたみの中も、サーバー側で全部描画されるので、JS が無くても21件すべて HTML にある。 */
import Link from "next/link";
import { useMemo, useState } from "react";
import { Chevron, Fold } from "@/components/kz/Parts";

export type HubCard = {
  path: string;
  label: string;
  hint?: string;
  columns: number;
  cases: number;
  /* 絞り込みに使う語(ラベル + 別名)。小文字に寄せてある */
  terms: string;
};

export type HubGroup = { label: string; note?: string; anchor: string; items: HubCard[] };

function Rows({ items }: { items: HubCard[] }) {
  return (
    <ul className="ls-rows">
      {items.map((card) => {
        const meta = [
          card.columns > 0 ? `記事 ${card.columns}本` : null,
          card.cases > 0 ? `実例 ${card.cases}件` : null,
        ].filter(Boolean).join(" ・ ");
        return (
          <li key={card.path}>
            <Link className="kz-row ls-row" href={card.path}>
              <div className="kz-row-text">
                <h3>{card.label}</h3>
                {card.hint ? <p>{card.hint}</p> : null}
                {meta ? <small>{meta}</small> : null}
              </div>
              <Chevron />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/* foldRest: はじめの分類だけを開いて出し、のこりの分類は折りたたむ(/byoki) */
export default function HubIndexList({ groups, filterable = false, foldRest = false }: { groups: HubGroup[]; filterable?: boolean; foldRest?: boolean }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();

  const shown = useMemo(
    () => groups
      .map((g) => ({ ...g, items: q ? g.items.filter((c) => c.terms.includes(q)) : g.items }))
      .filter((g) => g.items.length > 0),
    [groups, q],
  );
  const total = shown.reduce((n, g) => n + g.items.length, 0);
  const named = groups.length > 1 || groups[0]?.label;

  return (
    <>
      {filterable && (
        <div className="ls-filter" role="search">
          <label htmlFor="hub-index-q">病名で絞り込む</label>
          <input
            id="hub-index-q"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="例: ADHD、透析、ペースメーカー"
            autoComplete="off"
          />
        </div>
      )}

      {!q && groups.length > 1 && groups[0].label ? (
        <nav className="ls-chips" aria-label="分類へ移動">
          {groups.map((group) => <a href={`#${group.anchor}`} key={group.anchor}>{group.label} <b>{group.items.length}</b></a>)}
        </nav>
      ) : null}

      {total === 0 ? (
        <p className="ls-empty">
          「{query.trim()}」に当てはまる病気は見つかりませんでした。見つからないときは{" "}
          <Link href="/nayami">困りごと別</Link> か <Link href="/hajimete">はじめての方へ</Link> へ。
        </p>
      ) : (
        shown.map((group) => {
          const body = <>{group.note ? <p className="ls-note">{group.note}</p> : null}<Rows items={group.items} /></>;
          /* 絞り込みの答えは、折りたたまずに出す */
          if (foldRest && !q && group.anchor !== groups[0].anchor) {
            return <Fold className="ls-group-fold" id={group.anchor} key={group.anchor} title={<h2>{group.label}</h2>} note={`${group.items.length}ページ`}>{body}</Fold>;
          }
          return (
            <section className="ls-group" id={group.anchor} key={group.anchor}>
              {named && group.label ? <div className="ls-group-head"><h2 className="kz-h2-plain">{group.label}</h2><small>{group.items.length}ページ</small></div> : null}
              {body}
            </section>
          );
        })
      )}
    </>
  );
}
