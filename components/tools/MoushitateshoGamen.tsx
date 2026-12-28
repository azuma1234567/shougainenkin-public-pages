"use client";
/* 申立書の道具の、書きはじめたあとの画面(手順1〜5)。MoushitateshoTool.tsx から分けた(2026-12-28)。中身は前のまま。
   はじめの画面には要らないので、ページが開き終わってから読む(MoushitateshoTool.tsx の useGamen)。 */
import dynamic from "next/dynamic";
import Link from "next/link";
import { useContext, useEffect, useRef, useState, type ReactNode, type Ref } from "react";
import { DAILY_ITEMS, DAILY_LEVELS_GENZAI, DAILY_LEVELS_NINTEI, REASON_OTHER_INDEX, TECHOU_KINDS, WORK_REASONS_GENZAI, WORK_REASONS_NINTEI, emptyTechou, ninteibiFrom, today, type BackSide, type Kakikata, type MoushitateshoState, type Techou, type Waku } from "@/data/moushitatesho/types";
import { CONT_FRONT, MAIN_BACK, MAIN_FRONT, MAIN_FRONT_ROWS } from "@/data/moushitatesho/layout";
import { holdInTab, normalize } from "@/lib/moushitatesho-storage";
import { printChecks } from "@/lib/moushitatesho-periods";
import { hasNoNinteibi, within1Year } from "@/lib/onaji-hi";
import { SHIGOTO, SITE, zenbuIchi } from "@/data/moushitatesho/tasuke";
import { backSidesFor } from "@/lib/moushitatesho-sheets";
import { TEL_HINT, splitTel } from "@/lib/moushitatesho-tel";
import { Fold, rise, RowLink, Tick } from "@/components/kz/Parts";
import { trackKakikata, trackMoushitate } from "@/lib/moushitatesho-track";
import Capacity from "@/components/tools/MoushitateshoCapacity";
import AutoText from "@/components/tools/AutoText";
import Byouin from "@/components/tools/MoushitateshoByouin";
import Shitsumon, { KAKU } from "@/components/tools/MoushitateshoShitsumon";
import { Card, Check, Choices, Field, Question, Title, useAtokara } from "@/components/tools/MoushitateshoParts";
import { LiveCtx } from "@/components/tools/MoushitateshoLiveCtx";
import { bashoName, monthName, owariName } from "@/lib/moushitatesho-byouin";
import { hasKotae } from "@/data/moushitatesho/shitsumon";
import { TasukeCtx } from "@/components/tools/MoushitateshoTasukeCtx";
import { ChoushiTasuke, FubenTasuke, Fudan, Mikurabe, NichijouTasuke, Omoidasu, RiyuuTasuke, Zenbu } from "@/components/tools/MoushitateshoTasuke";
import { cropOf, resolveTarget, sheetLabel } from "@/lib/moushitatesho-live";

/* 紙を描く部品は、「はじめる」「続きから」を押してから読む */
const LiveView = dynamic(() => import("@/components/tools/MoushitateshoLive").then((m) => m.LiveView), { ssr: false });

const PLAIN = ["ひとりでできる", "だいたいできるが、ときどき助言や手助けがいる", "助言や手助けがあればできる", "助言や手助けがあっても、できない・しない"] as const;
const QUESTIONS = ["着替えは、自分でできていますか", "顔を洗ったり、身だしなみを整えたりできますか", "トイレは、自分でできていますか", "お風呂には、自分で入れていますか", SITE.shokuji, "外へ出たり、散歩したりできていますか", "料理は、自分でできていますか", "洗濯は、自分でできていますか", "掃除は、自分でできていますか", "買い物は、自分でできていますか"] as const;
const PRINT_PATH = "/dougu/moushitatesho/insatsu";

export type Patch = (p: Partial<MoushitateshoState>) => void;
export type SetWaku = (id: string, p: Partial<Waku>) => void;

