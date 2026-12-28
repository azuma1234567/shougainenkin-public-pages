/* 申立書の入力データ。version 3(docs/moushitatesho-kinyuu-ran-2026-09-06-instructions.md §1-2・§1-3)。
   v2 との違い: 発病日・初診日は YYYY-MM-DD または YYYY-MM(日が分からないとき。紙の日欄は空欄)。
   「その他日常生活で不便に感じたこと」は裏面の1・2それぞれ(back.*.sonota)。期間ごとに work(紙には出さない)。
   v1 との違い: 様式にあって v1 に無かった欄を足し、様式に無い seinengappi を捨てた。
   移行は lib/moushitatesho-storage.ts の migrate。 */

import { hasNoNinteibi, NINTEI_MONTHS, sameDayAfter } from "@/lib/onaji-hi";

/* work は「この期間、働いていましたか」。紙には出さず、仕事の欄を出すかの分岐だけに使う(最後の期間は back.genzai.work にも写す)。 */
export type Waku = { id: string; from: string; to: string; jushin: boolean; kikan: string; text: string; work: boolean | null } & WakuTashi;

/* 質問形式の画面(2026-12-28)で足した置き場所。**どれも、無くてよい。**version は 3 のまま。
   無い下書き(前の画面で書いたもの)も、そのまま開く。用紙に印字されるのは、今までどおり from・to・jushin・kikan・text だけ。 */
export type Kotae = { erabi: string[]; hitokoto: string; dare?: string[]; motto?: string; tobasu?: boolean };
export type WakuTashi = {
  /* 終わりの月が分からない(空のまま)。to が空でこれも無ければ「現在」 */
  toFumei?: boolean;
  /* 「この期間を2つに分ける」で分けた、もとの期間の id。同じ病院の1枚のカードにまとめるため */
  moto?: string;
  /* 病院の月から自動で入れた、受診していない期間。mae は病院に行く前、aida は病院と病院のあいだ。月は、となりの病院に合わせて動く */
  jidou?: "mae" | "aida";
  /* 質問への答え(問いの id ごと。data/moushitatesho/shitsumon.ts)と、「書き足したいこと」 */
  kotae?: Record<string, Kotae>; tashi?: string;
  /* できた文で、まだ「合っている」を押していないもの。**用紙には出ない。**
     bun は今の文(本人が直せる)、dekita は作ったときの文、mae は本人が直していた、1つ前の文。
     ai は AI がつないだ文。tsurai は、つらい気持ちが書かれていると AI が見たもの(相談窓口を出す) */
  kouho?: { bun: string; dekita: string; mae?: string; ai?: true; tsurai?: true };
  /* 入れかえる前に、用紙に入っていた文(1つだけ) */
  maeno?: string;
  kakikata?: Kakikata;
};
export type Kakikata = "shitsumon" | "jibun";

export type BackSide = {
  work: boolean | null; reasons: number[]; reasonsOther: string;
  job: string; commuteMethod: string; commuteHours: string; commuteMinutes: string;
  daysPrev: string; daysPrevPrev: string; cond: string; daily: Record<number, 1 | 2 | 3 | 4>;
  /* その他日常生活で不便に感じたこと(裏面の1・2それぞれ) */
  sonota: string;
};

/* 障害者手帳。様式は2冊ぶん(①②)ある。 */
export type TechouKind = "shin" | "sei" | "ryou" | "ta";
export type Techou = { shurui: TechouKind | null; taName: string; kofu: string; tokyu: string; shougaimei: string };

export type Seikyuusha = { name: string; address: string; tel: string };
export type Daihitsu = { name: string; zokugara: string; tel: string };

