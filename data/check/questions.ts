/* セルフチェックの質問と、点数の区切り。
   ここは「変えない」ファイルです。質問の文と点数の区切りは、もとの質問票とアプリ
   (こころのストレスチェック・メンタル日記 版 1.0.3)にそろえてあります。
   画面の説明や見出しを直したいときは、となりの texts.ts を直してください。

   - うつ(PHQ-9)・不安(GAD-7): アプリの src/constants/measure.ts と同じ文。
   - 自分を認める気持ち(ローゼンバーグ自尊感情尺度): アプリ(版 1.0.4)の src/constants/rse.ts と同じ文(2026-12-23 に足した)。
   - ストレス(職業性ストレス簡易調査票の簡略版23項目): 厚生労働省
     「労働安全衛生法に基づくストレスチェック制度実施マニュアル」(令和3年2月改訂)の文のまま。 */

export type MeasureKind = "utsu" | "fuan";
export type Band = { name: string; min: number; max: number; color: string };

export const MEASURE_STEM = "この2週間、次のようなことが、どのくらいありましたか。";

export const MEASURE_CHOICES = [
  { label: "まったくなかった", value: 0 },
  { label: "何日かあった", value: 1 },
  { label: "半分より多い日にあった", value: 2 },
  { label: "ほぼ毎日あった", value: 3 },
] as const;

/* 10点以上が、専門家への相談がすすめられる目安。 */
export const MEASURE_GUIDE = 10;

export const MEASURES: Record<MeasureKind, { code: string; items: string[]; max: number; bands: Band[] }> = {
  utsu: {
    code: "PHQ-9",
    items: [
      "何をしても、あまり興味がわかない。または、楽しいと感じない",
      "気持ちがしずむ。ゆううつになる。または、望みがないように感じる",
      "なかなか眠れない。とちゅうで目がさめる。または、眠りすぎてしまう",
      "つかれを感じる。または、気力がわかない",
      "食欲がない。または、食べすぎてしまう",
      "自分はだめな人間だと感じる。または、自分や家族をがっかりさせたと感じる",
      "新聞を読む、テレビを見るなどのことに、集中しにくい",
      "まわりの人が気づくほど、動きや話し方がおそくなる。または反対に、そわそわして、いつもよりずっと動き回ってしまう",
      "死んだほうがましだと考える。または、自分を何かの方法で傷つけようと考える",
    ],
    max: 27,
    bands: [
      { name: "ごく軽い", min: 0, max: 4, color: "#8CC79A" },
      { name: "軽い", min: 5, max: 9, color: "#CBD870" },
      { name: "中くらい", min: 10, max: 14, color: "#F4BE4F" },
      { name: "やや重い", min: 15, max: 19, color: "#EC8A3C" },
      { name: "重い", min: 20, max: 27, color: "#C0392B" },
    ],
  },
  fuan: {
    code: "GAD-7",
    items: [
      "気が張りつめる。不安になる。または、神経がぴりぴりする",
      "心配するのを、止められない。または、おさえられない",
      "いろいろなことを、心配しすぎてしまう",
      "くつろぐことが、むずかしい",
      "じっとすわっていられないほど、落ち着かない",
      "すぐにいらいらする。または、おこりっぽくなる",
      "何かおそろしいことが起きそうで、こわいと感じる",
    ],
    max: 21,
    bands: [
      { name: "ごく軽い", min: 0, max: 4, color: "#8CC79A" },
      { name: "軽い", min: 5, max: 9, color: "#CBD870" },
      { name: "中くらい", min: 10, max: 14, color: "#F4BE4F" },
      { name: "重い", min: 15, max: 21, color: "#C0392B" },
    ],
  },
};

/* PHQ-9 の9問目(0から数えて8)。答えなくても結果を見られる。 */
export const UTSU_OPTIONAL_INDEX = 8;

/* ---- ストレスチェック(23項目) ---- */
export type StressSection = "a" | "b" | "c";
export type StressItem = { section: StressSection; text: string; who?: string };

const C_TALK = "次の人たちはどのくらい気軽に話ができますか？";
const C_RELY = "あなたが困った時、次の人たちはどのくらい頼りになりますか？";
const C_LISTEN = "あなたの個人的な問題を相談したら、次の人たちはどのくらいきいてくれますか？";

