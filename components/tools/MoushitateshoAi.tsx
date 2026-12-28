"use client";
/* 申立書の道具の「AIに、文章につないでもらう」(2026-12-28)。押したときに、はじめて読みこむ(ふだんの速さを変えないため)。
   流れ: 送る前の止め(電話番号らしい数字など) → 同意の画面(はじめの1回・文の版が変わったとき) → 送る → できた文(MoushitateshoShitsumon.tsx の確かめる画面)
   - 同意を押すまで、何も送らない。確認のしくみ(Turnstile)も読みこまない。
   - 「見本で試す」では、同意も通信も計測もしない。用意した文を出すだけ。 */
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AI, AI_KOMATTA, DOUI, type Komatta } from "@/data/moushitatesho/ai-doui";
import { mihonState } from "@/data/moushitatesho/mihon";
import type { Waku } from "@/data/moushitatesho/types";
import { douiZumi, payloadOf, saveDoui, tomeru, tsunagu } from "@/lib/moushitatesho-ai";
import { tashitaKotoba } from "@/lib/moushitatesho-tashita";
import { trackMoushitate } from "@/lib/moushitatesho-track";

export type Dekita = { bun: string; kiken: boolean };
type Ba = "doui" | "okuru" | Komatta | "yameta";
const JOUGEN: readonly string[] = ["tanmatsu", "moto", "zentai"];
/* 送る前に自分で止めたもの・本人がやめたものは、「送った」と数えない */
const OKURANAI: readonly string[] = ["bangou", "nagai", "yameta", "hito"];

