/* セルフチェックの計算。ここは計算だけ(画面の部品は読みこまない)。
   アプリ(kokoro-care の src/lib/stress.ts と、くわしく測るの計算)と同じ決まり。 */
import { UTSU_OPTIONAL_INDEX, type Band, type MeasureKind } from "@/data/check/questions";

export type CheckKind = "stress" | "utsu" | "fuan";
export const CHECK_KINDS: CheckKind[] = ["stress", "utsu", "fuan"];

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
