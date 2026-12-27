/* セルフチェックの計算。ここは計算だけ(画面の部品は読みこまない)。
   アプリ(kokoro-care の src/lib/stress.ts と、くわしく測るの計算)と同じ決まり。 */
import { MEASURES, RSE_REVERSED, UTSU_OPTIONAL_INDEX, type Band, type MeasureKind } from "@/data/check/questions";

export type CheckKind = "stress" | "utsu" | "fuan" | "jikokouteikan";
/* 順番の図(/check のいちばん上)の並び。1 ストレス → 2 うつ・不安 → 3 自分への見方 */
export const CHECK_KINDS: CheckKind[] = ["stress", "utsu", "fuan", "jikokouteikan"];

export function isCheckKind(value: string): value is CheckKind {
  return (CHECK_KINDS as string[]).includes(value);
}

/** 点数が入る区切り。 */
export function bandOf(bands: Band[], total: number): Band {
  return bands.find((b) => total >= b.min && total <= b.max) ?? bands[bands.length - 1];
}

/** メーターの上の、印の位置(0〜100)。 */
export function meterPercent(total: number, min: number, max: number): number {
  return Math.min(100, Math.max(0, ((total - min) / (max - min)) * 100));
}

/* ---- うつ・不安: 結果の一覧に出す質問 ----
   アプリ(kokoro-care の src/lib/measure.ts の shownItems。結果の画面は half = true)と同じ決まり。
   - 「ほぼ毎日あった」(3)と答えた質問。1つもなければ、「半分より多い日にあった」(2)と答えた質問。
   - うつの9問目は、どう答えていても出さない(画面にも印刷にも)。
   返すのは質問の番号(0から)。どちらも無ければ null。 */
export function shownItems(kind: MeasureKind, answers: (number | null | undefined)[]): { level: 3 | 2; items: number[] } | null {
  const pick = (value: number) =>
    answers.flatMap((answer, index) => (answer === value && !(kind === "utsu" && index === UTSU_OPTIONAL_INDEX) ? [index] : []));
  const nearly = pick(3);
  if (nearly.length > 0) return { level: 3, items: nearly };
  const half = pick(2);
  return half.length > 0 ? { level: 2, items: half } : null;
}

/* ---- ストレスチェック ----
   どの質問も1〜4点で、点が高いほどストレスが高い。答えの番号(左から1〜4)がそのまま点になる。
   ただし A のはじめの3問だけは逆(「そうだ」が4点)。
   目安: マニュアル(令和3年2月改訂)の、簡略版23項目の設定例。
   - 心身のストレス反応(B)の合計が31点以上
   - または、仕事のストレス要因(A)と周囲のサポート(C)の合計が39点以上で、かつ B が23点以上 */
const A_COUNT = 6;
const B_COUNT = 11;
const REVERSED = 3;

export type StressTotals = { a: number | null; b: number; c: number | null };

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

/** B の11問の答えだけを取り出す。 */
export function reactionAnswers(work: boolean, answers: number[]): number[] {
  return work ? answers.slice(A_COUNT, A_COUNT + B_COUNT) : answers;
}

/** 答えの番号(1〜4。質問の順)から、3つの合計を出す。 */
export function stressTotals(work: boolean, answers: number[]): StressTotals {
  const b = sum(reactionAnswers(work, answers));
  if (!work) return { a: null, b, c: null };
  const a = answers.slice(0, A_COUNT).map((answer, i) => (i < REVERSED ? 5 - answer : answer));
  return { a: sum(a), b, c: sum(answers.slice(A_COUNT + B_COUNT)) };
}

/** ストレスが高い目安に当てはまるか。 */
export function stressOver({ a, b, c }: StressTotals): "reaction" | "cause" | null {
  if (b >= 31) return "reaction";
  if (a !== null && c !== null && a + c >= 39 && b >= 23) return "cause";
  return null;
}

/** 「ほとんどいつもあった」(4)と答えた、B の質問の番号(0〜10)。 */
export function strongReactions(work: boolean, answers: number[]): number[] {
  return reactionAnswers(work, answers).flatMap((answer, i) => (answer === 4 ? [i] : []));
}