export function AiOkuru({ byoumei, w, mihon, onDekita, onNashi, onModoru }: { byoumei: string; w: Waku; mihon: boolean; onDekita: (d: Dekita) => void; onNashi: () => void; onModoru: () => void }) {
  const [okuru] = useState(() => payloadOf({ byoumei }, w));
  const [ba, setBa] = useState<Ba>(() => (mihon ? "okuru" : tomeru(okuru) ?? (douiZumi() ? "okuru" : "doui")));
  const top = useRef<HTMLHeadingElement>(null), place = useRef<HTMLDivElement>(null), stop = useRef<AbortController | null>(null), done = useRef(onDekita);
  useEffect(() => { done.current = onDekita; });
  useEffect(() => { top.current?.focus({ preventScroll: true }); top.current?.scrollIntoView({ block: "start", behavior: "instant" as ScrollBehavior }); }, [ba]);
  useEffect(() => {
    if (ba !== "okuru") return;
    if (mihon) { done.current({ bun: mihonState().waku.find((x) => x.id === w.id)?.text ?? w.text, kiken: false }); return; }
    const control = new AbortController(); stop.current = control; let gone = false;
    void tsunagu(okuru, place.current!, control.signal).then(
      ({ bun, kiken }) => { if (gone) return; trackMoushitate("moushitate_ai_tsunagu", { kekka: "seikou" }); done.current({ bun, kiken }); },
      (error: Error) => {
        if (gone) return;
        if (!OKURANAI.includes(error.message)) trackMoushitate("moushitate_ai_tsunagu", { kekka: JOUGEN.includes(error.message) ? "jougen" : "shippai" });
        setBa(error.message === "doui" ? "hozon" : error.message in AI_KOMATTA || error.message === "yameta" ? (error.message as Ba) : "shippai");
      });
    /* 画面を離れたら、待つのをやめる */
    return () => { gone = true; control.abort(); };
  }, [ba, okuru, mihon, w.id, w.text]);

  const nashi = <button type="button" className="kz-button kz-button-outline mt-wide" onClick={() => { if (ba === "doui") trackMoushitate("moushitate_ai_doui", { erabi: "tsukawanai" }); onNashi(); }}>{DOUI.nashi}</button>;
  const modoru = <p className="mt-center"><button type="button" className="mt-link" onClick={onModoru}>答えに戻る</button></p>;

  if (ba === "doui") return (
    <section className="mt-card mt-doui" aria-labelledby="mt-doui-h">
      <h3 id="mt-doui-h" ref={top} tabIndex={-1}>{DOUI.title}</h3>
      <dl>{DOUI.items.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
      <p className="mt-doui-gaikoku">{DOUI.gaikoku.mae}<Link href="/privacy#moushitate-gaikoku" target="_blank">{DOUI.gaikoku.link}</Link>{DOUI.gaikoku.ato}</p>
      <details className="mt-okuru"><summary>{AI.okuruMiru}</summary><pre tabIndex={0}>{[okuru.text, "", `期間：${okuru.from || "分からない"}〜${okuru.to || "分からない"}`, `受診：${okuru.jushin ? "していた" : "していなかった"}`, ...(okuru.byouin ? [`病院：${okuru.byouin}`] : []), ...(okuru.byoumei ? [`傷病名：${okuru.byoumei}`] : [])].join("\n")}</pre></details>
      <p className="mt-tasuke-waku mt-doui-waku">{DOUI.waku}</p>
      <button type="button" className="kz-button mt-wide" onClick={() => { trackMoushitate("moushitate_ai_doui", { erabi: "doui" }); setBa(saveDoui() ? "okuru" : "hozon"); }}>{DOUI.doui}</button>
      {nashi}
      <p className="mt-calm">{DOUI.chiisai}<Link href="/privacy#moushitate-ai" target="_blank">プライバシーポリシー</Link>にあります。</p>
      {modoru}
    </section>
  );
  if (ba === "okuru") return (
    <section className="mt-card mt-ai-matsu" aria-busy="true">
      <h3 ref={top} tabIndex={-1} role="status">{AI.matsu}</h3>
      <div className="mt-ai-bar" aria-hidden="true"><i /></div>
      <div ref={place} />
      <button type="button" className="kz-button kz-button-outline mt-wide" onClick={() => { stop.current?.abort(); setBa("yameta"); }}>{AI.yameru}</button>
    </section>
  );
  const naosu = ba === "bangou" || ba === "nagai";
  return (
    <section className="mt-card">
      <h3 ref={top} tabIndex={-1} role="alert">{ba === "yameta" ? AI.yameta : AI_KOMATTA[ba]}</h3>
      {ba !== "yameta" && !naosu && <p>{AI.nokotteiru}</p>}
      {naosu && <button type="button" className="kz-button mt-wide" onClick={onModoru}>答えを直す</button>}
      {!naosu && !JOUGEN.includes(ba) && ba !== "tomatteiru" && <button type="button" className="kz-button mt-wide" onClick={() => setBa(douiZumi() ? "okuru" : "doui")}>もう一度ためす</button>}
      {nashi}
      {!naosu && modoru}
    </section>
  );
}

/* できた文の中の、答えに無い言葉。直すたびに見直す。知らせるだけで、文は変えない */
export function AiShirase({ bun, w, byoumei, kiken, mihon }: { bun: string; w: Waku; byoumei: string; kiken: boolean; mihon: boolean }) {
  const found = useMemo(() => (mihon ? [] : tashitaKotoba(bun, w, byoumei)), [bun, w, byoumei, mihon]);
  const lines = useMemo(() => {
    let at = 0;
    return (bun.match(/[^。！？\n]+[。！？\n]*/g) ?? []).flatMap((text) => {
      const from = bun.indexOf(text, at), marks = found.filter((x) => x.at >= from && x.at < from + text.length); at = from + text.length;
      if (!marks.length) return [];
      const parts: { t: string; on: boolean }[] = []; let k = 0;
      for (const m of marks) { const s = m.at - from; if (s > k) parts.push({ t: text.slice(k, s), on: false }); parts.push({ t: text.slice(s, s + m.word.length), on: true }); k = s + m.word.length; }
      if (k < text.length) parts.push({ t: text.slice(k), on: false });
      return [{ from, parts }];
    });
  }, [bun, found]);
  if (mihon) return <p className="mt-note-box">{AI.mihon}</p>;
  return (
    <>
      {kiken && <p className="mt-note-box">{AI.tsurai}<Link href="/soudan#sos" target="_blank">{AI.tsuraiGo}</Link></p>}
      <div className={lines.length ? "mt-tashita is-aru" : "mt-tashita"} role="status">
        {lines.length ? (
          <>
            <p><b>{AI.tashita}</b></p>
            <ul>{lines.map((l) => <li key={l.from}>{l.parts.map((p, i) => (p.on ? <mark key={i}>{p.t}</mark> : <span key={i}>{p.t}</span>))}</li>)}</ul>
            <p className="mt-calm">{AI.tashitaNote}</p>
          </>
        ) : <p className="mt-calm">{AI.tashitaNai}</p>}
      </div>
    </>
  );
}
