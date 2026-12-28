"use client";
/* /dougu/moushitatesho。画面は design/site-2026-12/ の MoushiStart・MoushiPeriods・MoushiWrite・MoushiPrint.html(2026-12-19 段階E-1)。
   手順は5つ(lib/moushitatesho-periods.ts の STAGES)。step は画面の番号で、4つめの手順だけ4画面ある。
     0 はじめ / 1 はじめの3つ / 2 かかった病院(期間に分ける) / 3 期間ごとに書く / 4 いまの生活 / 5 1年6か月の頃も書くか / 6 その頃の生活 / 7 請求者 / 8 印刷
   - 保存の形(data/moushitatesho/types.ts)は v3 のまま。質問の答えなどは、無くてもよい項目として足してある。前の画面で書いた下書きも、そのまま開く。
   - 入力した中身はこの端末の中だけ。どこにも送らない。計測(lib/moushitatesho-track.ts)に渡すのは、手順の番号と、押したボタンの種類だけ。alert と confirm は使わない。
   - 5年の注意・文字数の目安・印刷の前の確認は、知らせるだけ。どれも先に進むのを止めない。 */
import dynamic from "next/dynamic";
import Link from "next/link";
import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type Ref, type SyntheticEvent } from "react";
import { emptyBack, emptyState, today, type MoushitateshoState } from "@/data/moushitatesho/types";
import { mihonState } from "@/data/moushitatesho/mihon";
import { clearMoushitatesho, forgetTab, forgetTabOnLeave, hasStoredMoushitatesho, heldInTab, loadMoushitatesho, saveMoushitatesho } from "@/lib/moushitatesho-storage";
import { STAGES } from "@/lib/moushitatesho-periods";
import { backSidesFor } from "@/lib/moushitatesho-sheets";
import { rise, Tick } from "@/components/kz/Parts";
import Kakunin from "@/components/Kakunin";
import CopyPageLink from "@/components/tools/CopyPageLink";
import { AndroidFrame, AndroidLead, BrowserNote, IphoneFrame, IRIGUCHI } from "@/components/tools/MoushitateshoIriguchi";
import { kataOf, type Kata } from "@/lib/iriguchi";
import { nameButton, SOROTTA } from "@/lib/moushitatesho-early";
import { trackMoushitate, trackStep, yesNo, type StepNumber } from "@/lib/moushitatesho-track";
import Motion from "@/components/kz/Motion";
import { LiveCtx, type OpenPaper } from "@/components/tools/MoushitateshoLiveCtx";
import { TasukeCtx } from "@/components/tools/MoushitateshoTasukeCtx";
import { defaultTarget, forgetPaperHidden, loadPaperHidden, paperOf, resolveTarget, savePaperHidden, sheetLabel, type LiveTarget } from "@/lib/moushitatesho-live";
import type { Patch, SetWaku } from "@/components/tools/MoushitateshoGamen";
import "./moushitatesho.css";

const SSR: MoushitateshoState = { version: 3, byoumei: "", hatsubyou: "", shoshin: "", ninteibi: "", waku: [], back: { nintei: emptyBack(), genzai: emptyBack() }, techou: null, techouList: [], seikyuusha: { name: "", address: "", tel: "" }, moushitateDate: "", daihitsu: null, seikyuuType: null, fontPt: 10.5, updatedAt: "" };

/* 用紙のライブプレビュー(2026-12-23)。紙を描く部品は、「はじめる」「続きから」を押してから読み込む(はじめの表示を遅くしない)。
   入力欄には data-lp で名前を付け、lib/moushitatesho-live.ts が layout.ts のスロットから紙の場所を出す。
   - 幅1100以上: 右に用紙を固定。いま書いている欄を緑の枠で示す。「用紙をかくす」は、下書きとは別にこの端末に覚える。
   - 幅1100未満: 長い文を書く欄の下に、その欄の周りだけを切り出して置く(はじめから置いたまま。出したり消したりしない)。 */
