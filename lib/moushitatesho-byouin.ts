/* 「かかった病院を、古い順に入れてください」(2 / 5)の決まり(2026-12-28)。病院の月から、期間のならびを作る。
   state.waku(期間のならび)だけを正とし、病院の一覧を別に持たない。病院のカード1枚 = 同じ病院の期間(分けていれば2つ以上)。
   守ること:
   - 本人が書いた文・答えのある期間は、自動で消さない。
   - 受診していない期間は、本人が「行っていない」「あった」と答えたときだけ入れる。勝手に埋めない。
   - 月があいまいな所は、空のまま進める。空の期間は、置いてある順番を変えない。 */
import { newWaku, type Waku } from "@/data/moushitatesho/types";
import { isOver5Years, monthNo, monthOf, monthsIn, thisMonth } from "@/lib/moushitatesho-periods";

/* 年を打っている途中(0002年など)は、まだ分からない月とみなす */
const no = (v: string) => { const n = monthNo(v); return n >= 1900 * 12 && n % 12 >= 0 ? n : NaN; };
export const known = (v: string) => !Number.isNaN(no(v));
const isNow = (w: Waku) => !w.to && !w.toFumei;

export const newByouin = (): Waku => ({ ...newWaku(), toFumei: true });
export const newYasumi = (): Waku => ({ ...newByouin(), jushin: false });

export const hasWriting = (w: Waku) => !!(w.text.trim() || w.kouho?.bun.trim() || w.tashi?.trim() || Object.values(w.kotae ?? {}).some((k) => k.erabi.length || k.hitokoto.trim() || k.motto?.trim()));

/* ---- 出す言葉 ---- */
export const monthName = (v: string) => (v ? `${v.slice(0, 4)}年${Number(v.slice(5, 7))}月` : "時期未入力");
export const owariName = (w: Pick<Waku, "to" | "toFumei">) => (w.to ? monthName(w.to) : w.toFumei ? "時期未入力" : "現在");
export const rangeName = (w: Pick<Waku, "from" | "to" | "toFumei">) => `${monthName(w.from)}〜${owariName(w)}`;
export function nagasa(w: Waku, now = thisMonth()) {
  const n = known(w.from) ? monthsIn(w, now) : NaN, y = Math.floor(n / 12), m = n % 12;
  return n > 0 ? `${y ? `${y}年` : ""}${m ? `${y ? "と" : ""}${m}か月` : ""}` : "";
}
export const bashoName = (w: Waku) => (w.jushin ? w.kikan.trim() || "病院の名前は、まだ空です" : "病院に行っていない");

/* ---- ならび ---- */
/* 始まりの月が分かっている期間だけを、分かっている期間の置き場所の中で、古い順にする */
export function naraberu(waku: readonly Waku[]): Waku[] {
  const dated = waku.filter((w) => known(w.from)).sort((a, b) => no(a.from) - no(b.from));
  return waku.map((w) => (known(w.from) ? dated.shift()! : w));
}

/* 自動で入れた期間の月を、となりの病院に合わせる。病院の月を直したあとに使う */
function awaseru(waku: readonly Waku[]): Waku[] {
  return waku.flatMap((w, i) => {
    if (!w.jidou) return [w];
    const after = waku.slice(i + 1).find((x) => !x.jidou && known(x.from)), before = waku.slice(0, i).reverse().find((x) => !x.jidou && known(x.to));
    if (w.jidou === "mae") return [{ ...w, to: after ? monthOf(no(after.from) - 1) : "", toFumei: after ? undefined : true }];
    const from = before ? monthOf(no(before.to) + 1) : w.from, to = after ? monthOf(no(after.from) - 1) : w.to;
    if (to && no(to) < no(from)) return hasWriting(w) ? [w] : [];
    return [{ ...w, from, to }];
  });
}
export const totonoeru = (waku: readonly Waku[]) => naraberu(awaseru(waku));

/* ---- 病院のカード ---- */
export type Card = { key: string; jushin: boolean; items: Waku[]; first: Waku; last: Waku };
const keyOf = (w: Waku) => w.moto ?? w.id;
/* skip は「病院に行く前」の期間の id。カードには出さず、いちばん上の問いで聞く */
export function cardsOf(waku: readonly Waku[], skip: string | null): Card[] {
  const map = new Map<string, Waku[]>();
  for (const w of waku) if (!w.jidou && keyOf(w) !== skip) map.set(keyOf(w), [...(map.get(keyOf(w)) ?? []), w]);
  return [...map].map(([key, items]) => ({ key, items, jushin: items[0].jushin, first: items[0], last: items[items.length - 1] }));
}
export type CardEdit = { kikan?: string; from?: string; to?: string; now?: boolean };
/* 病院の名前は全部の期間に、始まりは最初の期間に、終わりは最後の期間に入る */
export function editCard(waku: readonly Waku[], card: Card, e: CardEdit): Waku[] {
  const ids = card.items.map((w) => w.id), end = e.to !== undefined ? { to: e.to, toFumei: e.to ? undefined : true } : e.now !== undefined ? { to: "", toFumei: e.now ? undefined : true } : {};
  const next = waku.map((w) => (!ids.includes(w.id) ? w : {
    ...w, ...(e.kikan !== undefined ? { kikan: e.kikan } : {}), ...(e.from !== undefined && w.id === card.first.id ? { from: e.from } : {}), ...(w.id === card.last.id ? end : {}),
  }));
  return e.kikan !== undefined ? next : totonoeru(next);
}

