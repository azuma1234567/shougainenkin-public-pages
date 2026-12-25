"use client";
import Link from "next/link";
import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { BAMEN, BUN, type Bamen, type Shurui } from "@/data/tanomu";
import { OKIBA, type TanomuSaki } from "@/data/tanomu-saki";
import { useShitaCard } from "@/components/useShitaCard";
import { withFrom } from "@/lib/nayami-from";
import { gyouFor, junOf, muryouHref, oldestMonth, sakiFor, sakiHref, shuffled } from "@/lib/tanomu";
import { isKakunin, trackTanomu, type Dan } from "@/lib/tanomu-track";
import "@/components/nayami-iriguchi.css";
import "./tanomu-card.css";

const Kakunin = lazy(() => import("./TanomuKakunin"));

/* 「部分的に社労士に頼む」のカード。出す時期・×・余白などの土台は components/useShitaCard.ts(悩みのカードと同じ)。
   1段目: 頼み方をえらぶ行。2段目: その頼み方の先の一覧(先が無ければ「システム開発中」)。別のページへは移らず、中身だけが切りかわる。
   - この部品は、ページの表示が終わってから読む(components/ShitaCardAto.tsx)。はじめの HTML には何も入らないので、サイトの中のリンクの数もかたよらない。
   - 先の順番は、2段目を開くたびに入れかえる。端末の側で決めるので、ずれや、ちらつきは起きない。
   - 2段目へ切りかえたら、キーボードの位置を見出しへ。「もどる」では、押した行へ。
   - 先を押しても、カードは消さない(もどって来て、ほかの先も見られるように)。 */
type Dan2 = { shurui: Shurui; midashi: string; list: TanomuSaki[] };

