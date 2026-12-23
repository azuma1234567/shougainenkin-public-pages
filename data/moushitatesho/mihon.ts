/* 「見本で試す」に出す内容(2026-12-23)。保存の形は v3 のまま。
   ぜんぶ架空。実在の人・病院とは関係がない。請求者の氏名・住所・電話は空のまま(実在しそうな個人の情報を作らない)。
   文は「いつ・どこで・何が・どれくらい」の書き方の手本になる短い文にしてある。
   画面の上(メモリ)だけで使う。保存もしないし、どこにも送らない(components/tools/MoushitateshoTool.tsx)。 */
import { emptyBack, type MoushitateshoState } from "@/data/moushitatesho/types";

/* 期間の文は「治療とようす」+「仕事のこと」。つなぎ方は MoushitateshoTool.tsx の SEP と同じ */
const withWork = (care: string, work: string) => `${care}\n\n【仕事のこと】\n${work}`;

export const mihonState = (): MoushitateshoState => ({
  version: 3,
  byoumei: "うつ病",
  hatsubyou: "2019-04",          // 日は分からない(紙の日欄は空欄)
  shoshin: "2020-02-10",
  ninteibi: "2021-08-10",        // 初診日から1年6か月
  waku: [
    { id: "mihon-1", from: "2019-04", to: "2020-01", jushin: false, kikan: "", work: true,
      text: withWork(
        "2019年4月に部署が変わってから、夜に3時間ほどしか眠れない日が、週に4日ほど続いた。朝は体が重く、休みの日はほとんど横になって過ごした。疲れのせいだと思い、病院には行かなかった。",
        "事務の仕事を続けた。月に2〜3回、遅刻した。") },
    { id: "mihon-2", from: "2020-02", to: "2021-03", jushin: true, kikan: "みほん内科", work: true,
      text: withWork(
        "2020年2月に、眠れないことと食欲がないことを相談して受診した。月に1回通院し、睡眠の薬を飲んだ。眠れる日は増えたが、気分の落ち込みは続き、2021年3月に医師から心療内科を紹介された。",
        "事務の仕事を続けた。月に3日ほど休み、残業は免除してもらった。") },
    { id: "mihon-3", from: "2021-04", to: "2023-09", jushin: true, kikan: "みほんメンタルクリニック", work: true,
      text: withWork(
        "2021年4月に転院した。2週間に1回通院し、薬を飲みながら、月に1回のカウンセリングを受けた。家では日中も横になっていることが多く、入浴は週に2回ほどだった。食事は同居の母が用意した。",
        "2021年10月から6か月休職した。復職後は1日6時間の勤務にしてもらったが、月に4〜5日休み、2023年9月に退職した。") },
    { id: "mihon-4", from: "2023-10", to: "", jushin: true, kikan: "みほんメンタルクリニック", work: false,
      text: "月に1回通院し、薬を続けている。通院には母が付き添っている。医師からは、いまは仕事をせず、休むように言われている。午前中に起きられない日が、週に3日ほどある。外出は、通院と、週に1回、母と近所へ買い物に行くくらい。" },
  ],
  back: {
    nintei: emptyBack(),
    genzai: {
      ...emptyBack(),
      work: false,
      reasons: [0, 1],             // 体力に自信がないから・医師から働くことを止められているから
      daily: { 0: 1, 1: 2, 2: 1, 3: 2, 4: 3, 5: 3, 6: 3, 7: 3, 8: 3, 9: 2 },
      sonota: "人の多い場所では動悸がするため、電車に1人で乗れない。役所や銀行の手続きは、母に付き添ってもらっている。",
    },
  },
  techou: "nashi",
  techouList: [],
  seikyuusha: { name: "", address: "", tel: "" },
  moushitateDate: "",
  daihitsu: null,
  seikyuuType: null,
  fontPt: 10.5,
  updatedAt: "",
});
