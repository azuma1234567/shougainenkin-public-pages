/* ================= 期間ごとの質問と、答えを文にする型(2026-12-28) =================

   問いと選択肢は、アプリの申立書(src/statement/statementQuestions.ts)と同じ言葉。片方だけを直さない。
   ちがうのは1つだけ: アプリの最後の問い「ほかに、このころのことで…」の代わりに、「書き足したいこと」(200字)を置く。

   守ること:
   - どの問いにも「わからない・とばす」を付ける。「できていた」「受けていなかった」も、同じ重さで並べる。
   - **型は、本人が選んだ言葉と、書いた言葉だけで文を作る。**程度・回数・理由を足さない。言いかえない。
   - 答えは「このころ」のことなので、いまも続く期間でも、過去の形のまま。
   - id は保存する名前になる。変えると、前の答えが見えなくなる。 */
import { KIKAN, kimochiDake, kotaeOf } from "@/data/moushitatesho/tasuke";
import type { Kotae, Waku } from "@/data/moushitatesho/types";

export type Toi = {
  id: string; q: string; options: readonly string[]; hint: string;
  /* いくつでも選べる / これだけは、ほかと一緒に選べない */
  many?: boolean; alone?: readonly string[];
  /* 書ける字数 */
  max: number;
  dare?: { q: string; options: readonly string[]; note: string };
  motto?: { q: string; when: (text: string) => boolean };
  /* 選んだ言葉から作る文。書いた言葉は、このうしろに、そのまま続く */
  bun: (erabi: readonly string[], dare: readonly string[]) => string;
};

export const TOBASU = "わからない・とばす";
export const KUWASHIKU = "くわしく（ひとことでも）";
export const IKUTSUDEMO = "当てはまるものを、いくつでも選べます。";
export const TASHI = { q: "書き足したいこと", note: "なくてもかまいません", max: 200 } as const;

const SHIGOTO = ["休まず行けていた", "休みがちだった", "休職していた", "休学していた", "やめた", "行っていなかった"] as const;
const KAISUU = "回数や、続いた長さが入ると伝わりやすくなります。";
const NAGAI = 600, MIJIKAI = 200;

const shigotoBun = ([v]: readonly string[]) => (!v ? "" : ({
  休まず行けていた: "仕事や学校には、休まず行けていた。",
  休みがちだった: "仕事や学校は、休みがちだった。",
  休職していた: "仕事は、休職していた。",
  休学していた: "学校は、休学していた。",
  やめた: "仕事や学校をやめた。",
  行っていなかった: "仕事や学校には、行っていなかった。",
} as Record<string, string>)[v] ?? "");

const KOMATTA: Toi = {
  id: "komatta", q: `${KIKAN.komatta}？`, options: [], max: MIJIKAI, hint: KAISUU,
  motto: { q: KIKAN.dekinai, when: kimochiDake }, bun: () => "",
};

const IE_HI = ["食事をとれない日があった", "お風呂に入れない日があった", "掃除や洗濯ができない日があった", "外に出られない日があった"];
const YOKO = "横になっていることが多かった";

/* 通っていた期間 */
const KAYOTTA: readonly Toi[] = [
  {
    id: "tsuuin", q: "このころ、どのくらいの間隔で通院していましたか？", max: NAGAI,
    options: ["週に1回くらい", "2週間に1回くらい", "月に1回くらい", "2〜3か月に1回くらい", "決まっていなかった"],
    hint: "通えなかった時期や、入院した時期があれば書いてください。",
    bun: ([v]) => (!v ? "" : v === "決まっていなかった" ? "通院の間隔は、決まっていなかった。" : `通院は、${v}だった。`),
  },
  {
    id: "chiryou", q: "このころ、どんな治療を受けていましたか？", max: NAGAI, many: true, alone: ["診察だけだった"],
    options: ["薬を飲んでいた", "カウンセリングを受けていた", "デイケアや訪問看護を使っていた", "入院していた", "診察だけだった"],
    hint: "薬の名前は、分からなければ書かなくて大丈夫です。治療で変わったことや、変わらなかったことも書けます。",
    bun: (v) => {
      if (v.includes("診察だけだった")) return "治療は、診察だけだった。";
      const tsuzuki: Record<string, string> = { 薬を飲んでいた: "薬を飲み", カウンセリングを受けていた: "カウンセリングを受け", デイケアや訪問看護を使っていた: "デイケアや訪問看護を使い" };
      const on = Object.keys(tsuzuki).filter((k) => v.includes(k)), last = on.at(-1);
      return (last ? `${[...on.slice(0, -1).map((k) => tsuzuki[k]), last].join("、")}。` : "") + (v.includes("入院していた") ? "入院していた。" : "");
    },
  },
  {
    id: "shoujouKotoba", q: `${KIKAN.shoujou}？`, options: [], max: MIJIKAI,
    hint: "眠れない、起きられない、食べられないなど、どんな様子だったかを書いてください。", bun: () => "",
  },
  { id: "shigoto", q: "このころ、仕事や学校はどうしていましたか？", options: SHIGOTO, max: NAGAI, hint: KAISUU, bun: shigotoBun },
  {
    id: "ie", q: "このころ、家ではどう過ごしていましたか？", max: NAGAI, many: true, alone: ["いつもどおり過ごせていた"],
    options: ["いつもどおり過ごせていた", YOKO, ...IE_HI], hint: KAISUU,
    bun: (v) => {
      if (v.includes("いつもどおり過ごせていた")) return "家では、いつもどおり過ごせていた。";
      const hi = IE_HI.filter((x) => v.includes(x)).map((x) => x.replace(/があった$/, ""));
      const days = hi.length ? `${hi.join("、")}があった。` : "";
      if (!v.includes(YOKO)) return days ? `家では、${days}` : "";
      return days ? `家では、横になっていることが多く、${days}` : `家では、${YOKO}。`;
    },
  },
  KOMATTA,
  {
    id: "tasuke", q: "このころ、まわりの人に助けてもらったことはありますか？", max: NAGAI, many: true, alone: ["助けは受けていなかった"],
    options: ["助けは受けていなかった", "食事のしたく", "掃除や洗濯", "買い物", "通院のつきそい", "お金や手続きのこと", "声かけや見守り"],
    dare: { q: "だれに助けてもらいましたか？", options: ["家族", "友人・知人", "支援者（ヘルパーや訪問看護など）", "職場や学校の人", "そのほかの人"], note: "選ばなくても進めます。" },
    hint: "「母に掃除を」のように、だれに何をしてもらったかや、どのくらいの回数かが入ると伝わりやすくなります。",
    bun: (v, dare) => {
      if (v.includes("助けは受けていなかった")) return "まわりの人の助けは、受けていなかった。";
      return v.length ? `${dare.length ? `${dare.join("と、")}に、` : ""}${v.join("、")}で助けてもらった。` : "";
    },
  },
];