export function Gamen({ step, at, state, patch, setWaku, go, mihon, mikurabe, marks, onMarks, focusRef, paper, noSave, onKokomade, onMikurabeEnd, onOwn, onPrint, onLeaveNothing, onSaveAgain, onExport, onImport, onErase }: {
  step: number; at: number; state: MoushitateshoState; patch: Patch; setWaku: SetWaku; go: (n: number, p?: number) => void; mihon: boolean; mikurabe: boolean; marks: boolean[]; onMarks: (v: boolean[]) => void; focusRef: Ref<never>; paper: ReactNode; noSave: boolean;
  onKokomade?: () => void; onMikurabeEnd: () => void; onOwn: () => void; onPrint: () => void; onLeaveNothing: () => void; onSaveAgain: () => void; onExport: () => void; onImport: (s: MoushitateshoState) => void; onErase: () => void;
}) {
  return (
    step === 1 ? <When state={state} patch={patch} />
              : step === 2 ? <Byouin state={state} patch={patch} />
              : step === 3 ? <Period state={state} index={at} setWaku={setWaku} patch={patch} toByouin={() => go(2)} onKokomade={onKokomade} />
              : step === 4 ? <Life title={<>いまの生活のことを<wbr />教えてください</>} value={state.back.genzai} formal={DAILY_LEVELS_GENZAI} change={(v) => patch({ back: { ...state.back, genzai: v } })} state={state} patch={patch} notebook />
              : step === 5 ? <Retro state={state} patch={patch} />
              : step === 6 ? <Life title={<>初診日から1年6か月<wbr />たった頃<wbr />({recognition(state.shoshin)}ごろ)の<wbr />生活のこと</>} value={state.back.nintei} formal={DAILY_LEVELS_NINTEI} change={(v) => patch({ back: { ...state.back, nintei: v } })} state={state} patch={patch} />
              : step === 7 ? <Seikyuusha state={state} patch={patch} />
              : mikurabe ? <Mikurabe title={(text) => <Title>{text}</Title>} zenbu={allOne(state)} marks={marks} onMarks={onMarks} onNext={onMikurabeEnd} buttonRef={focusRef} />
              : mihon ? <MihonFinish state={state} go={go} onOwn={onOwn} buttonRef={focusRef} />
              : <Finish state={state} go={go} paper={paper} printRef={focusRef} onPrint={onPrint} noSave={noSave} onLeaveNothing={onLeaveNothing} onSaveAgain={onSaveAgain} onExport={onExport} onImport={onImport} onErase={onErase} />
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

/* ---- 2. かかった病院を入れて、期間に分ける(components/tools/MoushitateshoByouin.tsx) ---- */
/* ---- 3. 期間ごとに書く ---- */
/* 「質問に答えて書く」と「自分で書く」を、上で切りかえる(2026-12-28)。
   はじめに出すのは、選んだほう → 答えずに書いた文があれば「自分で書く」(前の画面で書いた下書き) → 前の期間で選んだほう → 質問 */
const kakikataOf = (w: Waku, state: MoushitateshoState): Kakikata => w.kakikata ?? (w.text.trim() && !hasKotae(w) && !w.kouho ? "jibun" : state.kakikata ?? "shitsumon");

function Period({ state, index, setWaku, patch, toByouin, onKokomade }: { state: MoushitateshoState; index: number; setWaku: SetWaku; patch: Patch; toByouin: () => void; onKokomade?: () => void }) {
  /* はじめの形は、この期間を開いたときに1回だけ決める(書いた文を全部消したときに、画面が入れかわらないように) */
  const w = state.waku[index], { mihon } = useContext(TasukeCtx), [first] = useState(() => (w ? kakikataOf(w, state) : "shitsumon")), kakikata = w?.kakikata ?? first;
  useEffect(() => { if (!mihon) trackKakikata(kakikata); }, [kakikata, mihon]);
  if (!w) return null;
  const row = index < MAIN_FRONT_ROWS ? MAIN_FRONT.rows[index] : CONT_FRONT.rows[0];
  const choose = (v: Kakikata) => patch({ kakikata: v, waku: state.waku.map((x) => (x.id === w.id ? { ...x, kakikata: v } : x)) });
  return (
    <>
      <p className="mt-kicker">期間 {index + 1} / {state.waku.length}</p>
      <Title>{monthName(w.from)}〜<wbr />{owariName(w)}のこと</Title>
      <p className="mt-basho-now">{bashoName(w)}<button type="button" className="mt-link" onClick={toByouin}>病院や月を直す</button></p>
      <div className="mt-kakikata" role="group" aria-label="書き方">
        {(["shitsumon", "jibun"] as const).map((v) => <button type="button" key={v} aria-pressed={kakikata === v} onClick={() => choose(v)}>{KAKU[v]}</button>)}
      </div>
      {kakikata === "shitsumon"
        ? <Shitsumon w={w} byoumei={state.byoumei} mihon={mihon} index={index} setWaku={setWaku} slot={row.body} fontPt={state.fontPt} crop={<Crop lp={`p:${index}:body`} />} onJibun={() => choose("jibun")} onKokomade={onKokomade}
            onIreta={() => { if (!mihon) trackMoushitate("moushitate_bun", { basho: "kikan", ireta: "true" }); }} />
        : <Jibun state={state} index={index} w={w} setWaku={setWaku} patch={patch} />}
    </>
  );
}

/* 1つの期間の文(waku.text)は、治療とようす + 【仕事のこと】の2つでできていることがある。紙には、つなげた形で出る */
const SEP = "\n\n【仕事のこと】\n";
const splitText = (v: string) => (v.includes(SEP) ? v.split(SEP, 2) : [v, ""]);
const joinText = (care: string, work: string) => (work ? `${care}${SEP}${work}` : care);

/* 「自分で書く」。2026-12-19 からの画面のまま */
function Jibun({ state, index, w, setWaku, patch }: { state: MoushitateshoState; index: number; w: Waku; setWaku: SetWaku; patch: Patch }) {
  const [care, work] = splitText(w.text), last = index === state.waku.length - 1;
  const row = index < MAIN_FRONT_ROWS ? MAIN_FRONT.rows[index] : CONT_FRONT.rows[0];
  const setWork = (on: boolean) => {
    const next = state.waku.map((x) => (x.id === w.id ? { ...x, work: on } : x));
    /* 最後の期間は、裏面の「いま、働いていますか」にも写す */
    patch(last ? { waku: next, back: { ...state.back, genzai: { ...state.back.genzai, work: on } } } : { waku: next });
  };
  return (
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
        <Omoidasu from={w.from} />
      </Card>
    </div>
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
  const all = useAtokara(), side = notebook ? 1 : 0, slot = MAIN_BACK.sections[side].sonota;
  const setDaily = (i: number, level: 1 | 2 | 3 | 4) => change({ ...value, daily: { ...value.daily, [i]: level } });
  return (
    <>
      <Title>{title}</Title>
      <Fudan />
      <div className="mt-cards">
        <Work value={value} change={change} side={side} fontPt={state.fontPt} reasons={notebook ? WORK_REASONS_GENZAI : WORK_REASONS_NINTEI} />
        {all && <>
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
        </>}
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

export function FromHere() {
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

function recognition(v: string) {
  if (!v) return "時期未入力";
  const d = new Date(`${v.slice(0, 7)}-01T00:00:00`);
  d.setMonth(d.getMonth() + 18);
  return `${d.getFullYear()}年${d.getMonth() + 1}月`;
}
