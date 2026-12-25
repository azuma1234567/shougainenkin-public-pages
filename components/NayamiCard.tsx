"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { withFrom } from "@/lib/nayami-from";
import { trackNayamiCardDismiss, trackNayamiCardShow, trackNayamiClick, trackNayamiHokaClick } from "@/lib/nayami-track";

/* 「悩みの入口」のカード。本文を読み終えたころに、画面の下から1回だけ出る。
   - 出す時期: 「よくある質問」の見出し(#faq)が画面に入ったとき。その見出しが無ければ、本文の8割まで進んだとき。
   - うしろは暗くしない。ページはそのまま動かせる。キーボードの位置も閉じこめない(出たときに位置を移さない)。
   - 出たあとは、上へ戻っても出したまま。悩みを押すと消えて、別のページへ移る。
   - ×(と、カードの中での Esc)で閉じると、7日間どのページでも出さない。この端末に残すのは、閉じた日付だけ。
   - 節を指定して来た人(アドレスに # が付いている)と、このカードから来た人(?from=nayami)には、そのページでは出さない。
   - 画面の下にほかのもの(下に固定の広告など)が出ていれば、消えてから出す。重ねない。
   中身ははじめから HTML に入っていて、出すまでは hidden で隠す。 */
const DISMISS_KEY = "nayami-card-dismissed";
const DISMISS_DAYS = 7;
/* 画面の下に出る、ほかのもの。いまは AdSense の下に固定の広告(自動広告のアンカー)だけ */
const OTHER_BOTTOM = 'ins.adsbygoogle[data-anchor-status="displayed"]';

const cameFromNayami = () => new URLSearchParams(window.location.search).get("from") === "nayami";

const today = () => new Date().toISOString().slice(0, 10);
function dismissedRecently(): boolean {
  try {
    const saved = window.localStorage.getItem(DISMISS_KEY);
    if (!saved || !/^\d{4}-\d{2}-\d{2}$/.test(saved)) return false;
    return (Date.parse(today()) - Date.parse(saved)) / 86400000 < DISMISS_DAYS;
  } catch { return false; }
}

type Item = { id: string; text: string; href: string };

export default function NayamiCard({ slug, items, hoka }: { slug: string; items: Item[]; hoka: { short: string; href: string } }) {
  /* wait: まだ出していない / shown: 出ている / gone: 消した(このページでは、もう出さない) */
  const [state, setState] = useState<"wait" | "shown" | "gone">("wait");
  const card = useRef<HTMLElement>(null);

  /* 出す時期を待つ */
  useEffect(() => {
    if (state !== "wait") return;
    if (window.location.hash || cameFromNayami() || dismissedRecently()) { setState("gone"); return; }
    let timer = 0;
    const show = () => {
      /* ほかのものが下に出ているあいだは待つ */
      if (document.querySelector(OTHER_BOTTOM)) { timer = window.setTimeout(show, 1000); return; }
      setState("shown");
      trackNayamiCardShow(slug);
    };
    const faq = document.getElementById("faq");
    if (faq) {
      const io = new IntersectionObserver((entries) => { if (entries.some((entry) => entry.isIntersecting)) { io.disconnect(); show(); } });
      io.observe(faq);
      return () => { io.disconnect(); window.clearTimeout(timer); };
    }
    const body = card.current?.parentElement;
    const onScroll = () => {
      if (!body) return;
      const rect = body.getBoundingClientRect();
      if (window.innerHeight - rect.top >= rect.height * 0.8) { window.removeEventListener("scroll", onScroll); show(); }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => { window.removeEventListener("scroll", onScroll); window.clearTimeout(timer); };
  }, [state, slug]);

  /* 出ているあいだ、ページの下に、カードと同じ高さの余白を足す(最後の行やフッターが隠れないように) */
  useEffect(() => {
    if (state !== "shown" || !card.current) return;
    const el = card.current;
    const before = document.body.style.paddingBottom;
    /* カードの高さと、カードの下のすき間(広い画面)。出てくる動きの途中でも同じ値になるよう、位置ではなく大きさで測る */
    const pad = () => { document.body.style.paddingBottom = `${el.offsetHeight + (parseFloat(getComputedStyle(el).bottom) || 0)}px`; };
    pad();
    const ro = new ResizeObserver(pad);
    ro.observe(el);
    return () => { ro.disconnect(); document.body.style.paddingBottom = before; };
  }, [state]);

  function dismiss() {
    try { window.localStorage.setItem(DISMISS_KEY, today()); } catch { /* 残せなくても、このページでは消す */ }
    trackNayamiCardDismiss(slug);
    setState("gone");
  }

  /* 悩み・「どれでもない方」を押したとき。数えて、カードを消す。行き先は別のページ(dest は、目印を付ける前の住所) */
  const go = (dest: string, nayamiId?: string) => () => {
    if (nayamiId) trackNayamiClick(slug, nayamiId, dest); else trackNayamiHokaClick(slug, dest);
    setState("gone");
  };

  return (
    <aside ref={card} className="nayami-card" aria-labelledby="nayami-title" hidden={state !== "shown"} data-yougo-skip=""
      /* Esc で閉じるのは、キーボードの位置がカードの中にあるときだけ(ページのほかの場所の Esc では、何も起きない) */
      onKeyDown={(event) => { if (event.key === "Escape") dismiss(); }}>
      <div className="nayami-head">
        <p className="ts-sf nayami-title" id="nayami-title" role="heading" aria-level={2}>いま、こんなことで悩んでいませんか？</p>
        <button type="button" className="nayami-close" aria-label="とじる" onClick={dismiss}>
          {/* 印は、スマホは線、パソコンは文字(components/nayami-iriguchi.css) */}
          <span className="nayami-x-pc" aria-hidden="true">×</span>
          <svg className="nayami-x-sp" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14" /></svg>
        </button>
      </div>
      <ul className="nayami-list">
        {items.map((item) => (
          <li key={item.id}>
            <Link className="nayami-row" href={withFrom(item.href)} onClick={go(item.href, item.id)}>
              <span>{item.text}</span>
              <span aria-hidden="true">›</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="nayami-hoka"><Link href={withFrom(hoka.href)} onClick={go(hoka.href)}>どれでもない方は、{hoka.short}へ</Link></p>
    </aside>
  );
}
