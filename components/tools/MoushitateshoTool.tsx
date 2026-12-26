"use client";
/* /dougu/moushitatesho。画面は design/site-2026-12/ の MoushiStart・MoushiPeriods・MoushiWrite・MoushiPrint.html(2026-12-19 段階E-1)。
   手順は5つ(lib/moushitatesho-periods.ts の STAGES)。step は画面の番号で、4つめの手順だけ4画面ある。
     0 はじめ / 1 はじめの3つ / 2 期間に分ける / 3 期間ごとに書く / 4 いまの生活 / 5 1年6か月の頃も書くか / 6 その頃の生活 / 7 請求者 / 8 印刷
   - 保存の形(data/moushitatesho/types.ts の v3)は変えない。「この期間のひとこと」は、期間の文(waku.text)そのもの。
   - 入力した中身はこの端末の中だけ。どこにも送らない。計測(lib/moushitatesho-track.ts)に渡すのは、手順の番号と、押したボタンの種類だけ。alert と confirm は使わない。
   - 5年の注意・文字数の目安・印刷の前の確認は、知らせるだけ。どれも先に進むのを止めない。 */
import dynamic from "next/dynamic";
import Link from "next/link";
import { createContext, Fragment, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode, type Ref, type SyntheticEvent } from "react";
import { DAILY_ITEMS, DAILY_LEVELS_GENZAI, DAILY_LEVELS_NINTEI, REASON_OTHER_INDEX, TECHOU_KINDS, WORK_REASONS_GENZAI, WORK_REASONS_NINTEI, emptyBack, emptyState, emptyTechou, newWaku, ninteibiFrom, today, type BackSide, type MoushitateshoState, type Techou, type Waku } from "@/data/moushitatesho/types";
import { CONT_FRONT, MAIN_BACK, MAIN_FRONT, MAIN_FRONT_ROWS } from "@/data/moushitatesho/layout";
import { mihonState } from "@/data/moushitatesho/mihon";
import { clearMoushitatesho, forgetTab, forgetTabOnLeave, hasStoredMoushitatesho, heldInTab, holdInTab, loadMoushitatesho, normalize, saveMoushitatesho } from "@/lib/moushitatesho-storage";
import { isOver5Years, printChecks, splitPeriod, STAGES, thisMonth } from "@/lib/moushitatesho-periods";
import { hasNoNinteibi, within1Year } from "@/lib/onaji-hi";
import { SHIGOTO, SITE, zenbuIchi } from "@/data/moushitatesho/tasuke";
import { backSidesFor } from "@/lib/moushitatesho-sheets";
import { TEL_HINT, splitTel } from "@/lib/moushitatesho-tel";
import { Fold, rise, RowLink, Tick } from "@/components/kz/Parts";
import Kakunin from "@/components/Kakunin";
import CopyPageLink from "@/components/tools/CopyPageLink";
import { AndroidFrame, AndroidLead, BrowserNote, IphoneFrame, IRIGUCHI } from "@/components/tools/MoushitateshoIriguchi";
import { kataOf, type Kata } from "@/lib/iriguchi";
import { nameButton, SOROTTA } from "@/lib/moushitatesho-early";
import { trackMoushitate, trackStep, yesNo, type StepNumber } from "@/lib/moushitatesho-track";
import Motion from "@/components/kz/Motion";
import Capacity from "@/components/tools/MoushitateshoCapacity";
import AutoText from "@/components/tools/AutoText";
import { ChoushiTasuke, FubenTasuke, Fudan, KikanTasuke, Mikurabe, NichijouTasuke, Omoidasu, RiyuuTasuke, TasukeCtx, Zenbu } from "@/components/tools/MoushitateshoTasuke";
import { cropOf, defaultTarget, forgetPaperHidden, loadPaperHidden, paperOf, resolveTarget, savePaperHidden, sheetLabel, type LiveTarget } from "@/lib/moushitatesho-live";
import "./moushitatesho.css";

const SSR: MoushitateshoState = { version: 3, byoumei: "", hatsubyou: "", shoshin: "", ninteibi: "", waku: [], back: { nintei: emptyBack(), genzai: emptyBack() }, techou: null, techouList: [], seikyuusha: { name: "", address: "", tel: "" }, moushitateDate: "", daihitsu: null, seikyuuType: null, fontPt: 10.5, updatedAt: "" };
const PLAIN = ["ひとりでできる", "だいたいできるが、ときどき助言や手助けがいる", "助言や手助けがあればできる", "助言や手助けがあっても、できない・しない"] as const;
const QUESTIONS = ["着替えは、自分でできていますか", "顔を洗ったり、身だしなみを整えたりできますか", "トイレは、自分でできていますか", "お風呂には、自分で入れていますか", SITE.shokuji, "外へ出たり、散歩したりできていますか", "料理は、自分でできていますか", "洗濯は、自分でできていますか", "掃除は、自分でできていますか", "買い物は、自分でできていますか"] as const;
const PRINT_PATH = "/dougu/moushitatesho/insatsu";

/* 用紙のライブプレビュー(2026-12-23)。紙を描く部品は、「はじめる」「続きから」を押してから読み込む(はじめの表示を遅くしない)。
   入力欄には data-lp で名前を付け、lib/moushitatesho-live.ts が layout.ts のスロットから紙の場所を出す。
   - 幅1100以上: 右に用紙を固定。いま書いている欄を緑の枠で示す。「用紙をかくす」は、下書きとは別にこの端末に覚える。
   - 幅1100未満: 長い文を書く欄の下に、その欄の周りだけを切り出して置く(はじめから置いたまま。出したり消したりしない)。 */
