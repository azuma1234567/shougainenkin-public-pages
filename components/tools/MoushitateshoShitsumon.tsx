"use client";
/* 3 / 5「質問に答えて書く」(2026-12-28)。問いと文の型は data/moushitatesho/shitsumon.ts(アプリと同じ問い)。
   流れ: 答える → 「AIを使わずに、文にする」 → できた文を確かめる(直せる) → 「合っている」で、用紙の文(waku.text)に入る。
   - **「合っている」を押すまで、用紙の文は変わらない。**できた文は waku.kouho に置く。
   - 答えも、できた文も、下書きに残る。どこにも送らない。
   - 前から用紙に入っていた文は、入れかえたあとも waku.maeno に1つ残し、戻せる。 */
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import type { TextSlot } from "@/data/moushitatesho/layout";
import type { Kotae, Waku } from "@/data/moushitatesho/types";
import { askDare, askMotto, bunOf, erabu, hasKotae, IKUTSUDEMO, KUWASHIKU, kotaeAt, TASHI, TOBASU, tobasu, toiOf, type Toi } from "@/data/moushitatesho/shitsumon";
import { useAtokara } from "@/components/tools/MoushitateshoParts";
import AutoText from "@/components/tools/AutoText";
import Capacity from "@/components/tools/MoushitateshoCapacity";
import { Omoidasu } from "@/components/tools/MoushitateshoTasuke";
import { rise, Tick } from "@/components/kz/Parts";

export const KAKU = {
  shitsumon: "質問に答えて書く",
  jibun: "自分で書く",
  bun: "答えを、文にします",
  nashi: "AIを使わずに、文にする",
  mada: "まだ答えがありません。1つでも答えると、文にできます。",
  kakunin: "できた文を、確かめてください",
  yomu: "読んで、確かめること",
  mittsu: ["実際とちがう所は、ありませんか。", "答えていないことが、足されていませんか。", "実際より重く、または軽くなっていませんか。"],
  atteiru: "合っている（用紙に入れる）",
  naosu: "答えを直す",
  made: "「合っている」を押すまで、用紙には入りません。",
  irekae: "いま用紙に入っている文と、入れかわります。前の文は、あとで戻せます。",
  mijikaku: "文を短くするか、期間を分けてください。文字を小さめ（9pt）にすると収まることもあります。",
  haitta: "この期間の文は、用紙に入っています。",
  miru: "用紙に入れた文を見る",
  kaku: "この文を、自分で直す",
  modosu: "前の文に戻す",
  modoshita: "前の文に戻しました。",
  kokomade: "今日はここまで（書いた所は残ります）",
} as const;

const ato = (v: string, max: number) => Math.max(0, max - v.length);