/** 仕事の負担・支えの少なさが「多め」「少なめ」か(6〜24点の、16点以上)。 */
export function causeHigh(score: number): boolean {
  return score >= 16;
}

/* ---- 自分を認める気持ち(ローゼンバーグ自尊感情尺度) ----
   アプリ(kokoro-care の src/lib/rse.ts)と同じ決まり。答えは「どのくらいそう思うか」(3〜0)。
   逆にする質問は 3 - 答え。合計は 0〜30点で、高いほど、自分を認める気持ちが強い。 */
export function rseTotal(answers: number[]): number {
  return answers.reduce((total, answer, i) => total + (RSE_REVERSED.includes(i) ? 3 - answer : answer), 0);
}

/* 参考の目安(0〜30点)。0〜10点: 低め / 11〜19点: 平均的 / 20〜30点: 高め。
   もとは、内田・上埜(2010)の大学生329人の調査(0〜30点では平均15.10)。正式な区切りではない。アプリと同じ(2026-12-23)。 */
export const RSE_LOW_MAX = 10;
export const RSE_HIGH_MIN = 20;
export const RSE_MEAN = 15;
export type RseLevel = "low" | "mid" | "high";

export function rseLevel(total: number): RseLevel {
  return total <= RSE_LOW_MAX ? "low" : total >= RSE_HIGH_MIN ? "high" : "mid";
}

/** 点の内わけ(どちらも 0〜15点。足すと全体の点)。accept: 1・3・4・7・10番。noBlame: 2・5・6・8・9番を逆にしたあと。 */
export function rseParts(answers: number[]): { accept: number; noBlame: number } {
  let accept = 0;
  let noBlame = 0;
  answers.forEach((answer, i) => {
    if (RSE_REVERSED.includes(i)) noBlame += 3 - answer;
    else accept += answer;
  });
  return { accept, noBlame };
}

/** 内わけの下の一言。blame: 責める気持ちのほうが強い / accept: よいところを認めにくい / same: 同じくらい。 */
export function rsePartsNote(parts: { accept: number; noBlame: number }): "blame" | "accept" | "same" {
  if (parts.accept === parts.noBlame) return "same";
  return parts.accept > parts.noBlame ? "blame" : "accept";
}

/* ---- 結果のあとの「次はこれ」 ----
   アプリのすすめ方(design/1.0.4 の Flow)と同じ決まり。
   - ストレス: 目安をこえた → うつ。こえない → 自分への見方。
   - うつ・不安: 自分への見方(相談先を先に見せて、その下で)。
   - うつが20点以上、または9問めに1点以上 → "stop"(次のチェックは案内しない。相談先と SOS だけ)。
   - 自分への見方: 行き先を分けない(null)。 */
export const UTSU_STOP_TOTAL = 20;

export function nextCheck(kind: CheckKind, result: { over: boolean; total: number; q9?: number }): CheckKind | "stop" | null {
  if (kind === "stress") return result.over ? "utsu" : "jikokouteikan";
  if (kind === "utsu") return result.total >= UTSU_STOP_TOTAL || (result.q9 ?? 0) > 0 ? "stop" : "jikokouteikan";
  if (kind === "fuan") return "jikokouteikan";
  return null;
}

/* ---- シェアの文に、結果の区分を入れてよいか ----
   次のときは、選ぶ所を出さない。相談先の案内が主役の画面で、結果つきのシェアをすすめないため(2026-12-27)。
   - うつ・不安で、区分がいちばん重い
   - うつの9問めに、0以外で答えた(答えずに進んだときは undefined) */
export function canShareResult(kind: CheckKind, result: { total: number; q9?: number }): boolean {
  if (kind !== "utsu" && kind !== "fuan") return true;
  const { bands } = MEASURES[kind];
  if (bandOf(bands, result.total) === bands[bands.length - 1]) return false;
  return kind !== "utsu" || (result.q9 ?? 0) === 0;
}
