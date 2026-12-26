"use client";
/* 申立書の道具の「書くときの助け」(2026-12-26)。文と組み立ては data/moushitatesho/tasuke.ts(アプリと同じファイル)。
   - 助けは、押したときだけ開く。押さなければ、今までの画面のまま。
   - 番号も文も、本人がボタンを押したときだけ入る。問いの答えから、勝手に選ばない・入れない。
   - 問いの答え・回数・見比べのしるしは、下書きに残さない(この画面にいる間だけ)。
   - 計測に渡すのは、どこを開いたか・押したか、だけ。見本を試している間は数えない。 */
import { createContext, useContext, useId, useLayoutEffect, useRef, useState, type ReactNode, type Ref } from "react";
import type { TextSlot } from "@/data/moushitatesho/layout";
import {
  ataru, ataruBun, BUN, haryoBun, hanasuBun, ireru, jimade, kaisuuBun, kaisuuOld, kaisuuUe, kazu, KIKAN, kimochiDake, kitakuBun, kotaeOf, KOUMOKU, MIKURABE, NAGARE, NO_KOTAE, nokori,
  okiruBun, Q3, seikaku, SHIGOTO, SITE, tsunagu, yokoBun, YOKO_OLD, type Basho, type Ireru, type Side,
} from "@/data/moushitatesho/tasuke";
import AutoText from "@/components/tools/AutoText";
import { useRoom } from "@/components/tools/MoushitateshoCapacity";
import { Tick } from "@/components/kz/Parts";
import { trackMoushitate, yesNo } from "@/lib/moushitatesho-track";

/* memo は、この助けが前に入れた文(欄の名前ごと)。本人が直していない間だけ、入れかえの目印にする */
type Ctx = { mihon: boolean; memo: Record<string, string> };
export const TasukeCtx = createContext<Ctx>({ mihon: false, memo: {} });
const useCount = () => {
  const { mihon } = useContext(TasukeCtx);
  return { open: (basho: Basho) => { if (!mihon) trackMoushitate("moushitate_tasuke_open", { basho }); }, bun: (basho: Basho, ireta: boolean) => { if (!mihon) trackMoushitate("moushitate_bun", { basho, ireta: yesNo(ireta) }); }, bangou: (basho: Basho) => { if (!mihon) trackMoushitate("moushitate_bango", { basho }); } };
};

/* リンクの形の折りたたみ。中身は、はじめて開いたときに作り、閉じても答えは残す。
   label は、見た目の文だけでは、どの項目のものか分からないときの、読み上げの名前 */
export function Hiraku({ title, basho, label, children }: { title: string; basho: Basho; label?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false), [made, setMade] = useState(false), id = useId(), count = useCount();
  return (
    <div className="mt-tasuke">
      <button type="button" className="mt-link" aria-expanded={open} aria-controls={made ? id : undefined} aria-label={label ? `${label}：${title}${open ? "（とじる）" : ""}` : undefined}
        onClick={() => { if (!open) count.open(basho); setMade(true); setOpen(!open); }}>{title}{open && "（とじる）"}</button>
      {made && <div id={id} className="mt-tasuke-body" hidden={!open}>{children}</div>}
    </div>
  );
}