function ToiCard({ t, k, i, onChange }: { t: Toi; k: Kotae; i: number; onChange: (k: Kotae) => void }) {
  const name = useId(), hint = useId(), motion = rise(i, true), free = !t.options.length;
  const skip = <label className={k.tobasu ? "is-on mt-tobasu" : "mt-tobasu"}><input type="checkbox" checked={!!k.tobasu} onChange={() => onChange(tobasu(k))} /><span className="mt-choice">{TOBASU}</span></label>;
  const note = !k.tobasu && (
    <label className="mt-field">
      <span className={free ? "p-visually-hidden" : "mt-label"}>{free ? t.q : KUWASHIKU}</span>
      <AutoText value={k.hitokoto} max={t.max} onChange={(hitokoto) => onChange({ ...k, hitokoto })} />
      {(free || ato(k.hitokoto, t.max) <= 100) && <span className="mt-tasuke-room">{`あと${ato(k.hitokoto, t.max)}字`}</span>}
    </label>
  );
  return (
    <fieldset className={`mt-card mt-q mt-toi ${motion.className}`} style={motion.style} aria-describedby={hint}>
      <legend>{t.q}{t.many && <small>{IKUTSUDEMO}</small>}</legend>
      {!free && (
        <div className="mt-choices">
          {t.options.map((x) => (
            <label key={x} className={k.erabi.includes(x) ? "is-on" : undefined}>
              <input type={t.many ? "checkbox" : "radio"} name={name} checked={k.erabi.includes(x)} onChange={() => onChange(erabu(t, k, x))} />
              <span className="mt-choice">{x}</span>
            </label>
          ))}
          {skip}
        </div>
      )}
      {askDare(t, k) && (
        <div role="group" aria-label={t.dare!.q} className="mt-dare">
          <p className="mt-tasuke-ask">{t.dare!.q}<small>{t.dare!.note}</small></p>
          <div className="mt-choices">
            {t.dare!.options.map((x) => {
              const on = !!k.dare?.includes(x);
              return <label key={x} className={on ? "is-on" : undefined}><input type="checkbox" checked={on} onChange={() => onChange({ ...k, dare: on ? k.dare!.filter((y) => y !== x) : [...(k.dare ?? []), x] })} /><span className="mt-choice">{x}</span></label>;
            })}
          </div>
        </div>
      )}
      {note}
      <p id={hint} className={k.tobasu ? "p-visually-hidden" : "mt-calm"}>{t.hint}</p>
      {!k.tobasu && askMotto(t, k) && (
        <div className="mt-tasuke-more" aria-live="polite">
          <label className="mt-field"><span className="mt-label">{t.motto!.q}</span><AutoText value={k.motto ?? ""} max={t.max} onChange={(motto) => onChange({ ...k, motto })} /></label>
        </div>
      )}
      {free && <div className="mt-choices is-one">{skip}</div>}
    </fieldset>
  );
}

