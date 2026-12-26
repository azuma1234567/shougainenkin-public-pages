/* 通院ガイドの日付と金額の目安(設計: docs/design/tsuin/4-shoubyou.dc.html と 5-seido.dc.html の式のまま)。
   入力は、この端末の中だけで計算する。送信も保存もしない。 */

import { NINTEI_MONTHS, sameDayAfter } from "@/lib/onaji-hi";

export const DAY = 86400000;

/* <input type="date"> の値(YYYY-MM-DD)を、その日の0時にする。空や途中の値は null */
export function parseDate(value: string): Date | null {
  const a = String(value || "").split("-").map(Number);
  return a.length === 3 && a[0] > 1900 && a.every((n) => Number.isFinite(n)) ? new Date(a[0], a[1] - 1, a[2]) : null;
}

/* n か月後の同じ日。その月にその日が無いときは、月の最後の日 */
export function addMonths(date: Date, n: number): Date {
  const t = new Date(date.getFullYear(), date.getMonth() + n, 1);
  const last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
  t.setDate(Math.min(date.getDate(), last));
  return t;
}

/* 障害年金を申請できる日(1年6か月後)。その月に同じ日が無いときは null(日付を出さない。lib/onaji-hi.ts) */
export function nenkinDate(first: Date): Date | null {
  const pad = (n: number) => String(n).padStart(2, "0");
  return sameDayAfter(`${first.getFullYear()}-${pad(first.getMonth() + 1)}-${pad(first.getDate())}`, NINTEI_MONTHS) ? addMonths(first, NINTEI_MONTHS) : null;
}
export const NO_NENKIN_DATE = "1年6か月後の月に、同じ日がないため、日付を出していません。何日になるかは、年金事務所で確かめられます。";

export const formatDate = (date: Date) => `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;

export function today(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

const percent = (value: number) => `${Math.max(0, Math.min(100, value)).toFixed(1)}%`;

/* ---- 4つの制度(手帳は6か月後、障害年金は1年6か月後) ---- */
export type Timing = { chip: string; ready: boolean };

export function seidoTiming(first: Date | null, months: number, fallback: string, now: Date): Timing {
  if (!first) return { chip: fallback, ready: false };
  /* 障害年金で、同じ日が無いときは、早く「申請できます」と出さないよう、次の月の1日から数える */
  const from = months === NINTEI_MONTHS && !nenkinDate(first) ? new Date(first.getFullYear(), first.getMonth() + months + 1, 1) : addMonths(first, months);
  if (now >= from) return { chip: "申請できます", ready: true };
  return { chip: `あと約${Math.ceil((from.getTime() - now.getTime()) / DAY / 30.44)}か月`, ready: false };
}

export function seidoLine(first: Date | null, now: Date) {
  if (!first) return { fill: "0%", d6: "—", d18: "—", line: "日付を入れると、線の上に今日の位置が出ます。", note: "" };
  const end = addMonths(first, 18);
  return {
    fill: percent(((now.getTime() - first.getTime()) / (end.getTime() - first.getTime())) * 100),
    d6: formatDate(addMonths(first, 6)),
    d18: nenkinDate(first) ? formatDate(end) : "—",
    line: "濃い部分が、はじめての受診から今日までです。",
    note: nenkinDate(first) ? "" : NO_NENKIN_DATE,
  };
}

/* ---- 傷病手当金の目安 ---- */
export type ShoubyouResult = {
  startLabel: string;
  endLabel: string;
  fill: string;
  remain: string;
  daily: string;
  monthly: string;
  nenkin: { label: string | null; note: string; left: string; onLine: boolean } | null;
};

const yen = (n: number) => Math.round(n).toLocaleString("ja-JP");

export function shoubyou(startValue: string, payValue: string, firstValue: string, now: Date): ShoubyouResult | null {
  const start = parseDate(startValue);
  if (!start) return null;
  const first = parseDate(firstValue);
  /* 支給がはじまった日から1年6か月の、前の日まで */
  const end = new Date(addMonths(start, 18).getTime() - DAY);
  const span = end.getTime() - start.getTime();
  const left = Math.round((end.getTime() - now.getTime()) / DAY);
  const remain = now < start ? "まだ支給がはじまっていません。" : left < 0 ? "目安の日を過ぎています。" : `今日から、あと約${Math.floor(left / 30.44)}か月（${left}日）`;

  /* 月給(万円)÷30 を10円の単位に丸め、その3分の2 */
  const man = parseFloat(payValue);
  let daily = "—";
  let monthly = "—";
  if (man > 0) {
    const base = Math.round((man * 10000) / 30 / 10) * 10;
    const d = Math.round((base * 2) / 3);
    daily = yen(d);
    monthly = yen(d * 30);
  }

  let nenkin: ShoubyouResult["nenkin"] = null;
  if (first) {
    const from = addMonths(first, 18);
    const p = ((from.getTime() - start.getTime()) / span) * 100;
    nenkin = {
      label: nenkinDate(first) ? formatDate(from) : null,
      left: `${p.toFixed(1)}%`,
      onLine: p >= 0 && p <= 100,
      note: from <= end
        ? "はじめて受診した日から1年6か月です。傷病手当金が終わる前に、申請できる時期が来ます。"
        : "はじめて受診した日から1年6か月です。傷病手当金が終わったあとになるので、間があく点に注意してください。",
    };
  }
  return { startLabel: formatDate(start), endLabel: formatDate(end), fill: percent(((now.getTime() - start.getTime()) / span) * 100), remain, daily, monthly, nenkin };
}