const LiveView = dynamic(() => import("@/components/tools/MoushitateshoLive").then((m) => m.LiveView), { ssr: false });
const LiveZoom = dynamic(() => import("@/components/tools/MoushitateshoLive").then((m) => m.LiveZoom), { ssr: false });
type OpenPaper = (key: string | null, e: MouseEvent<HTMLElement>) => void;
const LiveCtx = createContext<{ wide: boolean; state: MoushitateshoState; open: OpenPaper } | null>(null);
/* 切り出しがある画面(期間ごとに書く・いまの生活・その頃の生活)。ほかの画面には、題の上に「用紙ぜんたいを見る」を置く */
const HAS_CROP = [3, 4, 6];

const month = (v: string) => (v ? `${v.slice(0, 4)}年${Number(v.slice(5, 7))}月` : "時期未入力");
const updated = (v: string) => { const d = new Date(v); return Number.isNaN(d.getTime()) ? "日付不明" : `${d.getMonth() + 1}月${d.getDate()}日`; };
const periodCount = (n: number) => (n < 10 ? `期間 ${n}つ` : `期間 ${n}`);

type Patch = (p: Partial<MoushitateshoState>) => void;
type SetWaku = (id: string, p: Partial<Waku>) => void;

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

  const resume = () => { countStart({ tsuzuki: true }); setStarted(true); setDeleted(false); go(1, 0); };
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
        {["30分から。何日かに分けて大丈夫", "書いたものはこの端末に残ります", "外部サーバーに送りません。"].map((t) => <li key={t}><Tick /><span>{t}</span></li>)}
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
          <Motion within=".mt-step" />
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
            {step === 1 ? <When state={state} patch={patch} />
              : step === 2 ? <Periods state={state} patch={patch} />
              : step === 3 ? <Period state={state} index={at} setWaku={setWaku} patch={patch} />
              : step === 4 ? <Life title={<>いまの生活のことを<wbr />教えてください</>} value={state.back.genzai} formal={DAILY_LEVELS_GENZAI} change={(v) => patch({ back: { ...state.back, genzai: v } })} state={state} patch={patch} notebook />
              : step === 5 ? <Retro state={state} patch={patch} />
              : step === 6 ? <Life title={<>初診日から1年6か月<wbr />たった頃<wbr />({recognition(state.shoshin)}ごろ)の<wbr />生活のこと</>} value={state.back.nintei} formal={DAILY_LEVELS_NINTEI} change={(v) => patch({ back: { ...state.back, nintei: v } })} state={state} patch={patch} />
              : step === 7 ? <Seikyuusha state={state} patch={patch} />
              : mikurabe ? <Mikurabe title={(text) => <Title>{text}</Title>} zenbu={allOne(state)} marks={marks} onMarks={setMarks} onNext={() => { moved.current = true; setMikurabe(false); }} buttonRef={focusRef} />
              : mihon ? <MihonFinish state={state} go={go} onOwn={writeOwn} buttonRef={focusRef} />
              : <Finish state={state} go={go} paper={paper} printRef={focusRef} onPrint={() => { if (!noSave) save(); }} noSave={noSave} onLeaveNothing={leaveNothing} onSaveAgain={() => setNoSave(false)} onExport={() => trackMoushitate("moushitate_save", { shurui: "file", step: 5 })} onImport={setState} onErase={erase} />}
            {/* 前の版で、書いている間もずっと見えていた約束の文。残らないときは「残ります」と書かない */}
            <p className="mt-calm">{keep ? "入力内容はこの端末の中にだけ残ります。送信しません。" : "外部サーバーに送りません。"}</p>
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

          {step === 8 ? !mikurabe && <FromHere /> : (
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

/* スマホ・タブレットで、長い文を書く欄の下に置く切り出し。押すと用紙全体が開く。
   高さは CSS(aspect-ratio)で先に空けておくので、紙の部品があとから届いても画面はずれない */
function Crop({ lp }: { lp: string }) {
  const live = useContext(LiveCtx), t = live && !live.wide ? resolveTarget(lp, live.state) : null;
  if (!live || !t) return null;
  const region = cropOf(t.box, t.sheet.kind);
  return (
    <div className="mt-lp-crop no-print">
      <p className="mt-lp-cap"><b>用紙ではこう入ります</b><span>{sheetLabel(t.sheet)}</span></p>
      <div className="mt-lp-window" aria-hidden="true" style={{ aspectRatio: `${region.w} / ${region.h}` }} onClick={(e) => live.open(lp, e)}>
        <LiveView state={live.state} sheet={t.sheet} region={region} frame={t.box} />
      </div>
      <p className="mt-lp-more"><button type="button" className="mt-link" onClick={(e) => live.open(lp, e)}>用紙ぜんたいを見る</button></p>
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

/* ---- 1. はじめの3つ ---- */
/* 発病日・初診日は年月日(記載要領)。日が分からないときは YYYY-MM で保存し、紙の日欄は空欄になる(§1-2)。 */
const hasDay = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v);
const monthPart = (v: string) => v.slice(0, 7);
function DateField({ label, help, value, onChange, lp }: { label: string; help: string; value: string; onChange: (v: string) => void; lp: string }) {
  /* 「日は分からない」は保存値の形(YYYY-MM)から復元する。空欄のときはチェックの状態を自前で持つ。 */
  const [unknown, setUnknown] = useState(!!value && !hasDay(value));
  useEffect(() => { if (value) setUnknown(!hasDay(value)); }, [value]);
  const toggle = (checked: boolean) => { setUnknown(checked); if (checked) onChange(value ? monthPart(value) : ""); else onChange(""); };
  return (
    <Card i={2} className="mt-datefield" lp={lp}>
      <Field label={label}>{unknown
        ? <input type="month" value={monthPart(value)} onChange={(e) => onChange(e.target.value)} />
        : <input type="date" value={hasDay(value) ? value : ""} onChange={(e) => onChange(e.target.value)} />}</Field>
      <Check checked={unknown} onChange={toggle}>日は分からない(年月だけ書く。紙の日欄は空欄になります)</Check>
      <p className="mt-calm">{help}</p>
    </Card>
  );
}

function When({ state, patch }: { state: MoushitateshoState; patch: Patch }) {
  return (
    <>
      <Title>まず、3つだけ教えてください</Title>
      <div className="mt-cards">
        <Card i={1}>
          <Field lp="f:byoumei" label="傷病名(診断書に書かれている名前)"><input value={state.byoumei} onChange={(e) => patch({ byoumei: e.target.value })} /></Field>
          <Capacity slot={MAIN_FRONT.byoumei} text={state.byoumei} fontPt={state.fontPt} />
          <p className="mt-calm">請求する病気やけがが複数あるときは、傷病ごとに用紙を分けます。ここでは1つ分を書きます。</p>
        </Card>
        <DateField lp="f:hatsubyou" label="発病日(自覚症状が現れた日)" help="先天性のものは、症状を自覚した日か、検査で異常が見つかった日。生来性の知的障害は出生日です。日が分からなければ、チェックを入れて年月だけで進めます。" value={state.hatsubyou} onChange={(v) => patch({ hatsubyou: v })} />
        <DateField lp="f:shoshin" label="初診日(その症状で初めて診療を受けた日)" help="受診状況等証明書の初診日と同じ日にします。生来性の知的障害は出生日です。日が分からなければ、チェックを入れて年月だけで進めます。" value={state.shoshin} onChange={(v) => patch({ shoshin: v, ninteibi: ninteibiFrom(v) })} />
      </div>
      <p className="mt-calm">思い出せないときは空欄のままで進めます。あとで直せます。</p>
    </>
  );
}

/* ---- 2. 期間に分ける ---- */
/* 1つの期間の文(waku.text)は、治療とようす + 【仕事のこと】の2つでできている。紙には、つなげた形で出る */
const SEP = "\n\n【仕事のこと】\n";
const splitText = (v: string) => (v.includes(SEP) ? v.split(SEP, 2) : [v, ""]);
const joinText = (care: string, work: string) => (work ? `${care}${SEP}${work}` : care);

function Periods({ state, patch }: { state: MoushitateshoState; patch: Patch }) {
  const { waku } = state;
  /* 「2つに分ける」「削除」のあとに、1回だけ元に戻せる。ほかの所を直したら消す(直した分まで戻さないため) */
  const [undo, setUndo] = useState<{ before: Waku[]; at: number; text: string } | null>(null);
  const [cannot, setCannot] = useState<{ id: string; text: string } | null>(null);
  const set = (next: Waku[]) => { setUndo(null); setCannot(null); patch({ waku: next }); };
  const edit = (id: string, p: Partial<Waku>) => set(waku.map((w) => (w.id === id ? { ...w, ...p } : w)));
  const split = (w: Waku, i: number) => {
    const two = splitPeriod(w);
    if (!two) { setUndo(null); setCannot({ id: w.id, text: w.from ? "1か月だけの期間は、分けられません。" : "「いつから」を入れると、分けられます。" }); return; }
    set([...waku.slice(0, i), ...two, ...waku.slice(i + 1)]);
    setUndo({ before: waku, at: i, text: "2つに分けました。月は、あとから直せます。" });
  };
  const remove = (i: number) => { set(waku.filter((_, k) => k !== i)); setUndo({ before: waku, at: Math.max(0, i - 1), text: "期間を1つ削除しました。" }); };
  return (
    <>
      <Title>発病から今までを、いくつかの期間に分けます</Title>
      <p className="mt-lead">区切りは「病院が変わった」「通わなくなった」「働き方が変わった」「暮らしが変わった」ところです。最初は大まかで大丈夫。</p>
      <Fold className="mt-example" title="例を見る" note="2015年4月〜2017年3月　A病院に通院。会社勤め、など">
        <ul>
          <li>2015年4月〜2017年3月　A病院に通院。会社勤め</li>
          <li>2017年4月〜2019年12月　通院を中断。退職して実家</li>
          <li>2020年1月〜現在　B病院に通院。就労支援に通う</li>
        </ul>
        <p>1つの期間は3〜5年が目安。長くなったら分けてください。あとから足したり分けたりできます。</p>
      </Fold>
      <ol className="mt-periods">
        {waku.map((w, i) => {
          const [care, work] = splitText(w.text), motion = rise(i + 1, true);
          return (
            <li key={w.id}>
              <span className="mt-line" aria-hidden="true"><b>{i + 1}</b></span>
              <div className={`mt-period ${motion.className}`} style={motion.style} role="group" aria-label={`期間 ${i + 1}`}>
                <div className="mt-from-to">
                  <Field lp={`p:${i}:from`} label="いつから"><input type="month" value={w.from} onChange={(e) => edit(w.id, { from: e.target.value })} /></Field>
                  <div data-lp={`p:${i}:to`}>
                    {w.to
                      ? <Field label="いつまで"><input type="month" value={w.to} onChange={(e) => edit(w.id, { to: e.target.value })} /></Field>
                      : <p className="mt-field"><span className="mt-label">いつまで</span><span className="mt-now">現在</span></p>}
                    <Check checked={!w.to} onChange={(on) => edit(w.id, { to: on ? "" : thisMonth() })}>現在</Check>
                  </div>
                </div>
                <Field lp={`p:${i}:body`} label="この期間のひとこと" note="あとで書き足せます"><AutoText className="mt-hitokoto" value={care} onChange={(v) => edit(w.id, { text: joinText(v, work) })} /></Field>
                {isOver5Years(w) && <p className="mt-warn" role="status">5年をこえています。1つの期間は3〜5年が目安です。</p>}
                {!!state.hatsubyou && !!w.from && w.from < monthPart(state.hatsubyou) && <p className="mt-calm">発病より前から始まっています。だいたいの月で構いません</p>}
                {!w.from && <p className="mt-calm">開始の月は空欄のままでも進めます</p>}
                {cannot?.id === w.id && <p className="mt-calm" role="status">{cannot.text}</p>}
                <p className="mt-links">
                  <button type="button" className="mt-link" onClick={() => split(w, i)}>この期間を2つに分ける</button>
                  {waku.length > 1 && <button type="button" className="mt-link is-muted" onClick={() => remove(i)}>削除</button>}
                </p>
                {undo?.at === i && <p className="mt-note-box" role="status">{undo.text}<button type="button" className="mt-link" onClick={() => set(undo.before)}>元に戻す</button></p>}
              </div>
            </li>
          );
        })}
      </ol>
      <div className="mt-pair">
        <button type="button" className="kz-button kz-button-outline" onClick={() => set([...waku, newWaku()])}>期間を追加する</button>
        <button type="button" className="kz-button kz-button-outline" onClick={() => set([...waku].sort((a, b) => a.from.localeCompare(b.from)))}>日付順に並べる</button>
      </div>
      <p className="mt-calm">6つ目からは続紙に載ります。</p>
    </>
  );
}

/* ---- 3. 期間ごとに書く ---- */
function Period({ state, index, setWaku, patch }: { state: MoushitateshoState; index: number; setWaku: SetWaku; patch: Patch }) {
  const w = state.waku[index];
  if (!w) return null;
  const [care, work] = splitText(w.text), last = index === state.waku.length - 1;
  const row = index < MAIN_FRONT_ROWS ? MAIN_FRONT.rows[index] : CONT_FRONT.rows[0];
  const setWork = (on: boolean) => {
    const next = state.waku.map((x) => (x.id === w.id ? { ...x, work: on } : x));
    /* 最後の期間は、裏面の「いま、働いていますか」にも写す */
    patch(last ? { waku: next, back: { ...state.back, genzai: { ...state.back.genzai, work: on } } } : { waku: next });
  };
  return (
    <>
      <p className="mt-kicker">期間 {index + 1} / {state.waku.length}</p>
      <Title>{month(w.from)}〜<wbr />{w.to ? month(w.to) : "現在"}のこと</Title>
      <div className="mt-cards">
        <Question lp={`p:${index}:jushin`} i={1} title="この期間、病院に行きましたか" choices={["行った", "行かなかった"]} selected={w.jushin ? 0 : 1} choose={(i) => setWaku(w.id, { jushin: i === 0, ...(i ? { kikan: "" } : {}) })}>
          {w.jushin && (
            <>
              <Field lp={`p:${index}:hospital`} label="病院の名前" note="分かる範囲で"><input placeholder="例：A病院" value={w.kikan} onChange={(e) => setWaku(w.id, { kikan: e.target.value })} /></Field>
              <Capacity slot={row.hospital} text={w.kikan} fontPt={state.fontPt} />
            </>
          )}
        </Question>
        <Question i={2} title="この期間、働いていましたか" choices={["働いていた", "働いていなかった"]} selected={pick(w.work)} choose={(i) => setWork(i === 0)}>
          {(w.work === true || !!work) && (
            <Field lp={`p:${index}:body`} label="仕事の内容と、つらかったこと・配慮してもらったこと"><AutoText value={work} onChange={(v) => setWaku(w.id, { text: joinText(care, v) })} /></Field>
          )}
        </Question>
        <Card i={3}>
          <Field lp={`p:${index}:body`} label="この期間のようす" note={w.jushin ? "どんな治療・どんな様子だったか" : "なぜ行かなかったか、その間どう過ごしていたか"}>
            <AutoText placeholder="いつ・どこで・何が・どれくらい、の順に短く書きます。" value={care} onChange={(v) => setWaku(w.id, { text: joinText(v, work) })} />
          </Field>
          <Crop lp={`p:${index}:body`} />
          <Capacity meter slot={row.body} text={w.text} fontPt={state.fontPt} hint="期間を分けて続紙へ送るか、文字を小さめ(9pt)にすると収まります。" />
          {!!work && <p className="mt-calm">「仕事の内容」の文も、同じ欄に入ります。</p>}
          <KikanTasuke key={w.id} id={w.id} jushin={w.jushin} care={care} work={work} onText={(c, v) => setWaku(w.id, { text: joinText(c, v) })} />
          <Omoidasu from={w.from} />
        </Card>
      </div>
    </>
  );
}

/* ---- 4. 働き方と、日常生活(いまの生活 → 1年6か月の頃も書くか → その頃の生活 → 請求者) ---- */
function Retro({ state, patch }: { state: MoushitateshoState; patch: Patch }) {
  /* 「1だけ」は、障害認定日から1年たっていない人にだけ出す(記載要領。1年以上離れているときは、1と2の両方を書く)。選んだあとに条件からはずれても、選んだものは見せておく */
  const only1 = state.seikyuuType === "honrai" || within1Year(state.ninteibi, today());
  const options = [["sokyuu", "書く"], ...(only1 ? [["honrai", SITE.honrai] as const] : []), ["jigojuushou", "書かない(いまの状態だけで請求する)"], [null, "あとで決める"]] as const;
  return (
    <>
      <Title>初診日から1年6か月<wbr />たった頃の状態も、<wbr />書きますか</Title>
      <p className="mt-lead">その頃の状態を書くと、その時点までさかのぼって請求できる場合があります(認定日請求)。<br />その頃の診断書も必要になります。分からなければ「あとで決める」で進めます。</p>
      <div className="mt-cards">
        <div className="mt-choices is-one" role="group" aria-label="初診日から1年6か月たった頃の状態も、書きますか">
          {options.map(([key, label]) => <button type="button" key={label} aria-pressed={state.seikyuuType === key} className="mt-choice" onClick={() => patch({ seikyuuType: key })}>{label}</button>)}
        </div>
        {state.seikyuuType === "honrai" && <p className="mt-calm" role="status">{SITE.honraiNote}</p>}
        {state.seikyuuType !== "jigojuushou" && (
          <Card i={1}>
            <Field lp="n:ninteibi" label="障害認定日(初診日から1年6か月たった日。ちがう日なら直してください)"><input type="date" value={state.ninteibi} onChange={(e) => patch({ ninteibi: e.target.value })} /></Field>
            <p className="mt-calm">様式の「1．障害認定日（　年　月　日）頃」に入ります。</p>
            {state.shoshin && !hasDay(state.shoshin) && <p className="mt-calm">初診日の日が分かってから入れてください。手で入れることもできます。</p>}
            {!state.ninteibi && hasNoNinteibi(state.shoshin) && <p className="mt-calm">1年6か月後の月に、初診日と同じ日がないため、日付を入れていません。何日になるかは、年金事務所で確かめられます。</p>}
          </Card>
        )}
      </div>
    </>
  );
}

function Work({ value, change, side, fontPt, reasons }: { value: BackSide; change: (v: BackSide) => void; side: 0 | 1; fontPt: number; reasons: readonly string[] }) {
  /* 様式の順番どおり(指示書 §1)。work は様式に無い。UI の分岐だけに使い、紙には出さない。 */
  const set = (p: Partial<BackSide>) => change({ ...value, ...p });
  const num = (v: string) => v.replace(/[^0-9]/g, "").slice(0, 2);
  const when = side === 0 ? "障害認定日" : "請求日", past = side === 0, slots = MAIN_BACK.sections[side];
  return (
    <Question i={1} title={past ? "その頃、働いていましたか" : "いま、働いていますか"} choices={past ? ["働いていた", "働いていなかった"] : ["働いている", "働いていない"]} selected={pick(value.work)} choose={(i) => set({ work: i === 0 })}>
      {value.work === true && (
        <>
          <Field lp={`b:${side}:job`} label="職種(仕事の内容)"><input value={value.job} onChange={(e) => set({ job: e.target.value })} /></Field>
          <Capacity slot={slots.job} text={value.job} fontPt={fontPt} />
          <Field lp={`b:${side}:commuteMethod`} label="通勤方法"><input value={value.commuteMethod} onChange={(e) => set({ commuteMethod: e.target.value })} /></Field>
          <Capacity slot={slots.commuteMethod} text={value.commuteMethod} fontPt={fontPt} />
          <p className="mt-calm mt-tasuke-note">{SHIGOTO.tsuukin}</p>
          <fieldset className="mt-nums"><legend>通勤時間(片道)</legend>
            <label data-lp={`b:${side}:commuteHours`}><input inputMode="numeric" value={value.commuteHours} onChange={(e) => set({ commuteHours: num(e.target.value) })} /><span>時間</span></label>
            <label data-lp={`b:${side}:commuteMinutes`}><input inputMode="numeric" value={value.commuteMinutes} onChange={(e) => set({ commuteMinutes: num(e.target.value) })} /><span>分</span></label>
          </fieldset>
          <fieldset className="mt-nums"><legend>出勤日数</legend>
            <label data-lp={`b:${side}:daysPrev`}><input inputMode="numeric" value={value.daysPrev} onChange={(e) => set({ daysPrev: num(e.target.value) })} /><span>{when}の前月</span></label>
            <label data-lp={`b:${side}:daysPrevPrev`}><input inputMode="numeric" value={value.daysPrevPrev} onChange={(e) => set({ daysPrevPrev: num(e.target.value) })} /><span>{when}の前々月</span></label>
          </fieldset>
          <p className="mt-calm mt-tasuke-note">{SHIGOTO.nissuu}</p>
          <Field lp={`b:${side}:cond`} label={past ? "仕事中や仕事が終わった時の身体の調子はどうでしたか" : "仕事中や仕事が終わった時の身体の調子はどうですか"}><AutoText className="is-short" value={value.cond} onChange={(v) => set({ cond: v })} /></Field>
          <Crop lp={`b:${side}:cond`} />
          <Capacity slot={slots.cond} text={value.cond} fontPt={fontPt} />
          <ChoushiTasuke side={side} text={value.cond} onText={(cond) => set({ cond })} slot={slots.cond} fontPt={fontPt} />
        </>
      )}
      {value.work === false && (
        <>
          <p className="mt-calm mt-tasuke-note">{SHIGOTO.kyuushoku}</p>
          <fieldset className="mt-reasons" data-lp={`b:${side}:reasons`}><legend>{past ? "働いていなかった理由(あてはまるものすべて)" : "働いていない理由(あてはまるものすべて)"}</legend>
            {reasons.map((r, i) => <Check key={r} checked={value.reasons.includes(i)} onChange={() => set({ reasons: value.reasons.includes(i) ? value.reasons.filter((x) => x !== i) : [...value.reasons, i].sort() })}>{r}</Check>)}
          </fieldset>
          <p className="mt-calm mt-tasuke-note">{SHIGOTO.riyuu}</p>
          {/* 「その理由」の欄より上に置く。押して「その他」にしるしが付いても、押したボタンの位置が動かない */}
          <RiyuuTasuke side={side} text={value.reasonsOther} slot={slots.reasonOther} fontPt={fontPt}
            onText={(reasonsOther) => set({ reasonsOther, reasons: value.reasons.includes(REASON_OTHER_INDEX) ? value.reasons : [...value.reasons, REASON_OTHER_INDEX].sort() })} />
          {value.reasons.includes(REASON_OTHER_INDEX) && (
            <>
              <Field lp={`b:${side}:reasonOther`} label="その理由"><input value={value.reasonsOther} onChange={(e) => set({ reasonsOther: e.target.value })} /></Field>
              <Capacity slot={slots.reasonOther} text={value.reasonsOther} fontPt={fontPt} />
            </>
          )}
        </>
      )}
    </Question>
  );
}

function Life({ title, value, formal, change, state, patch, notebook = false }: { title: ReactNode; value: BackSide; formal: readonly string[]; change: (v: BackSide) => void; state: MoushitateshoState; patch: Patch; notebook?: boolean }) {
  const side = notebook ? 1 : 0, slot = MAIN_BACK.sections[side].sonota;
  const setDaily = (i: number, level: 1 | 2 | 3 | 4) => change({ ...value, daily: { ...value.daily, [i]: level } });
  return (
    <>
      <Title>{title}</Title>
      <Fudan />
      <div className="mt-cards">
        <Work value={value} change={change} side={side} fontPt={state.fontPt} reasons={notebook ? WORK_REASONS_GENZAI : WORK_REASONS_NINTEI} />
        {DAILY_ITEMS.map((item, i) => (
          <Question key={item} lp={`b:${side}:daily${i}`} i={i + 2} title={QUESTIONS[i]} note={i === 4 ? SITE.shokujiNote : item} one name={`daily-${notebook ? "now" : "then"}-${i}`} choices={PLAIN} small={formal}
            selected={(value.daily[i] ?? 0) - 1} choose={(j) => setDaily(i, (j + 1) as 1 | 2 | 3 | 4)}>
            <NichijouTasuke i={i} side={side} words={formal} level={value.daily[i]} choose={(v) => setDaily(i, v)} sonota={value.sonota} onSonota={(v) => change({ ...value, sonota: v })} slot={slot} fontPt={state.fontPt} />
          </Question>
        ))}
        {zenbuIchi(value.daily) && <Zenbu />}
        <Card i={12}>
          <Field lp={`b:${side}:sonota`} label={notebook ? "そのほかに、日常生活で不便に感じていること" : "そのほかに、日常生活で不便に感じたこと"}><AutoText className="is-short" value={value.sonota} onChange={(v) => change({ ...value, sonota: v })} /></Field>
          <p className="mt-calm mt-tasuke-note">{SITE.fubenShita}</p>
          <Crop lp={`b:${side}:sonota`} />
          <Capacity slot={slot} text={value.sonota} fontPt={state.fontPt} />
          <FubenTasuke side={side} text={value.sonota} onText={(v) => change({ ...value, sonota: v })} slot={slot} fontPt={state.fontPt} />
        </Card>
        {notebook && (
          <Question lp="t:kofu" i={13} title="障害者手帳を持っていますか" choices={["持っている", "持っていない", "申請中"]} selected={state.techou === "ari" ? 0 : state.techou === "nashi" ? 1 : state.techou === "shinsei" ? 2 : -1}
            choose={(i) => patch({ techou: (["ari", "nashi", "shinsei"] as const)[i], techouList: i === 0 && state.techouList.length === 0 ? [emptyTechou()] : state.techouList })}>
            {state.techou === "ari" && <TechouFields state={state} patch={patch} />}
          </Question>
        )}
      </div>
    </>
  );
}

function TechouFields({ state, patch }: { state: MoushitateshoState; patch: Patch }) {
  const list = state.techouList.length ? state.techouList : [emptyTechou()];
  const set = (i: number, p: Partial<Techou>) => patch({ techouList: list.map((t, k) => (k === i ? { ...t, ...p } : t)) });
  return (
    <div className="mt-techou">
      {list.map((t, i) => (
        <fieldset key={i}><legend>{i === 0 ? "1冊目" : "2冊目"}</legend>
          <Choices lp={`t:${i}:kinds`} options={TECHOU_KINDS.map((k) => k.label)} selected={TECHOU_KINDS.findIndex((k) => k.key === t.shurui)} choose={(k) => set(i, { shurui: TECHOU_KINDS[k].key })} />
          {t.shurui === "ta" && (
            <>
              <Field lp={`t:${i}:otherName`} label="手帳の名前"><input value={t.taName} onChange={(e) => set(i, { taName: e.target.value })} /></Field>
              <Capacity slot={MAIN_BACK.techou[i].otherName} text={t.taName} fontPt={state.fontPt} />
            </>
          )}
          <Field lp={`t:${i}:date`} label="交付日"><input type="date" value={t.kofu} onChange={(e) => set(i, { kofu: e.target.value })} /></Field>
          <Field lp={`t:${i}:grade`} label="級"><input inputMode="numeric" value={t.tokyu} onChange={(e) => set(i, { tokyu: e.target.value.replace(/[^0-9]/g, "").slice(0, 1) })} /></Field>
          <Field lp={`t:${i}:shougaimei`} label="障害名"><input value={t.shougaimei} onChange={(e) => set(i, { shougaimei: e.target.value })} /></Field>
          <Capacity slot={MAIN_BACK.techou[i].shougaimei} text={t.shougaimei} fontPt={state.fontPt} />
        </fieldset>
      ))}
      {list.length < 2 && <button type="button" className="kz-button kz-button-outline" onClick={() => patch({ techouList: [...list, emptyTechou()] })}>2冊目を足す</button>}
    </div>
  );
}

function Seikyuusha({ state, patch }: { state: MoushitateshoState; patch: Patch }) {
  const S = state.seikyuusha, D = state.daihitsu, B = MAIN_BACK.moushitate, empty = { name: "", zokugara: "", tel: "" };
  const setS = (p: Partial<typeof S>) => patch({ seikyuusha: { ...S, ...p } });
  const setD = (p: Partial<typeof empty>) => patch({ daihitsu: { ...(D ?? empty), ...p } });
  const telNg = (v: string) => { const r = splitTel(v); return !r.ok && r.reason === "needsHyphen"; };
  return (
    <>
      <Title>最後に、請求者のことを</Title>
      <p className="mt-lead">様式の下に「上記のとおり相違ないことを申し立てます」の欄があります。記載要領は、請求者の現住所・氏名・電話番号を書くように案内しています。</p>
      <div className="mt-cards">
        <Card i={1}>
          <Field lp="m:name" label="氏名"><input value={S.name} onChange={(e) => setS({ name: e.target.value })} /></Field>
          <Capacity slot={B.name} text={S.name} fontPt={state.fontPt} />
          <Field lp="m:address" label="現住所"><input value={S.address} onChange={(e) => setS({ address: e.target.value })} /></Field>
          <Capacity slot={B.address} text={S.address} fontPt={state.fontPt} />
          <Field lp="m:tel" label="電話番号"><input inputMode="tel" placeholder="090-1234-5678" value={S.tel} onChange={(e) => setS({ tel: e.target.value })} /></Field>
          {telNg(S.tel) && <p className="mt-warn">{TEL_HINT}</p>}
          <Field lp="m:date" label="申立日"><input type="date" value={state.moushitateDate} onChange={(e) => patch({ moushitateDate: e.target.value })} /></Field>
        </Card>
        <Card i={2}>
          <fieldset className="mt-daihitsu"><legend>本人以外が書いた場合</legend>
            <Check checked={!!D} onChange={(on) => patch({ daihitsu: on ? empty : null })}>本人以外が書いた(代筆)</Check>
            {D && (
              <>
                <Field lp="m:daihitsuName" label="代筆者の氏名"><input value={D.name} onChange={(e) => setD({ name: e.target.value })} /></Field>
                <Capacity slot={B.daihitsuName} text={D.name} fontPt={state.fontPt} />
                <Field lp="m:daihitsuZokugara" label="請求者からみた続柄"><input value={D.zokugara} onChange={(e) => setD({ zokugara: e.target.value })} /></Field>
                <Capacity slot={B.daihitsuZokugara} text={D.zokugara} fontPt={state.fontPt} />
                <Field lp="m:daihitsuTel" label="代筆者の電話番号"><input inputMode="tel" placeholder="090-1234-5678" value={D.tel} onChange={(e) => setD({ tel: e.target.value })} /></Field>
                {telNg(D.tel) && <p className="mt-warn">{TEL_HINT}</p>}
              </>
            )}
          </fieldset>
        </Card>
      </div>
    </>
  );
}

/* ---- 5. 印刷する ---- */
function Finish({ state, go, paper, printRef, onPrint, noSave, onLeaveNothing, onSaveAgain, onExport, onImport, onErase }: { state: MoushitateshoState; go: (n: number, p?: number) => void; paper: ReactNode; printRef: Ref<never>; onPrint: () => void; noSave: boolean; onLeaveNothing: () => void; onSaveAgain: () => void; onExport: () => void; onImport: (v: MoushitateshoState) => void; onErase: () => void }) {
  const [asking, setAsking] = useState(false), [file, setFile] = useState<"" | "ok" | "ng">("");
  /* 「この端末に残さない」を選んで、まだ決めていない間。この間は、下書きはそのまま */
  const [leaving, setLeaving] = useState(false), leaveRef = useRef<HTMLDivElement>(null);
  const settle = (act?: () => void) => { act?.(); setLeaving(false); leaveRef.current?.querySelector("input")?.focus(); };
  const exportJson = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }));
    a.download = "moushitatesho-data.json"; a.click(); URL.revokeObjectURL(a.href);
    onExport();
  };
  const importJson = (f: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      let v: MoushitateshoState | null = null;
      try { v = normalize(JSON.parse(String(reader.result))); } catch { v = null; }
      if (v) onImport(v);
      setFile(v ? "ok" : "ng");
    };
    reader.readAsText(f);
  };
  return (
    <>
      <Title>印刷</Title>
      <p className="mt-lead">入力した内容を、公式の位置に重ねて印刷します。空欄はそのまま手書きできます。</p>
      <Card i={1} className="mt-done">
        <p className="mt-done-title">書けたところ</p>
        <ul>
          {printChecks(state).map((c) => (
            <li key={c.step}>{c.ok ? <Tick /> : <b aria-hidden="true">!</b>}<span>{c.text}{!c.ok && <button type="button" className="mt-link" onClick={() => go(c.step, c.period)}>書く</button>}</span></li>
          ))}
        </ul>
      </Card>
      <Link ref={printRef} className={`kz-button mt-print-open ${rise(2, true).className}`} style={rise(2, true).style} href={PRINT_PATH}
        onClick={() => { onPrint(); holdInTab(state); }}>印刷プレビューを開く</Link>
      <p className="mt-calm">提出する前に、同じものをもう1部印刷して手元に残してください。</p>
      <div className="mt-folds">
        <Fold title="A4で印刷する・A3で印刷する">{paper}</Fold>
        <Fold title="保存について" note="ファイルに書き出す・読み込む・この端末の下書きを消す" className="mt-storage">
          <button type="button" className="kz-button kz-button-outline" onClick={exportJson}>下書きをファイルに書き出す(別の端末に持っていく)</button>
          <label className="kz-button kz-button-outline mt-file">ファイルから読み込む<input type="file" accept="application/json" onChange={(e) => { const f = e.target.files?.[0]; if (f) importJson(f); e.target.value = ""; }} /></label>
          {file && <p className={file === "ok" ? "mt-note-box" : "mt-warn"} role="status">{file === "ok" ? "ファイルから読み込みました。" : "このファイルは読み込めませんでした"}</p>}
          <div ref={leaveRef}>
            <Check checked={noSave || leaving} onChange={(v) => (noSave ? onSaveAgain() : setLeaving(v))}>共用のパソコンなので、この端末に残さない</Check>
            {leaving && (
              <div className="mt-leave" role="group" aria-label="共用のパソコンなので、この端末に残さない">
                <p className="mt-warn" role="status">これまでに保存した下書きも、この端末から消します。消すと元に戻せません。</p>
                <div>
                  <button type="button" className="kz-button kz-button-outline" onClick={exportJson}>ファイルに保存する</button>
                  <button type="button" className="kz-button" onClick={() => settle(onLeaveNothing)}>消して、残さない</button>
                  <button type="button" className="kz-button kz-button-outline" onClick={() => settle()}>やめる</button>
                </div>
              </div>
            )}
          </div>
          {!asking
            ? <button type="button" className="kz-button kz-button-outline" onClick={() => setAsking(true)}>この端末の下書きを消す</button>
            : (
              <div role="group" aria-label="この端末の下書きを消す">
                <p className="mt-calm">この端末の下書きを消す</p>
                <div className="mt-pair">
                  <button type="button" className="kz-button kz-button-outline" onClick={() => setAsking(false)}>戻る</button>
                  <button type="button" className="kz-button" onClick={onErase}>消す</button>
                </div>
              </div>
            )}
        </Fold>
      </div>
    </>
  );
}

