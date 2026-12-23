"use client";
/* 入力画面のライブプレビュー(2026-12-23)。「はじめる」「続きから」のあとで読み込む(MoushitateshoTool.tsx の dynamic)。
   - 紙は印刷と同じ DOM(MoushitateshoSheet.tsx の Sheet)。ここでは描き方も座標も変えない。
   - 縮小は、外側の入れ物(.mt-lp-layer)の transform: scale だけ。
   - 目で見る補助なので、呼ぶ側で aria-hidden にする。ここにはキーボードで止まる所を作らない(閉じるボタンを除く)。
   - 入力はどこにも送らない。 */
import { memo, useDeferredValue, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import Sheet from "@/components/tools/MoushitateshoSheet";
import type { MoushitateshoState } from "@/data/moushitatesho/types";
import { planSheets } from "@/lib/moushitatesho-sheets";
import { PX_PER_MM, paperOf, readingWidth, sameSheet, sheetLabel, type Box, type LiveSheet, type LiveTarget } from "@/lib/moushitatesho-live";

/* 紙1枚。入力のたびに描き直さないよう、中身(state)か紙が変わったときだけ描く */
const Paper = memo(function Paper({ sheet, state }: { sheet: LiveSheet; state: MoushitateshoState }) {
  const plan = planSheets(state.waku);
  return <Sheet kind={sheet.kind} state={state} cont={plan.conts.find((c) => c.index === sheet.cont)} no={sheet.cont + 1} total={plan.total} />;
}, (a, b) => a.state === b.state && sameSheet(a.sheet, b.sheet));

/* いま書いている欄を示す緑の枠。紙の上に重ねるだけで、紙の DOM には入れない(印刷には出ない) */
function Frame({ box, sheet }: { box: Box; sheet: LiveSheet }) {
  const p = paperOf(sheet.kind), pad = 1.2;
  const x = Math.max(0, box.x - pad), y = Math.max(0, box.y - pad);
  const w = Math.min(p.width, box.x + box.w + pad) - x, h = Math.min(p.height, box.y + box.h + pad) - y;
  return <div className="mt-lp-frame" style={{ left: `${x}mm`, top: `${y}mm`, width: `${w}mm`, height: `${h}mm` }} />;
}

/* 紙の region(mm)の所を、入れ物の幅いっぱいに出す。入れ物の大きさは CSS で決める */
export function LiveView({ state, sheet, region, frame }: { state: MoushitateshoState; sheet: LiveSheet; region: Box; frame?: Box | null }) {
  const ref = useRef<HTMLDivElement>(null), [scale, setScale] = useState(0);
  /* 長い文を打っている間は、入力欄を先に動かし、紙はあとから追いつく */
  const shown = useDeferredValue(state);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / (region.w * PX_PER_MM));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [region.w]);
  return (
    <div ref={ref} className="mt-lp-view" style={{ "--lp-s": scale || 1 } as CSSProperties}>
      {scale > 0 && (
        <div key={`${sheet.kind}${sheet.cont}`} className="mt-lp-layer"
          style={{ left: `${-region.x * PX_PER_MM * scale}px`, top: `${-region.y * PX_PER_MM * scale}px`, transform: `scale(${scale})` }}>
          <Paper sheet={sheet} state={shown} />
          {frame && <Frame box={frame} sheet={sheet} />}
        </div>
      )}
    </div>
  );
}

/* 用紙を重ねて大きく開く。いま書いている欄が見える所まで動かした状態で開く。
   閉じたあとの入力欄へのフォーカスは、呼ぶ側(onClose)が戻す。 */
const EDGE = 12;
export function LiveZoom({ state, target, framed, onClose }: { state: MoushitateshoState; target: LiveTarget; framed: boolean; onClose: () => void }) {
  const scroller = useRef<HTMLDivElement>(null), closeRef = useRef<HTMLButtonElement>(null), placed = useRef(false);
  const [scale, setScale] = useState(0);
  const { sheet, box } = target, paper = paperOf(sheet.kind);

  /* パソコンは紙の幅が入る大きさ、スマホは本文の列が画面の幅におよそ収まる大きさ(字が読める)。等倍より大きくはしない */
  useLayoutEffect(() => {
    const fit = () => {
      const w = window.innerWidth;
      setScale(Math.min(1, w >= 1100 ? (w - 48) / (paper.width * PX_PER_MM) : (w - EDGE * 2) / (readingWidth(sheet.kind) * PX_PER_MM)));
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [paper.width, sheet.kind]);

  /* 開いたとき1回だけ、書いている欄の所へ */
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el || !scale || placed.current) return;
    placed.current = true;
    const s = PX_PER_MM * scale, bw = box.w * s, left = EDGE + box.x * s;
    el.scrollLeft = bw <= el.clientWidth - EDGE * 2 ? left - (el.clientWidth - bw) / 2 : left - EDGE;
    el.scrollTop = EDGE + box.y * s - Math.min(96, el.clientHeight * 0.2);
  }, [scale, box]);

  /* 開いている間は、後ろの画面を動かさない。閉じたら元の位置へ */
  useEffect(() => {
    const y = window.scrollY, root = document.documentElement;
    root.classList.add("mt-lp-lock");
    closeRef.current?.focus({ preventScroll: true });
    return () => { root.classList.remove("mt-lp-lock"); window.scrollTo({ top: y, behavior: "instant" }); };
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); }
      else if (e.key === "Tab") { e.preventDefault(); closeRef.current?.focus(); }   // 押せるのは「閉じる」だけ
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="mt-lp-zoom no-print" role="dialog" aria-modal="true" aria-label={`用紙ぜんたい(${sheetLabel(sheet)})`}>
      <div className="mt-lp-zoom-bar">
        <span>{sheetLabel(sheet)}</span>
        <button type="button" ref={closeRef} className="kz-button kz-button-outline" onClick={onClose}>閉じる</button>
      </div>
      <div ref={scroller} className="mt-lp-zoom-scroll" aria-hidden="true">
        {scale > 0 && (
          <div className="mt-lp-zoom-paper" style={{ width: paper.width * PX_PER_MM * scale, height: paper.height * PX_PER_MM * scale, "--lp-s": scale } as CSSProperties}>
            <div className="mt-lp-layer" style={{ left: 0, top: 0, transform: `scale(${scale})` }}>
              <Paper sheet={sheet} state={state} />
              {framed && <Frame box={box} sheet={sheet} />}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
