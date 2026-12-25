import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { cameFromCard } from "@/lib/nayami-from";
import { canShowMore, COUNT_KEY, dismissedRecently, today } from "@/lib/shita-card";

/* 下から出るカードの土台。悩みのカード(NayamiCard)と、社労士に頼むカード(tanomu/TanomuCard)で使う。
   - 出す時期: 「よくある質問」の見出しが画面に入ったとき。その見出しが無ければ、本文の8割まで進んだとき。
   - うしろは暗くしない。ページはそのまま動かせる。キーボードの位置も閉じこめない(出たときに位置を移さない)。
   - 出たあとは、上へ戻っても出したまま。
   - ×(と、カードの中での Esc)で閉じると、7日間どのページでも出さない。この端末に残すのは、閉じた日付だけ(カードごとに別の名前)。
   - 1回の訪問(タブを開いているあいだ)で出すのは3回まで。残すのは、出した回数だけ。
   - 節を指定して来た人(アドレスに # が付いている)と、カードから来た人(?from=…)には、そのページでは出さない。
   - 画面の下にほかのもの(下に固定の広告、同意の帯)が出ていれば、消えてから出す。重ねない。
   出すまでは hidden で隠す。 */

/* 画面の下に出る、ほかのもの。AdSense の下に固定の広告(自動広告のアンカー)と、Google の同意の帯 */
const OTHER_BOTTOM = 'ins.adsbygoogle[data-anchor-status="displayed"], .fc-consent-root';

const saved = (key: string) => { try { return window.localStorage.getItem(key); } catch { return null; } };
/* この訪問で出した回数(sessionStorage。タブを閉じると消える)。残せない端末では、数えずに出す */
function shownCount(): number {
  try { return Number(window.sessionStorage.getItem(COUNT_KEY)) || 0; } catch { return 0; }
}
function addShownCount() {
  try { window.sessionStorage.setItem(COUNT_KEY, String(shownCount() + 1)); } catch { /* 数えられなくても、出す */ }
}

/* 「よくある質問」の見出し。id が faq でないコラム(ColumnArticle の型)は、見出しの文で見つける */
const findFaq = () => document.getElementById("faq") ?? [...document.querySelectorAll("article h2")].find((h) => h.textContent?.trim().startsWith("よくある質問"));

export function useShitaCard(card: RefObject<HTMLElement | null>, { dismissKey, onShow }: { dismissKey: string; onShow: () => void }) {
  /* wait: まだ出していない / shown: 出ている / gone: 消した(このページでは、もう出さない) */
  const [state, setState] = useState<"wait" | "shown" | "gone">("wait");
  const showing = useRef(onShow);
  useEffect(() => { showing.current = onShow; });

  /* 出す時期を待つ */
  useEffect(() => {
    if (state !== "wait") return;
    if (window.location.hash || cameFromCard(window.location.search) || dismissedRecently(saved(dismissKey)) || !canShowMore(shownCount())) { setState("gone"); return; }
    let timer = 0;
    const show = () => {
      /* ほかのものが下に出ているあいだは待つ */
      if (document.querySelector(OTHER_BOTTOM)) { timer = window.setTimeout(show, 1000); return; }
      setState("shown");
      addShownCount();
      showing.current();
    };
    const faq = findFaq();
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
  }, [state, dismissKey, card]);

  /* 出ているあいだ、ページの下に、カードと同じ高さの余白を足す(最後の行やフッターが隠れないように)。高さが変われば、余白も変わる */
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
  }, [state, card]);

  /* 消す(このページでは、もう出さない) */
  const hide = useCallback(() => setState("gone"), []);
  /* ×・Esc で閉じる。閉じた日付を残す */
  const dismiss = useCallback(() => {
    try { window.localStorage.setItem(dismissKey, today()); } catch { /* 残せなくても、このページでは消す */ }
    setState("gone");
  }, [dismissKey]);

  return { shown: state === "shown", hide, dismiss };
}
