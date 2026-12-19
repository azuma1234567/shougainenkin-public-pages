"use client";
/* 「この枠に収まりません」を入力画面でその場に出す(設計 §6-3)。
   印刷と同じフォント・同じ幅・同じ行送りで測る。縮小はしない。印刷も止めない。 */
import { useLayoutEffect, useRef, useState } from "react";
import { TEXT_DEFAULT_PT, TEXT_LETTER_SPACING, TEXT_LINE_HEIGHT, type TextSlot } from "@/data/moushitatesho/layout";
import { capacityOf, countChars } from "@/lib/moushitatesho-periods";

/* 印刷側(app/globals.css の .mt-slot-text)と同じ字面にする。どちらかを変えたら、もう片方も変える
   (scripts/verify-moushitatesho/verify.mjs が、実際の紙の指定とくらべる)。 */
const FONT = '"MS Mincho","MS 明朝","Yu Mincho","YuMincho","Hiragino Mincho ProN",serif';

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
      const pt = Math.min(slot.pt ?? TEXT_DEFAULT_PT, fontPt);
      el.style.width = `${slot.w}mm`;
      el.style.fontSize = `${pt}pt`;
      el.textContent = text;
      const lineH = (pt * TEXT_LINE_HEIGHT * 96) / 72;
      /* scrollHeight は、画面のどこにあるかで 1px ずれる(端数の丸め)。端数つきの高さでくらべる */
      const extra = el.getBoundingClientRect().height - (slot.h * 96) / 25.4;
      setOver(extra > 1 ? Math.ceil(extra / lineH) : 0);
    };
    (document.fonts?.ready ?? Promise.resolve()).then(measure);
    measure();
    return () => { live = false; };
  }, [slot, text, fontPt]);

  const count = countChars(text), cap = capacityOf(slot, fontPt);
  return (
    <>
      <div ref={ref} aria-hidden="true" className="mt-capacity-probe"
        style={{ fontFamily: FONT, lineHeight: TEXT_LINE_HEIGHT, letterSpacing: `${TEXT_LETTER_SPACING}em`, whiteSpace: "pre-wrap", wordBreak: "break-all", lineBreak: "strict" }} />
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