export default function TanomuCard({ slug, bamen }: { slug: string; bamen: Bamen }) {
  const card = useRef<HTMLElement>(null), midashi = useRef<HTMLParagraphElement>(null);
  const common = { page_slug: slug, bamen };
  const { shown, hide, dismiss: close } = useShitaCard(card, { dismissKey: "tanomu-card-dismissed", onShow: () => trackTanomu("tanomu_card_show", common, {}) });
  const [dan2, setDan2] = useState<Dan2 | null>(null);
  const dan: Dan = dan2 ? 2 : 1;

  const [kakunin, setKakunin] = useState(false);
  useEffect(() => { setKakunin(isKakunin()); }, []);

  /* 切りかえ: 中身をふわっと出し、キーボードの位置を移す。高くなるときは、前の高さの所から上へすべらせる。
     高さそのものは動かさない(動かすと、毎回レイアウトを計算し直して重くなり、CLS にも数えられる)。from は、切りかえる前の高さと、押した行 */
  const from = useRef<{ height: number; row: Shurui } | null>(null);
  useLayoutEffect(() => {
    const el = card.current, before = from.current;
    if (!el || !before) return;
    from.current = null;
    (dan2 ? midashi.current : el.querySelector<HTMLElement>(`[data-shurui="${before.row}"]`))?.focus({ preventScroll: true });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !el.animate) return;
    const timing = { duration: 250, easing: "ease-out" };
    const taller = el.offsetHeight - before.height;
    if (taller > 0) el.animate([{ transform: `translateY(${taller}px)` }, { transform: "none" }], timing);
    el.querySelectorAll("[data-kawaru]").forEach((part) => part.animate([{ opacity: 0 }, { opacity: 1 }], timing));
  }, [dan2]);

  const choose = (shurui: Shurui, text: string) => {
    const list = shuffled(sakiFor(bamen, shurui));
    trackTanomu("tanomu_shurui_click", common, { shurui, saki_ari: list.length ? "true" : "false" });
    from.current = { height: card.current?.offsetHeight ?? 0, row: shurui };
    setDan2({ shurui, midashi: text.replace(/。$/, ""), list });
  };
  const back = () => {
    if (!dan2) return;
    trackTanomu("tanomu_back", common, { shurui: dan2.shurui });
    from.current = { height: card.current?.offsetHeight ?? 0, row: dan2.shurui };
    setDan2(null);
  };
  const dismiss = () => { trackTanomu("tanomu_card_dismiss", common, { dan }); close(); };

  /* リンクを数える。click: 左ボタン・Enter・Cmd や Ctrl を押しながら / auxclick の1: 中ボタン。
     長押しや右クリックのメニューから開いたときは、ブラウザが知らせないので数えられない */
  const press = (send: () => void) => ({ onClick: send, onAuxClick: (event: MouseEvent) => { if (event.button === 1) send(); } });

  const dest = muryouHref(slug);
  const countFree = () => trackTanomu("tanomu_free_click", common, { dan, dest });
  const muryou = (
    <p className="nayami-hoka">
      {/* 同じタブで移るときだけ、カードを消す(新しいタブで開いたときは、残す) */}
      <Link href={withFrom(dest, "tanomu")} {...press(countFree)} onClick={(event) => { countFree(); if (!(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)) hide(); }}>{BUN.muryou}</Link>
    </p>
  );

  return (
    <aside ref={card} className="nayami-card tanomu-card" aria-label={BAMEN[bamen].midashi} hidden={!shown} data-dan={dan} data-yougo-skip=""
      /* 続けて2回押したときの2回目は、何もしない。切りかわったあとの、同じ場所にある行やリンクを押してしまうため */
      onClickCapture={(event) => { if (event.detail > 1) { event.preventDefault(); event.stopPropagation(); } }}
      /* Esc で閉じるのは、キーボードの位置がカードの中にあるときだけ */
      onKeyDown={(event) => { if (event.key === "Escape") dismiss(); }}>
      <div className="nayami-head">
        {dan2
          ? <button type="button" className="tanomu-modoru" onClick={back} data-kawaru="">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M10 3L5 8l5 5" /></svg>
              {BUN.modoru}
            </button>
          : <p className="nayami-title" role="heading" aria-level={2} data-kawaru="">{BAMEN[bamen].midashi}</p>}
        <button type="button" className="nayami-close" aria-label={BUN.tojiru} onClick={dismiss}>
          {/* 印は、スマホは線、パソコンは文字(components/nayami-iriguchi.css) */}
          <span className="nayami-x-pc" aria-hidden="true">×</span>
          <svg className="nayami-x-sp" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14" /></svg>
        </button>
      </div>

      {dan2 ? (
        <div className="tanomu-naka" data-kawaru="">
          <p ref={midashi} className="nayami-title" role="heading" aria-level={2} tabIndex={-1}>{dan2.midashi}</p>
          {dan2.list.length ? (
            <>
              <ul className="nayami-list">
                {dan2.list.map((saki) => (
                  <li key={saki.id}>
                    <a className="nayami-row tanomu-saki" href={sakiHref(saki)} target="_blank" rel="noopener"
                      {...press(() => trackTanomu("tanomu_out_click", common, { saki: saki.id, shurui: dan2.shurui, okiba: saki.okiba, kakaku: saki.kakaku, jun: junOf(dan2.list, saki.id) }))}>
                      <span className="tanomu-name">{saki.name}</span>
                      <span className="tanomu-setsumei">{saki.setsumei}</span>
                      <span className="tanomu-ryoukin"><b>{saki.ryoukin}</b><small>{OKIBA[saki.okiba]}</small></span>
                      <span className="p-visually-hidden">{BUN.atarashiiTab}</span>
                    </a>
                  </li>
                ))}
              </ul>
              <div className="tanomu-chuui">{BUN.chuui(oldestMonth()).map((line) => <p key={line}>{line}</p>)}</div>
            </>
          ) : <><p className="tanomu-kaihatsu">{BUN.kaihatsu}</p>{muryou}</>}
        </div>
      ) : (
        <>
          <ul className="nayami-list" data-kawaru="">
            {gyouFor(bamen).map(({ shurui, text }) => (
              <li key={shurui}><button type="button" className="nayami-row" data-shurui={shurui} onClick={() => choose(shurui, text)}>{text}</button></li>
            ))}
          </ul>
          {muryou}
        </>
      )}
      {kakunin ? <Suspense fallback={null}><Kakunin /></Suspense> : null}
    </aside>
  );
}
