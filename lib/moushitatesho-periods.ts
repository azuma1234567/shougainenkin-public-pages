/* 申立書の、期間の分け方・文字数の目安・印刷の前の確認(2026-12-19 段階E-1)。
   どれも知らせるだけで、入力も印刷も止めない。紙に出す中身は変えない。 */
import { TEXT_DEFAULT_PT, TEXT_LETTER_SPACING, TEXT_LINE_HEIGHT, type TextSlot } from "@/data/moushitatesho/layout";
import { DAILY_ITEMS, newWaku, type BackSide, type MoushitateshoState, type Waku } from "@/data/moushitatesho/types";
import { backSidesFor } from "@/lib/moushitatesho-sheets";

/* はじめの画面の手順と、進み具合の名前 */
export const STAGES = ["まず、3つだけ教えてください", "かかった病院を入れる", "期間ごとに書く", "働き方と、日常生活", "印刷する"] as const;

export const monthNo = (v: string) => (/^\d{4}-\d{2}/.test(v) ? Number(v.slice(0, 4)) * 12 + Number(v.slice(5, 7)) - 1 : NaN);
export const monthOf = (n: number) => `${String(Math.floor(n / 12)).padStart(4, "0")}-${String((n % 12) + 1).padStart(2, "0")}`;
export const thisMonth = () => new Date().toISOString().slice(0, 7);

/* その期間が何か月か(はじめの月と終わりの月をふくむ)。終わりが空のときは「現在」なので、今月まで。分からなければ NaN */
export const monthsIn = (w: Pick<Waku, "from" | "to" | "toFumei">, now = thisMonth()) => (!w.to && w.toFumei ? NaN : monthNo(w.to || now) - monthNo(w.from) + 1);

/* 5年をこえているか。ちょうど5年(60か月)は、こえていない */
export const isOver5Years = (w: Pick<Waku, "from" | "to" | "toFumei">, now = thisMonth()) => monthsIn(w, now) > 60;

/* 期間を、まん中の月で2つに分ける。書いた文は前の期間に全部残し、うしろの期間の文は空で始める。
   病院に行ったか・病院の名前・働いていたかは、もとの期間ぜんぶのことなので、両方に入れる。
   はじめの月が無いとき、1か月だけのときは、分けられない(null)。 */
export function splitPeriod(w: Waku, now = thisMonth()): [Waku, Waku] | null {
  const n = monthsIn(w, now);
  if (!(n >= 2)) return null;
  const at = monthNo(w.from) + Math.floor(n / 2), moto = w.moto ?? w.id;
  /* 分けた期間は、本人が決めたもの。となりの病院に合わせて動かさない(jidou を外す) */
  const { jidou: _jidou, ...mine } = w;
  void _jidou;
  return [
    { ...mine, moto, to: monthOf(at - 1) },
    { ...newWaku(), moto, from: monthOf(at), to: w.to, jushin: w.jushin, kikan: w.kikan, work: w.work },
  ];
}

/* 紙の欄に入る字数の目安。かな・漢字だけの文が欄いっぱいに入る数を、10字きざみで少なめに出す。 */
export function capacityOf(slot: TextSlot, fontPt: number) {
  const mm = (Math.min(slot.pt ?? TEXT_DEFAULT_PT, fontPt) * 25.4) / 72;
  const perLine = Math.floor(slot.w / (mm * (1 + TEXT_LETTER_SPACING)));
  const lines = Math.floor(slot.h / (mm * TEXT_LINE_HEIGHT));
  return Math.floor((perLine * lines) / 10) * 10;
}
/* 改行は数えない */
export const countChars = (text: string) => [...text.replace(/\n/g, "")].length;

/* ---- 印刷の前の確認(書けたところ) ---- */
export type CheckItem = { ok: boolean; text: string; step: number; period?: number };
const isBackDone = (b: BackSide) => b.work !== null && DAILY_ITEMS.every((_, i) => !!b.daily[i]);

export function printChecks(s: MoushitateshoState): CheckItem[] {
  const first = [!s.byoumei.trim() && "傷病名", !s.hatsubyou && "発病日", !s.shoshin && "初診日"].filter(Boolean);
  /* wait: できた文があるのに、「合っている」を押していない期間 */
  const wait = s.waku.flatMap((w, i) => (w.kouho?.bun.trim() ? [i] : []));
  const empty = s.waku.flatMap((w, i) => (w.text.trim() || wait.includes(i) ? [] : [i]));
  const names = (list: number[]) => list.map((i) => i + 1).join("・");
  const yet = [empty.length ? `期間 ${names(empty)}の文が、まだ空欄です。` : "", wait.length ? `期間 ${names(wait)}に、まだ用紙に入れていない文があります。` : ""].join("");
  const n = s.waku.length;
  const all = n === 1 ? "期間 1つ（記入あり）" : n < 10 ? `期間 ${n}つ（${n}つとも記入あり）` : `期間 ${n}（ぜんぶ記入あり）`;
  const on = backSidesFor(s.seikyuuType), genzai = !on.genzai || isBackDone(s.back.genzai), nintei = !on.nintei || isBackDone(s.back.nintei);
  const person = [!s.seikyuusha.name.trim() && "氏名", !s.seikyuusha.address.trim() && "現住所", !s.seikyuusha.tel.trim() && "電話番号"].filter(Boolean);
  return [
    { ok: !first.length, step: 1, text: first.length ? `はじめの3つのうち、${first.join("・")}が、まだ空欄です。` : "はじめの3つ" },
    { ok: !yet, step: 3, period: [...empty, ...wait].sort((a, b) => a - b)[0] ?? 0, text: yet || all },
    { ok: genzai && nintei, step: genzai ? 6 : 4, text: genzai && nintei ? "働き方と、日常生活" : "働き方と、日常生活に、まだ空欄があります。" },
    { ok: !person.length, step: 7, text: person.length === 3 ? "請求者の欄が、まだ空欄です。" : person.length ? `請求者の${person.join("・")}が、まだ空欄です。` : "請求者の欄" },
  ];
}