function HaiIie({ q, value, onChange }: { q: string; value: boolean | null; onChange: (v: boolean) => void }) {
  const id = useId();
  return (
    <div role="radiogroup" aria-labelledby={id} className="mt-tasuke-q">
      <p id={id} className="mt-tasuke-ask">{q}</p>
      <div className="mt-choices">
        {([true, false] as const).map((v) => (
          <label key={String(v)} className={value === v ? "is-on" : undefined}>
            <input type="radio" name={id} checked={value === v} onChange={() => onChange(v)} />
            <span className="mt-choice">{v ? BUN.hai : BUN.iie}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

function Toi({ q, value, onChange, children }: { q: string; value: string; onChange: (v: string) => void; children?: ReactNode }) {
  return <label className="mt-field"><span className="mt-label">{q}</span><AutoText value={value} onChange={onChange} />{children}</label>;
}

function Kazu({ q, unit, value, max, onChange }: { q: string; unit: string; value: string; max: number; onChange: (v: string) => void }) {
  return (
    <label className="mt-field mt-tasuke-kazu"><span className="mt-label">{q}</span>
      <span><input inputMode="numeric" value={value} onChange={(e) => onChange(kazu(e.target.value, value, max))} /><b>{unit}</b></span>
    </label>
  );
}

/* 押したあと、上の欄がのびても、押したボタンの位置が動かないようにする(画面を飛ばさない)。押す前に mark() を呼ぶ */
function useStay(...watch: string[]) {
  const box = useRef<HTMLDivElement>(null), top = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (top.current === null || !box.current) return;
    const moved = box.current.getBoundingClientRect().top - top.current;
    top.current = null;
    if (Math.abs(moved) > 1) window.scrollBy({ top: moved, behavior: "instant" as ScrollBehavior });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, watch);
  return { box, mark: (willChange: boolean) => { top.current = willChange ? box.current?.getBoundingClientRect().top ?? null : null; } };
}

/* できあがる文と、「この文を入れる」「入れない」。欄に入りきらないときは、押せない。 */
function Dekita({ list, text, onText, slot, fontPt, basho, note, showRoom = true }: { list: readonly Ireru[]; text: string; onText: (v: string) => void; slot: TextSlot; fontPt: number; basho: Basho; note?: string; showRoom?: boolean }) {
  const bun = list.map((x) => x.bun).join(""), next = bun ? ireru(text, list) : text;
  const { room, fits } = useRoom(slot, text, next, fontPt), count = useCount(), noteId = useId();
  const [done, setDone] = useState<{ bun: string; ireta: boolean } | null>(null);
  const { box, mark } = useStay(text);
  const said = done?.bun === bun ? done : null, full = !!bun && next !== text && !fits;
  return (
    <div ref={box} className="mt-tasuke-dekita">
      {bun && <p className="mt-tasuke-bun">{bun}</p>}
      {showRoom && room !== null && <p className="mt-tasuke-room" aria-live="polite">{nokori(room)}</p>}
      {bun && (
        <>
          <div className="mt-pair">
            <button type="button" className="kz-button" disabled={full} aria-describedby={full || note ? noteId : undefined}
              onClick={() => { mark(next !== text); count.bun(basho, true); onText(next); setDone({ bun, ireta: true }); }}>{BUN.ireru}</button>
            <button type="button" className="kz-button kz-button-outline" onClick={() => { count.bun(basho, false); setDone({ bun, ireta: false }); }}>{BUN.irenai}</button>
          </div>
          <div id={noteId}>
            {full ? <p className="mt-warn" role="status">{BUN.ippai}</p> : note && <p className="mt-calm">{note}</p>}
          </div>
          {said && !full && <p className="mt-tasuke-said" role="status">{said.ireta ? <><Tick />{SITE.ireta}</> : SITE.irenakatta}</p>}
        </>
      )}
    </div>
  );
}

/* ---- 日常生活の1項目 ---- */
export function NichijouTasuke({ i, side, words, level, choose, sonota, onSonota, slot, fontPt }: { i: number; side: Side; words: readonly string[]; level: number | undefined; choose: (level: 1 | 2 | 3 | 4) => void; sonota: string; onSonota: (v: string) => void; slot: TextSlot; fontPt: number }) {
  const item = KOUMOKU[i], count = useCount();
  const [kotae, setKotae] = useState(NO_KOTAE), [n, setN] = useState("");
  const at = ataru(kotae), k = item.kaisuu;
  return (
    <Hiraku title={BUN.open3} basho={item.basho} label={item.name}>
      <HaiIie q={item.q1} value={kotae.q1} onChange={(q1) => setKotae({ ...kotae, q1 })} />
      <p className="mt-calm">{item.meyasu}</p>
      <p className="mt-calm">{BUN.kazoku}<br />{BUN.shindansho}</p>
      {kotae.q1 === true && <HaiIie q={item.q2} value={kotae.q2} onChange={(q2) => setKotae({ ...kotae, q2 })} />}
      {kotae.q1 === false && <HaiIie q={Q3} value={kotae.q3} onChange={(q3) => setKotae({ ...kotae, q3 })} />}
      <div aria-live="polite">
        {at && (
          <div className="mt-tasuke-at">
            <p>{ataruBun(at, words[at - 1])}</p>
            <p>{BUN.kimeru}</p>
            <button type="button" className="kz-button kz-button-outline" aria-pressed={level === at} onClick={() => { count.bangou(item.basho); choose(at); }}>{level === at && <Tick />}{BUN.bangou}</button>
          </div>
        )}
      </div>
      {k && (
        <div className="mt-tasuke-card" data-lp={`b:${side}:sonota`}>
          <p className="mt-tasuke-ue">{kaisuuUe(side)}</p>
          <Kazu q={k.q} unit={k.unit} value={n} max={k.max} onChange={setN} />
          <Dekita list={[{ bun: kaisuuBun(k, side, n), old: kaisuuOld(k) }]} text={sonota} onText={onSonota} slot={slot} fontPt={fontPt} basho={item.basho} />
        </div>
      )}
    </Hiraku>
  );
}

/* ---- 仕事の欄 ---- */
export function ChoushiTasuke({ side, text, onText, slot, fontPt }: { side: Side; text: string; onText: (v: string) => void; slot: TextSlot; fontPt: number }) {
  const [a, setA] = useState(""), [b, setB] = useState(""), { memo } = useContext(TasukeCtx);
  const one = haryoBun(a), two = kitakuBun(b), key = `${side}:cond`;
  return (
    <Hiraku title={SITE.open2} basho="shigoto">
      <div className="mt-tasuke-card" data-lp={`b:${side}:cond`}>
        <p className="mt-tasuke-ue">{SITE.ranUe}</p>
        <Toi q={SHIGOTO.haryo} value={a} onChange={setA} />
        <Toi q={SHIGOTO.kitaku} value={b} onChange={setB} />
        <Dekita list={[{ bun: one, old: memo[`${key}1`] }, { bun: two, old: memo[`${key}2`] }]} text={text} slot={slot} fontPt={fontPt} basho="shigoto"
          onText={(v) => { onText(v); if (one) memo[`${key}1`] = one; if (two) memo[`${key}2`] = two; }} />
      </div>
    </Hiraku>
  );
}

export function RiyuuTasuke({ side, text, onText, slot, fontPt }: { side: Side; text: string; onText: (v: string) => void; slot: TextSlot; fontPt: number }) {
  const [a, setA] = useState(""), { memo } = useContext(TasukeCtx), { room } = useRoom(slot, "", "", fontPt), key = `${side}:reasonOther`;
  return (
    <Hiraku title={SITE.open1} basho="shigoto">
      <div className="mt-tasuke-card" data-lp={`b:${side}:reasonOther`}>
        <p className="mt-tasuke-ue">{SHIGOTO.sonotaUe}</p>
        <Toi q={SHIGOTO.sonota} value={a} onChange={setA}>{room !== null && <span className="mt-tasuke-room">{jimade(room)}</span>}</Toi>
        <Dekita list={[{ bun: kotaeOf(a), old: memo[key] }]} text={text} slot={slot} fontPt={fontPt} basho="shigoto" note={SHIGOTO.sonotaShirushi} showRoom={false}
          onText={(v) => { onText(v); memo[key] = kotaeOf(a); }} />
      </div>
    </Hiraku>
  );
}

/* ---- 不便の欄 ---- */
export function FubenTasuke({ side, text, onText, slot, fontPt }: { side: Side; text: string; onText: (v: string) => void; slot: TextSlot; fontPt: number }) {
  const [a, setA] = useState(""), [n, setN] = useState(""), [b, setB] = useState(""), { memo } = useContext(TasukeCtx);
  const one = okiruBun(a), three = hanasuBun(b), key = `${side}:sonota`;
  return (
    <Hiraku title={SITE.fubenOpen} basho="fuben">
      <p className="mt-tasuke-ue">{SITE.fubenUe}</p>
      <Toi q={NAGARE.okiru} value={a} onChange={setA} />
      <Kazu q={NAGARE.yoko} unit={NAGARE.yokoUnit} value={n} max={NAGARE.yokoMax} onChange={setN} />
      <Toi q={NAGARE.hanasu} value={b} onChange={setB} />
      <Dekita list={[{ bun: one, old: memo[`${key}1`] }, { bun: yokoBun(n, side), old: YOKO_OLD }, { bun: three, old: memo[`${key}3`] }]} text={text} slot={slot} fontPt={fontPt} basho="fuben"
        onText={(v) => { onText(v); if (one) memo[`${key}1`] = one; if (three) memo[`${key}3`] = three; }} />
    </Hiraku>
  );
}

/* ---- 期間ごとに書く ---- */
export function KikanTasuke({ id, jushin, care, work, onText }: { id: string; jushin: boolean; care: string; work: string; onText: (care: string, work: string) => void }) {
  const [v, setV] = useState({ kankaku: "", shoujou: "", komatta: "", dekinai: "", shigoto: "" }), { memo } = useContext(TasukeCtx), count = useCount(), [done, setDone] = useState("");
  const set = (p: Partial<typeof v>) => setV({ ...v, ...p });
  const more = kimochiDake(v.komatta) || !!v.dekinai;
  const { box, mark } = useStay(care, work);
  const one = tsunagu([jushin ? v.kankaku : "", v.shoujou, v.komatta, more ? v.dekinai : ""]), two = tsunagu([v.shigoto]), all = one + two;
  /* 行かなかった期間では、通う間隔を聞かない。問いの数も合わせる */
  return (
    <Hiraku title={SITE.openKikan[jushin ? 0 : 1]} basho="kikan">
      {jushin && <Toi q={KIKAN.kankaku} value={v.kankaku} onChange={(kankaku) => set({ kankaku })} />}
      <Toi q={KIKAN.shoujou} value={v.shoujou} onChange={(shoujou) => set({ shoujou })} />
      <Toi q={KIKAN.komatta} value={v.komatta} onChange={(komatta) => set({ komatta })} />
      {more && <div className="mt-tasuke-more" aria-live="polite"><Toi q={KIKAN.dekinai} value={v.dekinai} onChange={(dekinai) => set({ dekinai })} /></div>}
      <Toi q={KIKAN.shigoto} value={v.shigoto} onChange={(shigoto) => set({ shigoto })} />
      <div ref={box}><button type="button" className="kz-button mt-wide" disabled={!all}
        onClick={() => {
          count.bun("kikan", true);
          const nextCare = ireru(care, [{ bun: one, old: memo[`${id}:care`] }]), nextWork = ireru(work, [{ bun: two, old: memo[`${id}:work`] }]);
          mark(nextCare !== care || nextWork !== work);
          onText(nextCare, nextWork);
          if (one) memo[`${id}:care`] = one;
          if (two) memo[`${id}:work`] = two;
          setDone(all);
        }}>{KIKAN.ireru}</button></div>
      {done && done === all && <p className="mt-tasuke-said" role="status"><Tick />{SITE.ireta}</p>}
    </Hiraku>
  );
}
export function Omoidasu({ from }: { from: string }) {
  return <div className="mt-tasuke-waku"><p><b>{KIKAN.omoidasu}</b></p><p>{KIKAN.tegakari}<br />{seikaku(from)}</p></div>;
}

/* ---- 枠 ---- */
export function Fudan() { return <p className="mt-tasuke-waku">{SITE.fudan}</p>; }
export function Zenbu() { return <p className="mt-tasuke-waku" role="status"><b>{SITE.zenbu[0]}</b><br />{SITE.zenbu[1]}</p>; }

/* ---- 印刷の前に、診断書と見比べる ---- */
export function Mikurabe({ title, zenbu, marks, onMarks, onNext, buttonRef }: { title: (text: string) => ReactNode; zenbu: boolean; marks: readonly boolean[]; onMarks: (v: boolean[]) => void; onNext: () => void; buttonRef: Ref<never> }) {
  const { mihon } = useContext(TasukeCtx);
  const go = (shurui: "insatsu" | "ato") => { if (!mihon) trackMoushitate("moushitate_mikurabe", { shurui }); onNext(); };
  return (
    <>
      {title(SITE.mikurabe)}
      <p className="mt-lead">{MIKURABE.ue}</p>
      <div className="mt-cards">
        <div className="mt-card mt-tasuke-five">
          {MIKURABE.itsutsu.map((t, i) => <label key={t} className="mt-check"><input type="checkbox" checked={!!marks[i]} onChange={(e) => onMarks(MIKURABE.itsutsu.map((_, k) => (k === i ? e.target.checked : !!marks[k])))} /><span>{t}</span></label>)}
        </div>
        <div className="mt-tasuke-waku"><p><b>{MIKURABE.chigai}</b></p>{MIKURABE.chigaiBun.map((t) => <p key={t}>{t}</p>)}</div>
        {zenbu && <Zenbu />}
      </div>
      <button type="button" ref={buttonRef} className="kz-button mt-wide mt-tasuke-go" onClick={() => go("insatsu")}>{MIKURABE.insatsu}</button>
      <button type="button" className="kz-button kz-button-outline mt-wide mt-tasuke-go" onClick={() => go("ato")}>{MIKURABE.ato}</button>
    </>
  );
}