const LiveView = dynamic(() => import("@/components/tools/MoushitateshoLive").then((m) => m.LiveView), { ssr: false });
const LiveZoom = dynamic(() => import("@/components/tools/MoushitateshoLive").then((m) => m.LiveZoom), { ssr: false });
/* 切り出しがある画面(期間ごとに書く・いまの生活・その頃の生活)。ほかの画面には、題の上に「用紙ぜんたいを見る」を置く */
const HAS_CROP = [3, 4, 6];

const updated = (v: string) => { const d = new Date(v); return Number.isNaN(d.getTime()) ? "日付不明" : `${d.getMonth() + 1}月${d.getDate()}日`; };
const periodCount = (n: number) => (n < 10 ? `期間 ${n}つ` : `期間 ${n}`);


/* 書きはじめたあとの画面(components/tools/MoushitateshoGamen.tsx)は、別の束にしてある(2026-12-28。はじめの表示を速くするため)。
   ページが開き終わったら、押される前に読んでおく。1つの束なので、書いている途中で読みこみが要ることは無い。
   読めなかったときは、わけを出して、もう一度読めるようにする(押したことと下書きは、そのまま残る) */
type GamenModule = typeof import("@/components/tools/MoushitateshoGamen");
function useGamen() {
  const [module, setModule] = useState<GamenModule | null>(null), [failed, setFailed] = useState(false);
  const load = useCallback(() => { setFailed(false); import("@/components/tools/MoushitateshoGamen").then(setModule, () => setFailed(true)); }, []);
  useEffect(() => {
    if (document.readyState === "complete") { load(); return; }
    window.addEventListener("load", load, { once: true });
    return () => window.removeEventListener("load", load);
  }, [load]);
  return { module, failed, load };
}
function Yomikomi({ failed, again }: { failed: boolean; again: () => void }) {
  useEffect(() => { again(); }, [again]);
  return failed
    ? <p className="mt-note-box" role="alert">画面を読みこめませんでした。通信を確かめて、もう一度お試しください。<button type="button" className="mt-link" onClick={again}>もう一度読みこむ</button></p>
    : <p className="mt-calm" role="status">読みこんでいます</p>;
}

/* 端末ごとの入口の入れ物。画面を描く前に、すぐ後ろのスクリプトが中身を入れる(lib/moushitatesho-early.ts) */
function Slot({ className, script }: { className: string; script: string }) {
  return (
    <>
      <div className={className} data-yougo-skip suppressHydrationWarning dangerouslySetInnerHTML={{ __html: "" }} />
      <script dangerouslySetInnerHTML={{ __html: script }} />
    </>
  );
}

/* top・intro・about・paper は、はじめから HTML に入っている文(app/dougu/moushitatesho/page.tsx)。書きはじめたら隠す。
   early は、端末ごとの入口を、画面を描く前に入れるスクリプト */
