/* 入力画面のライブプレビュー(2026-12-23)。入力欄と、用紙のどの紙・どの場所かの対応だけを持つ。
   場所は data/moushitatesho/layout.ts のスロット(Capacity に渡しているものと同じ)から採る。ここに新しい座標は書かない。
   入力はどこにも送らない。保存の形(v3)にも足さない。 */
import {
  CONT_BACK, CONT_FRONT, MAIN_BACK, MAIN_FRONT, PAPER, TEXT_LINE_HEIGHT,
  type CircleSlot, type DateRow, type DigitsSlot, type PeriodRow, type TelSlot, type TextSlot,
} from "@/data/moushitatesho/layout";
import type { MoushitateshoState, Waku } from "@/data/moushitatesho/types";
import { planSheets, type ContSheet } from "@/lib/moushitatesho-sheets";

/* components/tools/MoushitateshoSheet.tsx の SheetKind と同じ4つ */
export type LiveKind = "main-front" | "main-back" | "cont-front" | "cont-back";
/* cont は続紙の番号(1〜)。本紙は 0 */
export type LiveSheet = { kind: LiveKind; cont: number };
export type Box = { x: number; y: number; w: number; h: number };
export type LiveTarget = { sheet: LiveSheet; box: Box };

export const PX_PER_MM = 96 / 25.4;
export const paperOf = (kind: LiveKind) => (kind.startsWith("main") ? PAPER.main : PAPER.cont);
export const sheetLabel = (s: LiveSheet) => `${s.cont ? `続紙${s.cont}` : "本紙"}・${s.kind.endsWith("front") ? "表" : "裏"}`;
export const sameSheet = (a: LiveSheet, b: LiveSheet) => a.kind === b.kind && a.cont === b.cont;

const MAIN_F: LiveSheet = { kind: "main-front", cont: 0 }, MAIN_B: LiveSheet = { kind: "main-back", cont: 0 };

/* ---- スロットの場所(mm) ---- */
const ofText = (s: TextSlot): Box => ({ x: s.x, y: s.y, w: s.w, h: s.h });
const ofDigits = (s: DigitsSlot): Box => { const h = (s.pt * 25.4 / 72) * TEXT_LINE_HEIGHT; return { x: s.cx - s.w / 2, y: s.cy - h / 2, w: s.w, h }; };
const ofCircle = (s: CircleSlot): Box => ({ x: s.cx - s.rx, y: s.cy - s.ry, w: s.rx * 2, h: s.ry * 2 });
const union = (boxes: Box[]): Box => {
  const x = Math.min(...boxes.map((b) => b.x)), y = Math.min(...boxes.map((b) => b.y));
  return { x, y, w: Math.max(...boxes.map((b) => b.x + b.w)) - x, h: Math.max(...boxes.map((b) => b.y + b.h)) - y };
};
const ofTel = (s: TelSlot) => union(s.segments.map(ofText));
const ofDate = (r: DateRow) => union([ofCircle(r.gengou.showa), ofCircle(r.gengou.heisei), ofCircle(r.gengou.reiwa), ofDigits(r.year), ofDigits(r.month), ofDigits(r.day)]);
const ofRow = (r: PeriodRow) => union([ofDate(r.from), ofText(r.hospital), ofText(r.body)]);

/* その期間が載る紙と行(planSheets の分け方のとおり) */
export function rowAt(waku: Waku[], i: number): { sheet: LiveSheet; row: PeriodRow } | null {
  const w = waku[i], plan = planSheets(waku);
  if (!w) return null;
  const m = plan.main.indexOf(w);
  if (m >= 0) return { sheet: MAIN_F, row: MAIN_FRONT.rows[m] };
  for (const c of plan.conts) {
    const f = c.front.indexOf(w), b = c.back.indexOf(w);
    if (f >= 0) return { sheet: { kind: "cont-front", cont: c.index }, row: CONT_FRONT.rows[f] };
    if (b >= 0) return { sheet: { kind: "cont-back", cont: c.index }, row: CONT_BACK.rows[b] };
  }
  return null;
}
export const contOf = (waku: Waku[], sheet: LiveSheet): ContSheet | undefined => planSheets(waku).conts.find((c) => c.index === sheet.cont);

/* ---- 入力欄の名前(data-lp)から、紙の場所へ ----
   f:傷病名など / p:期間の番号:欄 / b:裏の区画(0=認定日頃, 1=現在):欄 / t:手帳 / n:認定日 / m:請求者 */