type View = "kotaeru" | "tashikameru" | "haitta";
export default function Shitsumon({ w, index, setWaku, slot, fontPt, crop, onIreta, onJibun, onKokomade }: {
  w: Waku; index: number; setWaku: (id: string, p: Partial<Waku>) => void; slot: TextSlot; fontPt: number; crop: ReactNode; onIreta: () => void; onJibun: () => void; onKokomade?: () => void;
}) {
  const [view, setView] = useState<View>(() => (w.kouho ? "tashikameru" : w.text.trim() ? "haitta" : "kotaeru"));
  const all = useAtokara(), [empty, setEmpty] = useState(false), [said, setSaid] = useState("");
  const top = useRef<HTMLHeadingElement>(null), moved = useRef(false);
  const set = (p: Partial<Waku>) => setWaku(w.id, p);
  /* 場面が変わったら、その見出しから見せる(読み上げも、そこから) */
  const show = (v: View, text = "") => { moved.current = true; setSaid(text); setEmpty(false); setView(v); };
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    top.current?.focus({ preventScroll: true });
    top.current?.scrollIntoView({ block: "start", behavior: "instant" as ScrollBehavior });
  }, [view]);

  /* 文にする。本人が直していた文があれば、消さずに1つ残す */
  const make = () => {
    const bun = bunOf(w), old = w.kouho;
    if (!hasKotae(w) || !bun) { setEmpty(true); return; }
    const mine = old && old.bun.trim() && old.bun !== old.dekita && old.bun !== bun ? old.bun : old?.mae;
    set({ kouho: { bun, dekita: bun, ...(mine ? { mae: mine } : {}) } });
    show("tashikameru");
  };
  const accept = () => {
    const bun = w.kouho?.bun ?? "", old = w.text;
    if (!bun.trim()) return;
    set({ text: bun, kouho: undefined, ...(old.trim() && old !== bun ? { maeno: old } : {}) });
    onIreta();
    show("haitta", "用紙に入れました。");
  };

  if (view === "tashikameru" && w.kouho) {
    const { bun, mae } = w.kouho;
    return (
      <div className="mt-card mt-kakunin" data-lp={`p:${index}:body`}>
        <h3 ref={top} tabIndex={-1}>{KAKU.kakunin}</h3>
        <AutoText label={KAKU.kakunin} value={bun} onChange={(v) => set({ kouho: { ...w.kouho!, bun: v } })} />
        <Capacity meter slot={slot} text={bun} fontPt={fontPt} hint={KAKU.mijikaku} />
        {mae && <p className="mt-note-box">前に直した文が、残っています。<button type="button" className="mt-link" onClick={() => set({ kouho: { bun: mae, dekita: w.kouho!.dekita, mae: bun } })}>{KAKU.modosu}</button></p>}
        <div className="mt-tasuke-waku mt-yomu"><p><b>{KAKU.yomu}</b></p><ul>{KAKU.mittsu.map((t) => <li key={t}>{t}</li>)}</ul></div>
        {!!w.text.trim() && w.text !== bun && <p className="mt-calm">{KAKU.irekae}</p>}
        <button type="button" className="kz-button mt-wide" disabled={!bun.trim()} onClick={accept}>{KAKU.atteiru}</button>
        <button type="button" className="kz-button kz-button-outline mt-wide" onClick={() => show("kotaeru")}>{KAKU.naosu}</button>
        <p className="mt-calm">{KAKU.made}</p>
      </div>
    );
  }
  if (view === "haitta" && w.text.trim()) {
    return (
      <div className="mt-card mt-kakunin" data-lp={`p:${index}:body`}>
        <h3 ref={top} tabIndex={-1} className="mt-haitta"><Tick />{KAKU.haitta}</h3>
        <p className="mt-haitta-bun">{w.text}</p>
        {crop}
        <Capacity meter slot={slot} text={w.text} fontPt={fontPt} hint={KAKU.mijikaku} />
        {said && <p className="p-visually-hidden" role="status">{said}</p>}
        <button type="button" className="kz-button kz-button-outline mt-wide" onClick={() => show("kotaeru")}>{hasKotae(w) ? KAKU.naosu : KAKU.shitsumon}</button>
        <p className="mt-links">
          <button type="button" className="mt-link" onClick={onJibun}>{KAKU.kaku}</button>
          {!!w.maeno?.trim() && <button type="button" className="mt-link" onClick={() => { set({ text: w.maeno!, maeno: w.text }); setSaid(KAKU.modoshita); }}>{KAKU.modosu}</button>}
        </p>
      </div>
    );
  }
  return (
    <>
      {w.text.trim() && <p className="mt-note-box">{KAKU.haitta}<button type="button" className="mt-link" onClick={() => show("haitta")}>{KAKU.miru}</button></p>}
      <Omoidasu from={w.from} />
      <h3 ref={top} tabIndex={-1} className="p-visually-hidden">質問</h3>
      <div className="mt-cards" data-lp={`p:${index}:body`}>
        {toiOf(w.jushin).slice(0, all ? undefined : 2).map((t, i) => <ToiCard key={t.id} t={t} i={i + 1} k={kotaeAt(w, t.id)} onChange={(k) => { setEmpty(false); set({ kotae: { ...w.kotae, [t.id]: k } }); }} />)}
        {all && <>
        <div className="mt-card">
          <label className="mt-field"><span className="mt-label">{TASHI.q}<small>{TASHI.note}</small></span>
            <AutoText value={w.tashi ?? ""} max={TASHI.max} onChange={(tashi) => { setEmpty(false); set({ tashi }); }} />
            <span className="mt-tasuke-room">{`あと${ato(w.tashi ?? "", TASHI.max)}字`}</span>
          </label>
        </div>
        {/* 段階3で、この上に「AIに、文章につないでもらう」を置く。押して、同意するまで、何も送らない */}
        <div className="mt-card mt-bun">
          <h3>{KAKU.bun}</h3>
          <button type="button" className="kz-button mt-wide" onClick={make}>{KAKU.nashi}</button>
          {empty && <p className="mt-warn" role="status">{KAKU.mada}</p>}
          <p className="mt-calm">{KAKU.made}</p>
          {onKokomade && <p className="mt-center"><button type="button" className="mt-link" onClick={onKokomade}>{KAKU.kokomade}</button></p>}
        </div>
        </>}
      </div>
    </>
  );
}