export default function MoushitateshoTool({ top, intro, about, paper, early }: { top: ReactNode; intro: ReactNode; about: ReactNode; paper: ReactNode; early: { app: string; note: string; lead: string; pc: string } }) {
  /* 開いた端末の形(lib/iriguchi.ts)。null は、まだ見分けていない(はじめの HTML)。
     見分けたら、スクリプトが入れたものを、同じ形の部品に置きかえる。サイトの中のリンクで来たとき(スクリプトが動かないとき)も、描く前にここで決まる */
  const [kata, setKata] = useState<Kata | null>(null);
  const [state, setState] = useState<MoushitateshoState>(SSR), [step, setStep] = useState(0), [period, setPeriod] = useState(0);
  const [hydrated, setHydrated] = useState(false), [hasDraft, setHasDraft] = useState(false), [started, setStarted] = useState(false);
  const [noSave, setNoSave] = useState(false), [saveOk, setSaveOk] = useState(true), [deleted, setDeleted] = useState(false);
  const gamen = useGamen(), G = gamen.module;
  const mainRef = useRef<HTMLElement>(null), moved = useRef(false);
  /* 「見本で試す」(2026-12-23)。架空の内容(data/moushitatesho/mihon.ts)を、画面の上(メモリ)だけに持つ。
     表示中は、端末にもタブにも何も書かない。前からある下書きは、開く前の中身を own に預けておき、閉じたらそのまま戻す。 */
  const [mihon, setMihon] = useState(false), own = useRef<MoushitateshoState | null>(null);
  /* ライブプレビュー。spot は最後に触った入力欄の名前(data-lp)、zoom は大きく開いている紙 */
  const [wide, setWide] = useState(false), [paperHidden, setPaperHidden] = useState(false);
  const [spot, setSpot] = useState<string | null>(null), [zoom, setZoom] = useState<(LiveTarget & { framed: boolean }) | null>(null);
  /* 印刷の画面(step 8)の前に、「診断書と見比べる」を1画面はさむ(2026-12-26)。しるしは、下書きには残さない */
  const [mikurabe, setMikurabe] = useState(false), [marks, setMarks] = useState<boolean[]>([]), memo = useRef<Record<string, string>>({});
  const lastField = useRef<HTMLElement | null>(null), returnTo = useRef<HTMLElement | null>(null);
  const paperButton = useRef<HTMLButtonElement>(null), refocus = useRef(false);

  useLayoutEffect(() => {
    const draft = loadMoushitatesho(), held = draft ? null : heldInTab();
    setHasDraft(!!draft);
    setState(draft ?? held ?? emptyState());
    /* 「この端末に残さない」を選んだ人が、印刷の画面から戻ったとき。端末には何も無いので、タブに持っている分で続ける */
    if (held) { setNoSave(true); setStarted(true); setStep(8); }
    setPaperHidden(loadPaperHidden());
    /* /dougu/moushitatesho?mihon=1 で開いたら、はじめの画面を飛ばして見本を出す(はじめの HTML は同じ。切り替えはここ) */
    if (new URLSearchParams(window.location.search).get("mihon") === "1") { own.current = draft ?? held ?? emptyState(); setMihon(true); setState(mihonState()); setStarted(false); setStep(1); setPeriod(0); countStart({ mihon: true }); }
    setKata(kataOf(navigator));
    setHydrated(true);
    return forgetTabOnLeave;
  }, []);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1100px)"), on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  /* 「用紙をかくす」「用紙を出す」を押したあと、入れかわったほうのボタンにフォーカスを移す(キーボードの人が迷子にならないように) */
  useEffect(() => { if (refocus.current) { refocus.current = false; paperButton.current?.focus({ preventScroll: true }); } }, [paperHidden]);
  /* 計測(lib/moushitatesho-track.ts)。送るのは番号と種類だけ。入力した中身は、ここから先へ渡さない */
  const viewed = useRef(false);
  useEffect(() => {
    if (!kata || step > 0 || viewed.current) return;
    viewed.current = true;
    trackMoushitate("tool_iriguchi_view", { kata });
  }, [kata, step]);
  const stage = (step <= 3 ? step : step <= 7 ? 4 : 5) as StepNumber | 0;
  useEffect(() => { if (stage) trackStep(stage, mihon); }, [mihon, stage]);
  const countStart = (what: { mihon?: boolean; tsuzuki?: boolean }) => trackMoushitate("moushitate_start", { mihon: yesNo(!!what.mihon), tsuzuki: yesNo(!!what.tsuzuki) });
  /* 残せたら true(見本のときは、残さない) */
  const save = () => {
    if (mihon) return false;
    const saved = saveMoushitatesho({ ...state, moushitateDate: state.moushitateDate || today(), updatedAt: new Date().toISOString() });
    setSaveOk(saved);
    return saved;
  };
  useEffect(() => {
    if (!hydrated || !started || noSave || mihon) return;
    const timer = setTimeout(() => setSaveOk(saveMoushitatesho({ ...state, moushitateDate: state.moushitateDate || today(), updatedAt: new Date().toISOString() })), 500);
    return () => clearTimeout(timer);
  }, [hydrated, mihon, noSave, started, state]);

  const patch: Patch = (p) => setState((s) => ({ ...s, ...p }));
  const setWaku: SetWaku = (id, p) => patch({ waku: state.waku.map((w) => (w.id === id ? { ...w, ...p } : w)) });
  const last = Math.max(0, state.waku.length - 1), at = Math.min(period, last);
  const go = (n: number, p?: number) => { moved.current = true; setSpot(null); lastField.current = null; setStep(Math.max(0, Math.min(8, n))); setMikurabe(n >= 8); if (p !== undefined) setPeriod(p); };
  const next = () => (step === 3 && at < last ? go(3, at + 1) : go(step === 5 && !backSidesFor(state.seikyuuType).nintei ? 7 : step + 1, at));
  const back = () => (step === 8 && !mikurabe ? go(8) : step === 3 && at > 0 ? go(3, at - 1) : go(step === 7 && !backSidesFor(state.seikyuuType).nintei ? 5 : step - 1, at));

  /* 画面が変わったら、上から見せて、次へ進むボタンに合わせる(キーボードの人のため) */
  useLayoutEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
  });

  /* 「今日はここまで」で閉じた人は、その期間から続ける */
  const resume = () => { const s = state.shiori; countStart({ tsuzuki: true }); setStarted(true); setDeleted(false); if (s) patch({ shiori: undefined }); go(s ? s.step : 1, s ? s.period : 0); };
  const begin = () => { countStart({}); clearMoushitatesho(); forgetTab(); setState(emptyState()); setHasDraft(false); setDeleted(false); setStarted(true); go(1, 0); };
  const erase = () => { clearMoushitatesho(); forgetTab(); setState(emptyState()); setHasDraft(false); setStarted(false); setDeleted(true); go(0, 0); };
  /* 「消して、残さない」。それまでの下書きを消し、本当に消えたときだけ、これからも保存しないに切り替える */
  const leaveNothing = () => { clearMoushitatesho(); forgetTab(); forgetPaperHidden(); if (!hasStoredMoushitatesho()) setNoSave(true); };
  const keep = !mihon && !noSave && saveOk;
  /* 見本を開く。自動の保存を止め(started を倒す)、見本の内容を画面に入れる */
  const openMihon = () => { countStart({ mihon: true }); own.current = state; setMihon(true); setDeleted(false); setStarted(false); setState(mihonState()); go(1, 0); };
  /* 見本を閉じる。預けておいた中身に戻す(見本の内容・打ち直した分は捨てる)。URL の ?mihon=1 も外す */
  const leaveMihon = () => {
    setMihon(false); setState(own.current ?? emptyState()); own.current = null;
    if (window.location.search) window.history.replaceState(null, "", window.location.pathname);
  };
  const closeMihon = () => { leaveMihon(); go(0, 0); };
  /* 「自分の分を書きはじめる」。下書きがある人は「続きから」、無い人は「はじめる」と同じ */
  const writeOwn = () => { leaveMihon(); if (hasDraft) resume(); else begin(); };
  const focusRef = mainRef as Ref<never>;

  /* 触った入力欄を覚える(フォーカスと、ボタンの形の答えを押したとき) */
  const touch = (e: SyntheticEvent) => {
    const t = e.target as HTMLElement, key = t.closest<HTMLElement>("[data-lp]")?.dataset.lp;
    if (!key) return;
    if (e.type === "focus") lastField.current = t;
    if (key !== spot) setSpot(key);
  };
  const spotTarget = resolveTarget(spot, state);
  const openPaper: OpenPaper = (key, e) => {
    const t = resolveTarget(key, state) ?? spotTarget;
    /* 閉じたら、書いていた入力欄へ戻す。キーボードで開いたときは、開いたボタンへ戻す */
    returnTo.current = e.detail === 0 ? e.currentTarget : lastField.current ?? e.currentTarget;
    setZoom(t ? { ...t, framed: true } : { ...defaultTarget(step, at, state), framed: false });
  };
  const closePaper = () => { const el = returnTo.current; setZoom(null); if (el?.isConnected) el.focus({ preventScroll: true }); };
  /* 「この端末に残さない」を選んでいる間は、覚えない */
  const showPaper = (on: boolean) => { refocus.current = true; setPaperHidden(!on); if (!noSave && !mihon) savePaperHidden(!on); };
  const beside = wide && !paperHidden && step < 8;
  const panel = spotTarget ?? defaultTarget(step, at, state);

  /* 途中の保存。「中断する」は、書いたばかりの分も残してから、申請の流れへ行く。数えるのは、残せたときだけ */
  /* 「今日はここまで」。残せたことを確かめてから、はじめの画面(「前回の続きがあります」)へ戻る。残せなかったら、画面はそのまま */
  const kokomade = () => {
    const kept = { ...state, shiori: { step, period: at }, moushitateDate: state.moushitateDate || today(), updatedAt: new Date().toISOString() }, ok = saveMoushitatesho(kept);
    setSaveOk(ok);
    if (!ok) return;
    if (stage) trackMoushitate("moushitate_save", { shurui: "chudan", step: stage });
    setState(kept); setStarted(false); setHasDraft(true); go(0, 0);
  };
  const interrupt = () => { if (!noSave && save() && stage) trackMoushitate("moushitate_save", { shurui: "chudan", step: stage }); };

  /* はじめの画面の並び。端末ごとの入口は h1 のすぐ下、導入の文はその下へ動く。前からの下書きがある iPhone の人には、「続きから」を枠より先に見せる。
     置きかえる前は、CSS の order が同じ並びを作っている(moushitatesho.css)。key で、部品を作り直さずに動かす */
  const early0 = kata === null, narrow = kata === "iphone" || kata === "android";
  const parts = {
    app: early0 ? <Slot className="mt-iri-1" script={early.app} /> : kata === "iphone" ? <div className="mt-iri-1" data-yougo-skip><IphoneFrame /></div> : null,
    lead: early0 ? <Slot className="mt-iri-1" script={early.lead} /> : kata === "android" ? <div className="mt-iri-1" data-yougo-skip><AndroidLead /></div> : null,
    start: (
      <div className="mt-iri-2" data-yougo-skip>
        <Start kata={kata} note={early.note} hydrated={hydrated} hasDraft={hasDraft} deleted={deleted} state={state} onContinue={resume} onNew={() => { if (kata === "iphone" && !hasDraft) trackMoushitate("tool_browser_start", {}); begin(); }} />
        <p className="mt-mihon">
          <button type="button" className="mt-link" onClick={openMihon} suppressHydrationWarning>{narrow ? IRIGUCHI.mihon : "見本で試す"}</button>
          {!narrow && <span>架空の内容が入った状態で、画面を試せます。保存されません。</span>}
          {early0 && <script dangerouslySetInnerHTML={{ __html: nameButton(null, IRIGUCHI.mihon) }} />}
        </p>
      </div>
    ),
    pc: early0 ? <><Slot className="mt-iri-3" script={early.pc} /><script dangerouslySetInnerHTML={{ __html: SOROTTA }} /></> : kata === "android" ? <div className="mt-iri-3" data-yougo-skip><AndroidFrame copy={<CopyPageLink />} /></div> : null,
    intro: <div className="mt-iri-4">{intro}</div>,
    promise: (
      <ul className="kz-checks mt-promise">
        {["30分から。何日かに分けて大丈夫", "書いたものはこの端末に残ります", "AIを使うときだけ、その期間の答えを外部に送ります。それ以外は、書いた内容を送りません。"].map((t) => <li key={t}><Tick /><span>{t}</span></li>)}
      </ul>
    ),
  };
  const order: (keyof typeof parts)[] = !narrow ? ["app", "lead", "intro", "start", "pc", "promise"]
    : kata === "iphone" && hasDraft ? ["start", "app", "lead", "pc", "intro", "promise"]
    : ["app", "lead", "start", "pc", "intro", "promise"];

  return (
    <div className="kz kz-narrow mt" data-kata={narrow ? kata : undefined} suppressHydrationWarning>
      <Kakunin />
      {/* 書いている間は隠す。h1 だけは、読み上げのために残す(画面の題は h2。h1 はページに1つ) */}
      <div className={step > 0 ? "is-writing" : undefined}>
        {/* data-draft と、上の data-kata は、画面を描く前に付く(lib/moushitatesho-early.ts) */}
        <section className="kz-box kz-entry mt-start" suppressHydrationWarning>
          {top}
          {order.map((name) => <Fragment key={name}>{parts[name]}</Fragment>)}
        </section>
        {about}
      </div>

      {step > 0 && (
        <div className={beside ? "mt-step has-paper" : "mt-step"} data-yougo-skip key={`${step}-${step === 3 ? at : mikurabe ? "m" : 0}`} onFocus={touch} onClick={touch}>
          <Motion within=".mt-step" atokara />
          <div className="mt-progress">
            <div className="mt-progress-inner">
              <div className="mt-progress-text"><span>{STAGES[stage - 1]}</span><span>{stage} / {STAGES.length}</span></div>
              <div className="mt-progress-bar" role="progressbar" aria-label="進み具合" aria-valuemin={0} aria-valuemax={STAGES.length} aria-valuenow={stage}><i style={{ width: `${(stage / STAGES.length) * 100}%` }} /></div>
              {mihon
                ? <p role="status" className="mt-mihon-on"><span>見本を表示中です。保存されません</span><button type="button" className="mt-link" onClick={closeMihon}>見本を閉じる</button></p>
                : <p role="status">{keep ? "ここまでの内容は、この端末に残っています" : noSave ? "この端末では保存できません。閉じると消えます" : "この端末では保存できません。"}</p>}
            </div>
          </div>

          <LiveCtx.Provider value={{ wide, state, open: openPaper }}>
          <TasukeCtx.Provider value={{ mihon, memo: memo.current }}>
          <div className="mt-row">
          <section className="kz-box mt-screen">
            {step < 8 && (wide ? paperHidden : !HAS_CROP.includes(step)) && (
              <p className="mt-lp-tools no-print">
                {wide
                  ? <button type="button" ref={paperButton} className="mt-link" onClick={() => showPaper(true)}>用紙を出す</button>
                  : <button type="button" className="mt-link" onClick={(e) => openPaper(null, e)}>用紙ぜんたいを見る</button>}
              </p>
            )}
            {mihon && step === 1 && <p className="mt-note-box mt-mihon-note">これは架空の見本です。申立書は、ご自身のことを書く書類です。見本の文は写さないでください。</p>}
            {G ? <G.Gamen step={step} at={at} state={state} patch={patch} setWaku={setWaku} go={go} mihon={mihon} mikurabe={mikurabe} marks={marks} onMarks={setMarks} focusRef={focusRef} paper={paper} noSave={noSave}
                onKokomade={keep ? kokomade : undefined} onMikurabeEnd={() => { moved.current = true; setMikurabe(false); }} onOwn={writeOwn} onPrint={() => { if (!noSave) save(); }} onLeaveNothing={leaveNothing} onSaveAgain={() => setNoSave(false)}
                onExport={() => trackMoushitate("moushitate_save", { shurui: "file", step: 5 })} onImport={setState} onErase={erase} />
              : <Yomikomi failed={gamen.failed} again={gamen.load} />}
            {/* 前の版で、書いている間もずっと見えていた約束の文。残らないときは「残ります」と書かない */}
            <p className="mt-calm">{keep ? "入力内容はこの端末の中に残ります。AIを使うときだけ、その期間の答えを外部に送ります。それ以外は、書いた内容を送りません。" : "AIを使うときだけ、その期間の答えを外部に送ります。それ以外は、書いた内容を送りません。"}</p>
            {step === 8 && <p className="mt-quiet"><button type="button" className="mt-link is-muted" onClick={back}>戻る</button>{mihon ? <button type="button" className="mt-link is-muted" onClick={closeMihon}>見本を閉じる</button> : <Interrupt keep={keep} onLeave={interrupt} />}</p>}
          </section>
          {beside && (
            <aside className="mt-lp-panel no-print">
              <div className="mt-lp-head">
                <p className="mt-lp-cap"><b>用紙ではこう入ります</b><span>{sheetLabel(panel.sheet)}</span></p>
                <p className="mt-lp-links">
                  <button type="button" className="mt-link" onClick={(e) => openPaper(null, e)}>大きく見る</button>
                  <button type="button" ref={paperButton} className="mt-link is-muted" onClick={() => showPaper(false)}>用紙をかくす</button>
                </p>
              </div>
              {/* 目で見る補助。読み上げとキーボードには出さない(上の「大きく見る」だけ押せる) */}
              <div className="mt-lp-paper" aria-hidden="true" onClick={(e) => openPaper(null, e)}>
                <LiveView state={state} sheet={panel.sheet} region={{ x: 0, y: 0, w: paperOf(panel.sheet.kind).width, h: paperOf(panel.sheet.kind).height }} frame={spotTarget?.box} />
              </div>
            </aside>
          )}
          </div>
          </TasukeCtx.Provider>
          </LiveCtx.Provider>

          {step === 8 ? !mikurabe && G && <G.FromHere /> : (
            <div className="mt-bar">
              <div className="mt-bar-inner">
                <button type="button" className="kz-button kz-button-outline" onClick={back}>戻る</button>
                <button type="button" className="kz-button mt-next" ref={focusRef} onClick={next}>{step === 3 && at < last ? "次の期間へ" : "次へ"}</button>
              </div>
              <p>{mihon ? <button type="button" className="mt-link is-muted" onClick={closeMihon}>見本を閉じる</button> : <Interrupt keep={keep} onLeave={interrupt} />}</p>
            </div>
          )}
        </div>
      )}
      {zoom && step > 0 && <LiveZoom state={state} target={zoom} framed={zoom.framed} onClose={closePaper} />}
    </div>
  );
}