export function resolveTarget(key: string | null, state: MoushitateshoState): LiveTarget | null {
  if (!key) return null;
  const [group, a, b] = key.split(":");
  if (group === "f") {
    const box = a === "byoumei" ? ofText(MAIN_FRONT.byoumei) : a === "hatsubyou" ? ofDate(MAIN_FRONT.hatsubyou) : a === "shoshin" ? ofDate(MAIN_FRONT.shoshin) : null;
    return box && { sheet: MAIN_F, box };
  }
  if (group === "p") {
    const at = rowAt(state.waku, Number(a)), w = state.waku[Number(a)];
    if (!at || !w) return null;
    const r = at.row;
    const box = b === "from" ? ofDate(r.from) : b === "to" ? ofDate(r.to) : b === "hospital" ? ofText(r.hospital) : b === "body" ? ofText(r.body)
      : b === "jushin" ? ofCircle(w.jushin ? r.jushinAri : r.jushinNashi) : ofRow(r);
    return { sheet: at.sheet, box };
  }
  if (group === "b") {
    const s = a === "0" ? 0 : 1, L = MAIN_BACK.sections[s], side = s === 0 ? state.back.nintei : state.back.genzai;
    let box: Box | null = null;
    if (b === "job") box = ofText(L.job);
    else if (b === "commuteMethod") box = ofText(L.commuteMethod);
    else if (b === "commuteHours") box = ofDigits(L.commuteHours);
    else if (b === "commuteMinutes") box = ofDigits(L.commuteMinutes);
    else if (b === "daysPrev") box = ofDigits(L.daysPrev);
    else if (b === "daysPrevPrev") box = ofDigits(L.daysPrevPrev);
    else if (b === "cond") box = ofText(L.cond);
    else if (b === "reasons") box = union(L.reasons.map(ofCircle));
    else if (b === "reasonOther") box = ofText(L.reasonOther);
    else if (b === "sonota") box = ofText(L.sonota);
    else if (b?.startsWith("daily")) {
      const i = Number(b.slice(5)), level = side.daily[i], cells = L.daily[Math.floor(i / 2)]?.slice((i % 2) * 4, (i % 2) * 4 + 4);
      if (cells?.length) box = level ? ofCircle(cells[level - 1]) : union(cells.map(ofCircle));
    }
    return box && { sheet: MAIN_B, box };
  }
  if (group === "t") {
    if (a === "kofu") {
      const i = (["ari", "nashi", "shinsei"] as const).indexOf(state.techou as "ari");
      return { sheet: MAIN_B, box: i >= 0 ? ofCircle(MAIN_BACK.techouKofu[i]) : union(MAIN_BACK.techouKofu.map(ofCircle)) };
    }
    const L = MAIN_BACK.techou[Number(a) === 1 ? 1 : 0];
    const box = b === "kinds" ? union(L.kinds.map(ofCircle)) : b === "otherName" ? ofText(L.otherName) : b === "date" ? ofDate(L.date)
      : b === "grade" ? ofDigits(L.grade) : b === "shougaimei" ? ofText(L.shougaimei) : null;
    return box && { sheet: MAIN_B, box };
  }
  if (group === "n") return { sheet: MAIN_B, box: ofDate(MAIN_BACK.ninteibi) };
  if (group === "m") {
    const M = MAIN_BACK.moushitate;
    const box = a === "name" ? ofText(M.name) : a === "address" ? ofText(M.address) : a === "tel" ? ofTel(M.tel) : a === "date" ? union([ofDigits(M.year), ofDigits(M.month), ofDigits(M.day)])
      : a === "daihitsuName" ? ofText(M.daihitsuName) : a === "daihitsuZokugara" ? ofText(M.daihitsuZokugara) : a === "daihitsuTel" ? ofTel(M.daihitsuTel) : null;
    return box && { sheet: MAIN_B, box };
  }
  return null;
}

/* まだどの欄にも触っていないとき。その画面で書く範囲(step は MoushitateshoTool の画面の番号) */
export function defaultTarget(step: number, at: number, state: MoushitateshoState): LiveTarget {
  if (step === 1) return { sheet: MAIN_F, box: union([ofText(MAIN_FRONT.byoumei), ofDate(MAIN_FRONT.hatsubyou), ofDate(MAIN_FRONT.shoshin)]) };
  if (step === 2) return { sheet: MAIN_F, box: ofRow(MAIN_FRONT.rows[0]) };
  if (step === 3) { const r = rowAt(state.waku, at); return r ? { sheet: r.sheet, box: ofRow(r.row) } : { sheet: MAIN_F, box: ofRow(MAIN_FRONT.rows[0]) }; }
  if (step === 5) return { sheet: MAIN_B, box: ofDate(MAIN_BACK.ninteibi) };
  if (step === 7) { const M = MAIN_BACK.moushitate; return { sheet: MAIN_B, box: union([ofDigits(M.year), ofText(M.address), ofTel(M.tel), ofTel(M.daihitsuTel)]) }; }
  const L = MAIN_BACK.sections[step === 6 ? 0 : 1];
  return { sheet: MAIN_B, box: union([ofText(L.job), ofText(L.sonota)]) };
}

/* スマホの切り出し。その欄と、すぐ上の印字(欄の見出し)が見える分だけ */
export function cropOf(box: Box, kind: LiveKind): Box {
  const p = paperOf(kind), x = Math.max(0, box.x - 2), y = Math.max(0, box.y - 6.5);
  return { x, y, w: Math.min(p.width, box.x + box.w + 2) - x, h: Math.min(p.height, box.y + box.h + 2) - y };
}

/* 用紙を大きく開いたとき、字が読める幅。本文を書く列が、画面の幅におよそ収まるようにする */
export function readingWidth(kind: LiveKind): number {
  if (kind === "main-front") return MAIN_FRONT.bodyRight - MAIN_FRONT.rows[0].body.x + 4;
  if (kind === "main-back") return MAIN_BACK.sections[0].sonota.w + 4;
  return CONT_FRONT.bodyRight - CONT_FRONT.rows[0].body.x + 4;
}

/* ---- パソコンで「用紙をかくす」を選んだかどうか。下書き(v3)とは別のキーに、この1つだけ覚える ---- */
const HIDE_KEY = "shougainenkin-note:moushitatesho:paper-hidden";
export function loadPaperHidden(): boolean { try { return localStorage.getItem(HIDE_KEY) === "1"; } catch { return false; } }
export function savePaperHidden(hidden: boolean): void { try { if (hidden) localStorage.setItem(HIDE_KEY, "1"); else localStorage.removeItem(HIDE_KEY); } catch { /* 覚えられなくても動く */ } }
export function forgetPaperHidden(): void { try { localStorage.removeItem(HIDE_KEY); } catch { /* 無くてもよい */ } }