/* 期間1つの月を直す。2つに分けた境目は、となりも一緒に動かす(片方だけ動くと、あいだが空く) */
export function editMonth(waku: readonly Waku[], id: string, e: { from?: string; to?: string; now?: boolean }): Waku[] {
  const old = waku.find((w) => w.id === id);
  if (!old) return [...waku];
  return naraberu(waku.map((w) => {
    if (w.id === id) {
      const { jidou: _jidou, ...mine } = w;
      void _jidou;
      return { ...mine, ...(e.from !== undefined ? { from: e.from } : {}), ...(e.to !== undefined ? { to: e.to, toFumei: e.to ? undefined : true } : e.now !== undefined ? { to: "", toFumei: e.now ? undefined : true } : {}) };
    }
    if (keyOf(w) !== keyOf(old)) return w;
    if (e.from && known(e.from) && w.to && no(w.to) + 1 === no(old.from) && no(e.from) > no(w.from)) return { ...w, to: monthOf(no(e.from) - 1) };
    if (e.to && known(e.to) && old.to && no(old.to) + 1 === no(w.from) && (isNow(w) || no(e.to) < no(w.to))) return { ...w, from: monthOf(no(e.to) + 1) };
    return w;
  }));
}

/* ---- 病院に行く前に、調子の悪い時期があったか ---- */
/* 前の画面で書いた下書きでは、最初の病院より前に「行かなかった」期間があれば、それ */
export function findMae(waku: readonly Waku[]): string | null {
  const w = waku.find((x) => x.jidou === "mae");
  if (w) return w.id;
  const first = waku[0];
  return first && !first.jushin && first.to && waku.some((x) => x.jushin) ? keyOf(first) : null;
}
export function addMae(waku: readonly Waku[], hatsubyou: string): { waku: Waku[]; id: string } {
  const first = waku.find((w) => known(w.from)), from = hatsubyou.slice(0, 7);
  const mae: Waku = { ...newYasumi(), jidou: "mae", from: known(from) && (!first || no(from) < no(first.from)) ? from : "" };
  return { waku: totonoeru([mae, ...waku]), id: mae.id };
}

/* ---- すき間 ---- */
/* 1か月より長くあいている所。next は、すぐ後ろの期間(最後の期間から今までのときは null)。
   終わりの月が空の期間があれば、その後ろのすき間は分からないので、聞かない */
export type Aki = { from: string; to: string; next: Waku | null };
export function akiOf(waku: readonly Waku[], now = thisMonth()): Aki[] {
  const dated = naraberu(waku).filter((w) => known(w.from)), found: Aki[] = [];
  let reach = NaN;
  dated.forEach((w, i) => {
    if (i && no(w.from) - reach - 1 > 1) found.push({ from: monthOf(reach + 1), to: monthOf(no(w.from) - 1), next: w });
    const end = isNow(w) ? Infinity : no(w.to);
    reach = i ? Math.max(reach, end) : end;   // NaN(終わりが空)は、そのまま NaN になる
  });
  if (dated.length && dated.length === waku.length && no(now) - reach > 1) found.push({ from: monthOf(reach + 1), to: "", next: null });
  return found;
}
export const umeru = (waku: readonly Waku[], a: Aki): Waku[] => {
  const w: Waku = { ...newWaku(), jushin: false, jidou: "aida", from: a.from, to: a.to };
  const at = a.next ? waku.findIndex((x) => x.id === a.next!.id) : waku.length;
  return naraberu([...waku.slice(0, at), w, ...waku.slice(at)]);
};

/* ---- 期間ごとの知らせ。どれも、先に進むのを止めない ---- */
export type Shirase = { strong: boolean; text: string };
export function shiraseOf(waku: readonly Waku[], i: number, hatsubyou: string, now = thisMonth()): Shirase[] {
  const w = waku[i], list: Shirase[] = [];
  if (!w.from) return [{ strong: false, text: "開始の月は空欄のままでも進めます" }];
  if (!known(w.from)) return [];
  if (w.to && no(w.to) < no(w.from)) list.push({ strong: true, text: "終わりが、始まりより前になっています。" });
  if (isOver5Years(w, now)) list.push({ strong: true, text: "5年をこえています。3〜5年ごとに分けて書く決まりです。" });
  if (hatsubyou && w.from < hatsubyou.slice(0, 7)) list.push({ strong: false, text: "発病より前から始まっています。だいたいの月で構いません" });
  const before = waku.slice(0, i).filter((x) => known(x.from)), open = before.find(isNow);
  if (open) list.push({ strong: false, text: `${open.kikan.trim() || (open.jushin ? "前の病院" : "前の期間")}が「現在」になっています。終わっているときは、そちらを直してください。` });
  else if (before.some((x) => no(x.to) > no(w.from))) list.push({ strong: false, text: "前の期間と重なっています。同じころに両方へ通っていたときは、このままで大丈夫です。" });
  return list;
}