/* 「中断する」。書いたばかりの分も残してから、申請の流れへ行く */
function Interrupt({ keep, onLeave }: { keep: boolean; onLeave: () => void }) {
  return <Link className="mt-link is-muted" href="/shinsei" onClick={onLeave}>中断する{keep && "（続きから始められます）"}</Link>;
}

/* ---- はじめの画面の、はじめる・続きから ---- */
function Start({ kata, note, hydrated, hasDraft, deleted, state, onContinue, onNew }: { kata: Kata | null; note: string; hydrated: boolean; hasDraft: boolean; deleted: boolean; state: MoushitateshoState; onContinue: () => void; onNew: () => void }) {
  const [asking, setAsking] = useState(false);
  if (!hydrated || !hasDraft) {
    return (
      <>
        {deleted && <p className="mt-note-box" role="status">この端末の下書きを消しました。</p>}
        <div className={hydrated ? undefined : "is-wait"}><button type="button" className={`kz-button mt-wide ${rise(1, true).className}${kata === "iphone" ? " kz-button-outline" : ""}`} style={rise(1, true).style} onClick={onNew} suppressHydrationWarning>{kata === "iphone" ? IRIGUCHI.browser : "はじめる"}</button>
          {kata === null && <script dangerouslySetInnerHTML={{ __html: nameButton("iphone", IRIGUCHI.browser, true) }} />}
          {kata === null ? <Slot className="mt-iri-note" script={note} /> : kata === "iphone" && <div className="mt-iri-note"><BrowserNote /></div>}
        </div>
      </>
    );
  }
  /* key: 上の入れ物(is-wait)を使い回さない。使い回すと、「動きを減らす」の設定の人の画面で、枠の余白が1コマ遅れて付いて、下がずれる */
  return (
    <div key="resume" className={`mt-resume ${rise(1, true).className}`} style={rise(1, true).style}>
      <p className="mt-resume-title">前回の続きがあります</p>
      <p className="mt-resume-note">最終保存 {updated(state.updatedAt)} ・ {periodCount(state.waku.length)}</p>
      {!asking ? (
        <>
          <button type="button" className="kz-button mt-wide" onClick={onContinue}>続きから</button>
          <p className="mt-center"><button type="button" className="mt-link is-muted" onClick={() => setAsking(true)}>新しく始める</button></p>
        </>
      ) : (
        <div role="group" aria-label="新しく始める">
          <p className="mt-warn" role="status">前回の下書きは消えます。よろしいですか</p>
          <div className="mt-pair">
            <button type="button" className="kz-button kz-button-outline" onClick={() => setAsking(false)}>戻る</button>
            <button type="button" className="kz-button" onClick={onNew}>消して始める</button>
          </div>
        </div>
      )}
    </div>
  );
}