/* 受診していない期間。通院と治療は聞かない */
const RIYUU: Record<string, string> = {
  病気だと思っていなかった: "病気だと思っていなかった", 行く気力や体力がなかった: "行く気力や体力がなかった", お金や時間がなかった: "お金や時間がなかった",
  治療が合わないと感じていた: "治療が合わないと感じていた", 落ち着いていたので行かなかった: "落ち着いていた", 行く病院が見つからなかった: "行く病院が見つからなかった",
};
const YASUNDA: readonly Toi[] = [
  {
    id: "riyuu", q: "このころ、病院に行っていなかったのはどうしてですか？", options: Object.keys(RIYUU), max: NAGAI, many: true,
    hint: "そのときの気持ちや、まわりに言われたことも書けます。",
    bun: (v) => {
      const why = Object.keys(RIYUU).filter((k) => v.includes(k)).map((k) => RIYUU[k]);
      return !why.length ? "" : why.length === 1 ? `${why[0]}ため、病院には行かなかった。` : `${why.map((x) => `${x}こと`).join("、")}から、病院には行かなかった。`;
    },
  },
  {
    id: "shoujou", q: "このころ、体や気持ちの調子はどうでしたか？", options: ["落ち着いていた", "つらい日と、そうでない日があった", "つらい日がほとんどだった"], max: NAGAI,
    hint: "眠れない、起きられない、食べられないなど、どんな様子だったかを書いてください。",
    bun: ([v]) => (!v ? "" : v === "落ち着いていた" ? "体や気持ちの調子は、落ち着いていた。" : `${v}。`),
  },
  { id: "kurashi", q: "このころ、生活や仕事・学校はどうしていましたか？", options: SHIGOTO, max: NAGAI, hint: "家での過ごし方や、助けてもらったことも書けます。", bun: shigotoBun },
  KOMATTA,
];
export const toiOf = (jushin: boolean): readonly Toi[] => (jushin ? KAYOTTA : YASUNDA);

/* ---- 答え ---- */
export const NO_KOTAE: Kotae = { erabi: [], hitokoto: "" };
export const kotaeAt = (w: Pick<Waku, "kotae">, id: string): Kotae => w.kotae?.[id] ?? NO_KOTAE;
export const kotaeta = (k: Kotae) => !k.tobasu && (k.erabi.length > 0 || !!k.hitokoto.trim() || !!k.motto?.trim());
/* この期間で、いま聞いている問いに、1つでも答えているか */
export const hasKotae = (w: Waku) => toiOf(w.jushin).some((t) => kotaeta(kotaeAt(w, t.id))) || !!w.tashi?.trim();

/* 選んだ・外した。並びは、いつも選択肢の順 */
export function erabu(t: Toi, k: Kotae, option: string): Kotae {
  const alone = t.alone ?? [], on = k.erabi.includes(option);
  const next = on ? (t.many ? k.erabi.filter((x) => x !== option) : k.erabi)
    : !t.many || alone.includes(option) ? [option]
    : t.options.filter((x) => x === option || (k.erabi.includes(x) && !alone.includes(x)));
  return { ...k, erabi: next, tobasu: undefined };
}
export const tobasu = (k: Kotae): Kotae => (k.tobasu ? { ...k, tobasu: undefined } : { ...k, erabi: [], tobasu: true });
export const askDare = (t: Toi, k: Kotae) => !!t.dare && k.erabi.some((x) => !t.alone?.includes(x));
/* もう書いた人には、上の答えを直したあとも見せておく */
export const askMotto = (t: Toi, k: Kotae) => !!t.motto && (t.motto.when(k.hitokoto) || !!k.motto);

/* ---- 文にする ---- */
/* 書いた言葉。行ごとに1つの文にする(つなげると、別の言葉になることがあるため)。言葉は変えない */
export const sonomama = (v: string) => v.split(/\n+/).map(kotaeOf).filter(Boolean).map((x) => (/[！？!?]$/.test(x) ? x : `${x}。`)).join("");
export const bunOf = (w: Waku) => toiOf(w.jushin).map((t) => {
  const k = kotaeAt(w, t.id);
  if (!kotaeta(k)) return "";
  return t.bun(k.erabi, askDare(t, k) ? t.dare!.options.filter((x) => k.dare?.includes(x)) : []) + sonomama(k.hitokoto) + (askMotto(t, k) ? sonomama(k.motto ?? "") : "");
}).join("") + sonomama(w.tashi ?? "");