/* A 6問 → B 11問 → C 6問。この順番は計算(lib/check.ts)が頼りにしているので、並べかえない。 */
export const STRESS_ITEMS: StressItem[] = [
  { section: "a", text: "非常にたくさんの仕事をしなければならない" },
  { section: "a", text: "時間内に仕事が処理しきれない" },
  { section: "a", text: "一生懸命働かなければならない" },
  { section: "a", text: "自分のペースで仕事ができる" },
  { section: "a", text: "自分で仕事の順番・やり方を決めることができる" },
  { section: "a", text: "職場の仕事の方針に自分の意見を反映できる" },
  { section: "b", text: "ひどく疲れた" },
  { section: "b", text: "へとへとだ" },
  { section: "b", text: "だるい" },
  { section: "b", text: "気がはりつめている" },
  { section: "b", text: "不安だ" },
  { section: "b", text: "落着かない" },
  { section: "b", text: "ゆううつだ" },
  { section: "b", text: "何をするのも面倒だ" },
  { section: "b", text: "気分が晴れない" },
  { section: "b", text: "食欲がない" },
  { section: "b", text: "よく眠れない" },
  { section: "c", text: C_TALK, who: "上司" },
  { section: "c", text: C_TALK, who: "職場の同僚" },
  { section: "c", text: C_RELY, who: "上司" },
  { section: "c", text: C_RELY, who: "職場の同僚" },
  { section: "c", text: C_LISTEN, who: "上司" },
  { section: "c", text: C_LISTEN, who: "職場の同僚" },
];

/* 前置きと、答えの言葉(左から1〜4点)。 */
export const STRESS_SECTIONS: Record<StressSection, { name: string; lead: string; choices: string[] }> = {
  a: {
    name: "仕事のこと",
    lead: "あなたの仕事についてうかがいます。最もあてはまるものを選んでください。",
    choices: ["そうだ", "まあそうだ", "ややちがう", "ちがう"],
  },
  b: {
    name: "心と体のこと",
    lead: "最近1か月間のあなたの状態についてうかがいます。最もあてはまるものを選んでください。",
    choices: ["ほとんどなかった", "ときどきあった", "しばしばあった", "ほとんどいつもあった"],
  },
  c: {
    name: "まわりの支え",
    lead: "あなたの周りの方々についてうかがいます。",
    choices: ["非常に", "かなり", "多少", "全くない"],
  },
};

/* 心と体の反応(B)のメーター。11〜22 低い / 23〜30 中くらい / 31〜44 高い。 */
export const STRESS_METER = {
  min: 11,
  max: 44,
  guide: 31,
  bands: [
    { name: "低い", min: 11, max: 22, color: "#8CC79A" },
    { name: "中くらい", min: 23, max: 30, color: "#F4BE4F" },
    { name: "高い", min: 31, max: 44, color: "#C0392B" },
  ] as Band[],
};

/* 仕事の負担(A)と、まわりの支えの少なさ(C)の、点数の範囲。 */
export const STRESS_CAUSE_RANGE = { min: 6, max: 24 } as const;

/* ---- 自分を認める気持ち(ローゼンバーグ自尊感情尺度・10問) ----
   文・4つの答え・点の付け方は、アプリ(版 1.0.4)の src/constants/rse.ts と src/lib/rse.ts と一字も同じ。
   質問は、英語の原版をアプリで日本語にしたもの。 */
export const RSE_STEM = "次の文について、どのくらいそう思うかを答えてください。";

export const RSE_ITEMS: string[] = [
  "だいたいにおいて、自分に満足している。",
  "ときどき、自分はまったくだめだと思う。",
  "自分には、よいところがいくつもあると感じる。",
  "たいていの人と同じくらいには、物事ができる。",
  "自分には、誇れるものがあまりないと感じる。",
  "自分は役に立たないと、たしかに感じることがある。",
  "自分は、少なくともほかの人と同じくらいには、価値のある人間だと感じる。",
  "自分のことを、もっと大切に思えたらいいのにと思う。",
  "全体として、自分は失敗した人間だと感じることが多い。",
  "自分に対して、前向きな気持ちでいる。",
];

/* value は「どのくらいそう思うか」(とてもそう思う 3 … まったくそう思わない 0)。点にするときに、逆にする質問だけ逆にする。 */
export const RSE_CHOICES = [
  { label: "とてもそう思う", value: 3 },
  { label: "そう思う", value: 2 },
  { label: "そう思わない", value: 1 },
  { label: "まったくそう思わない", value: 0 },
] as const;

/* 点を逆にする質問(0から数えた番号。2・5・6・8・9番)。 */
export const RSE_REVERSED: number[] = [1, 4, 5, 7, 8];

export const RSE_MAX = 30;