/* 見本の表示中の、印刷の画面。印刷プレビュー・ファイルの書き出し・読み込み・保存の設定は出さない */
function MihonFinish({ state, go, onOwn, buttonRef }: { state: MoushitateshoState; go: (n: number, p?: number) => void; onOwn: () => void; buttonRef: Ref<never> }) {
  return (
    <>
      <Title>印刷</Title>
      <Card i={1} className="mt-done">
        <p className="mt-done-title">書けたところ</p>
        <ul>
          {/* 請求者の欄(手順7)の行は出さない。見本では空が正しい */}
          {printChecks(state).filter((c) => c.step !== 7).map((c) => (
            <li key={c.step}>{c.ok ? <Tick /> : <b aria-hidden="true">!</b>}<span>{c.text}{!c.ok && <button type="button" className="mt-link" onClick={() => go(c.step, c.period)}>書く</button>}</span></li>
          ))}
        </ul>
      </Card>
      <p className="mt-note-box mt-mihon-note">見本は印刷できません。ご自身の内容を書くと、ここから印刷できます。</p>
      <button type="button" ref={buttonRef} className={`kz-button mt-wide mt-print-open ${rise(2, true).className}`} style={rise(2, true).style} onClick={onOwn}>自分の分を書きはじめる</button>
    </>
  );
}