export type MoushitateshoState = {
  version: 3;
  /* hatsubyou / shoshin: YYYY-MM-DD。日が分からないときは YYYY-MM */
  byoumei: string; hatsubyou: string; shoshin: string;
  /* 障害認定日 YYYY-MM-DD。初診日+1年6か月を既定、変更可(§6-2) */
  ninteibi: string;
  waku: Waku[];
  back: { nintei: BackSide; genzai: BackSide };
  techou: null | "ari" | "nashi" | "shinsei";
  techouList: Techou[];               // 最大2
  seikyuusha: Seikyuusha;
  moushitateDate: string;             // YYYY-MM-DD
  daihitsu: Daihitsu | null;
  seikyuuType: "honrai" | "jigojuushou" | "sokyuu" | null;
  fontPt: 10.5 | 9;
  updatedAt: string;
  /* ここから下は、無くてよい(2026-12-28)。
     mae: 病院に行く前に調子の悪い時期があったか / kakikata: 最後に選んだ書き方 / shiori: 「今日はここまで」を押した画面 */
  mae?: boolean; kakikata?: Kakikata; shiori?: { step: number; period: number };
};

export const DAILY_ITEMS = ["着替え", "洗面", "トイレ", "入浴", "食事", "散歩", "炊事", "洗濯", "掃除", "買物"] as const;
export const WORK_REASONS_NINTEI = ["体力に自信がなかったから", "医師から働くことを止められていたから", "働く意欲がなかったから", "働きたかったが適切な職場がなかったから", "その他"] as const;
export const WORK_REASONS_GENZAI = ["体力に自信がないから", "医師から働くことを止められているから", "働く意欲がないから", "働きたいが適切な職場がないから", "その他"] as const;
export const DAILY_LEVELS_NINTEI = ["自発的にできた", "自発的にできたが援助が必要だった", "自発的にできないが援助があればできた", "できなかった"] as const;
export const DAILY_LEVELS_GENZAI = ["自発的にできる", "自発的にできるが援助が必要である", "自発的にできないが援助があればできる", "できない"] as const;
/* 「その他」の理由。ここを選んだときだけ、理由の1行を書く(§5) */
export const REASON_OTHER_INDEX = 4;
export const TECHOU_KINDS: { key: TechouKind; label: string }[] = [
  { key: "shin", label: "身体障害者手帳" }, { key: "sei", label: "精神障害者保健福祉手帳" },
  { key: "ryou", label: "療育手帳" }, { key: "ta", label: "その他" },
];

export const emptyBack = (): BackSide => ({
  work: null, reasons: [], reasonsOther: "", job: "", commuteMethod: "", commuteHours: "",
  commuteMinutes: "", daysPrev: "", daysPrevPrev: "", cond: "", daily: {}, sonota: "",
});
export const emptyTechou = (): Techou => ({ shurui: null, taName: "", kofu: "", tokyu: "", shougaimei: "" });
export const newWaku = (): Waku => ({ id: crypto.randomUUID(), from: "", to: "", jushin: true, kikan: "", text: "", work: null });
export const today = () => new Date().toISOString().slice(0, 10);

export const emptyState = (): MoushitateshoState => ({
  version: 3, byoumei: "", hatsubyou: "", shoshin: "", ninteibi: "",
  /* 終わりの月は、まだ分からない。「現在」のしるしは、本人が付ける */
  waku: [{ ...newWaku(), toFumei: true }], back: { nintei: emptyBack(), genzai: emptyBack() },
  techou: null, techouList: [], seikyuusha: { name: "", address: "", tel: "" },
  moushitateDate: today(), daihitsu: null, seikyuuType: null, fontPt: 10.5,
  updatedAt: new Date().toISOString(),
});

/* 初診日 + 1年6か月。障害認定日の既定(§6-2)。その月に同じ日が無いときは空欄(lib/onaji-hi.ts)。 */
export const ninteibiFrom = (shoshin: string): string => sameDayAfter(shoshin, NINTEI_MONTHS) ?? "";

/* 2026-12-26 までの計算は、同じ日が無いとき、次の月へずれた日を入れていた(2019-08-31 → 2021-03-03)。
   その日がそのまま残っている下書きだけ、空欄に戻す。本人が直した日には触らない。 */
export function fixNinteibi(shoshin: string, ninteibi: string): string {
  if (!hasNoNinteibi(shoshin)) return ninteibi;
  const [y, m, d] = shoshin.trim().split("-").map(Number);
  return ninteibi === new Date(Date.UTC(y, m - 1 + NINTEI_MONTHS, d)).toISOString().slice(0, 10) ? "" : ninteibi;
}
