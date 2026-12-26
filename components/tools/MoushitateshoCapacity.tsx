"use client";
/* 「この枠に収まりません」を入力画面でその場に出す(設計 §6-3)。
   印刷と同じフォント・同じ幅・同じ行送りで測る。縮小はしない。印刷も止めない。 */
import { useLayoutEffect, useRef, useState } from "react";
import { TEXT_DEFAULT_PT, TEXT_LETTER_SPACING, TEXT_LINE_HEIGHT, type TextSlot } from "@/data/moushitatesho/layout";
import { capacityOf, countChars } from "@/lib/moushitatesho-periods";

/* 印刷側(app/globals.css の .mt-slot-text)と同じ字面にする。どちらかを変えたら、もう片方も変える
   (scripts/verify-moushitatesho/verify.mjs が、実際の紙の指定とくらべる)。 */
const FONT = '"MS Mincho","MS 明朝","Yu Mincho","YuMincho","Hiragino Mincho ProN",serif';

/* text を、欄の幅で折ったときに、欄の高さをこえる分(行)。0 なら入る */
function overLines(el: HTMLElement, slot: TextSlot, text: string, fontPt: number): number {
  const pt = Math.min(slot.pt ?? TEXT_DEFAULT_PT, fontPt);
  el.style.width = `${slot.w}mm`;
  el.style.fontSize = `${pt}pt`;
  el.textContent = text;
  /* scrollHeight は、画面のどこにあるかで 1px ずれる(端数の丸め)。端数つきの高さでくらべる */
  const extra = el.getBoundingClientRect().height - (slot.h * 96) / 25.4;
  return extra > 1 ? Math.ceil(extra / ((pt * TEXT_LINE_HEIGHT * 96) / 72)) : 0;
}
const PROBE = { fontFamily: FONT, lineHeight: TEXT_LINE_HEIGHT, letterSpacing: `${TEXT_LETTER_SPACING}em`, whiteSpace: "pre-wrap", wordBreak: "break-all", lineBreak: "strict" } as const;

/* 「書くときの助け」で使う(2026-12-26)。いまの文のあとに、全角であと何字入るか(room)と、足したあとの文が入るか(fits)。
   はかり方は、下の「この枠に収まりません」と同じ。はかる前は null */
export function useRoom(slot: TextSlot, text: string, next: string, fontPt: number): { room: number | null; fits: boolean } {
  const [found, setFound] = useState<{ room: number | null; fits: boolean }>({ room: null, fits: true });
  useLayoutEffect(() => {
    const el = document.createElement("div");
    el.className = "mt-capacity-probe";
    el.setAttribute("aria-hidden", "true");
    Object.assign(el.style, PROBE, { lineHeight: String(TEXT_LINE_HEIGHT) });
    const measure = () => {
      document.body.append(el);
      const ok = (v: string) => overLines(el, slot, v, fontPt) === 0;
      let low = 0, high = 1000;
      if (ok(text)) while (low < high) { const mid = Math.ceil((low + high) / 2); if (ok(text + "あ".repeat(mid))) low = mid; else high = mid - 1; }
      const fits = ok(next);
      el.remove();
      setFound((old) => (old.room === low && old.fits === fits ? old : { room: low, fits }));
    };
    let live = true;
    measure();
    void document.fonts?.ready.then(() => { if (live) measure(); });
    return () => { live = false; el.remove(); };
  }, [slot, text, next, fontPt]);
  return found;
}

type Props = { slot: TextSlot; text: string; fontPt: number; hint?: string; meter?: boolean };

/* meter: 「様式の欄に入る目安」の字数と棒も出す(期間のようす) */
export default function Capacity({ slot, text, fontPt, hint, meter = false }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [over, setOver] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let live = true;
    const measure = () => {
      if (!live || !el) return;
      setOver(overLines(el, slot, text, fontPt));
    };
    (document.fonts?.ready ?? Promise.resolve()).then(measure);
    measure();
    return () => { live = false; };
  }, [slot, text, fontPt]);

  const count = countChars(text), cap = capacityOf(slot, fontPt);
  return (
    <>
      <div ref={ref} aria-hidden="true" className="mt-capacity-probe" style={PROBE} />
      {meter && (
        <div className={over > 0 ? "mt-meter is-over" : "mt-meter"}>
          <p><span>様式の欄に入る目安</span><span><b>{count}</b> / 約{cap}字</span></p>
          <div className="mt-meter-bar" aria-hidden="true"><i style={{ width: `${over > 0 ? 100 : Math.min(100, Math.round((count / cap) * 100))}%` }} /></div>
        </div>
      )}
      {over > 0 && (
        <p className="mt-warn" role="status">
          この枠に収まりません（あと{over}行ぶん）。{hint ?? "文字を小さめ（9pt）にすると収まることがあります。"}
        </p>
      )}
    </>
  );
}