function FromHere() {
  return (
    <section className="kz-band">
      <div className="kz-box mt-here">
        <h2 className={`kz-h2-plain ${rise(0, true).className}`}>ここからできること</h2>
        <div className="kz-stack">
          <RowLink i={1} now href="/dougu/madoguchi" title="どこに出せばいい？" note="管轄の年金事務所と、予約のしかた" />
          <RowLink i={2} now href="/dougu/shorui" title="何をそろえればいい？" note="自分の場合に要る書類だけを一覧に" />
          <RowLink i={3} now href="/app" title="スマホでは、アプリで書けます" />
        </div>
      </div>
    </section>
  );
}

/* 用紙に出る区画のどれかで、10項目が全部1番目の選択肢か */
const allOne = (s: MoushitateshoState) => { const on = backSidesFor(s.seikyuuType); return (on.nintei && zenbuIchi(s.back.nintei.daily)) || (on.genzai && zenbuIchi(s.back.genzai.daily)); };

/* ---- 小さな部品 ---- */
const pick = (v: boolean | null) => (v === true ? 0 : v === false ? 1 : -1);

function Title({ children }: { children: ReactNode }) {
  return <h2 className={`mt-title ${rise(0, true).className}`}>{children}</h2>;
}

function Card({ children, i, className = "", lp }: { children: ReactNode; i: number; className?: string; lp?: string }) {
  const motion = rise(i, true);
  return <div className={`mt-card ${className} ${motion.className}`} style={motion.style} data-lp={lp}>{children}</div>;
}

function Field({ label, note, children, lp }: { label: string; note?: string; children: ReactNode; lp?: string }) {
  return <label className="mt-field" data-lp={lp}><span className="mt-label">{label}{note && <small>{note}</small>}</span>{children}</label>;
}

function Check({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return <label className="mt-check"><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} /><span>{children}</span></label>;
}

/* 答えのボタン(高さ56・選ぶと緑)。one は1列 */
function Choices({ options, small, selected, choose, one = false, name, lp }: { options: readonly string[]; small?: readonly string[]; selected: number; choose: (i: number) => void; one?: boolean; name?: string; lp?: string }) {
  const auto = useId();
  return (
    <div className={one ? "mt-choices is-one" : "mt-choices"} data-lp={lp}>
      {options.map((x, i) => (
        <label key={x} className={selected === i ? "is-on" : undefined}>
          <input type="radio" name={name ?? auto} checked={selected === i} onChange={() => choose(i)} />
          <span className="mt-choice">{x}{small && <small>{small[i]}</small>}</span>
        </label>
      ))}
    </div>
  );
}

function Question({ title, note, choices, small, selected, choose, i, one, name, lp, children }: { title: string; note?: string; choices: readonly string[]; small?: readonly string[]; selected: number; choose: (i: number) => void; i: number; one?: boolean; name?: string; lp?: string; children?: ReactNode }) {
  const motion = rise(i, true);
  return (
    <fieldset className={`mt-card mt-q ${motion.className}`} style={motion.style}>
      <legend>{title}{note && <small>{note}</small>}</legend>
      <Choices options={choices} small={small} selected={selected} choose={choose} one={one} name={name} lp={lp} />
      {children}
    </fieldset>
  );
}

function recognition(v: string) {
  if (!v) return "時期未入力";
  const d = new Date(`${v.slice(0, 7)}-01T00:00:00`);
  d.setMonth(d.getMonth() + 18);
  return `${d.getFullYear()}年${d.getMonth() + 1}月`;
}
