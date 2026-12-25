/* コラムの下から出すカードの割り当てと、「部分的に社労士に頼む」のカードの文。ここだけで決める(手順は docs/tanomu-unyou.md)。
   頼める先は data/tanomu-saki.ts。悩みのカードの中身は data/nayami-chiten.ts と data/nayami-iriguchi.ts。 */
export const BAMEN_IDS = ["hajime", "shoshinbi", "shindansho", "moushitate", "teishutsu", "fushikyu", "koushin"] as const;
export type Bamen = (typeof BAMEN_IDS)[number];

/* 頼み方の種類。カードに出す順 */
export const SHURUI_IDS = ["soudan", "miru", "makaseru"] as const;
export type Shurui = (typeof SHURUI_IDS)[number];

/* ---- 割り当て ----
   1つのコラムで、下から出すのは1つだけ。
   - TANOMU_KIJI: 社労士に頼むカード。場面ごとに、コラムのスラッグを並べる
   - NAYAMI_KIJI: 悩みのカード
   - NASHI_KIJI:  出さない(どこにも書いていないコラムにも、出さない)
   同じコラムを2か所に書く・無いスラッグを書く、は npm run test:tanomu で分かる。 */
export const TANOMU_KIJI: Record<Bamen, readonly string[]> = {
  hajime: [
    "taishou-shoubyou-kyoukai", "tekio-shogai-shogai-nenkin", "hattatsu-shougai", "kiso-kousei-chigai", "ikura-moraeru", "techou-to-nenkin",
    "shoubyou-teatekin", "hatachi-mae", "jibun-de-shinsei", "sharoushi-kawaranai-koto", "shinsei-shindoi", "muryou-soudan-psw",
  ],
  shoshinbi: [
    "jushinjokyo-shomeisho", "shoshinbi-wakaranai", "shoshinbi-karute-nashi", "shoshinbi-haiin", "daisansha-shomei", "shakaiteki-chiyu",
    "nofu-yoken", "hitsuyou-shorui-seishin", "nenkin-jimusho-soudan", "sokyuu-seikyuu", "ninteibi-jigojusho",
  ],
  shindansho: [
    "shindansho-tanomikata", "shindansho-irai-timing", "shindansho-ishi-ni-tsutaeru", "shinsatsu-mae-memo", "shindansho-kaitekurenai", "nichijo-seikatsu-7koumoku",
    "hitorigurashi-furi", "shindansho-kakunin", "shindansho-jittai-chigau", "tokyu-hantei-guideline", "shindansho-shurojokyo",
  ],
  moushitate: ["moushitatesho-kakikata", "moushitatesho-kikan-kugiri", "moushitatesho-mijushin-kikan", "moushitatesho-a4-insatsu", "kazoku-enjo-kakikata"],
  teishutsu: ["teishutsusaki-yuusou"],
  fushikyu: ["fushikyuu-shinsa-seikyu", "fushikyu-85ken"],
  koushin: [
    "jukyuugo-tetsuduki", "koushin-kakuninhodo", "koushin-hatarakinagara", "hatarakinagara", "shougaisha-koyou-nenkin", "kousei-3kyu-hataraku", "zaitaku-freelance-nenkin",
    "hikazei-shuunyuu", "gaku-kaitei-seikyuu", "shikyuu-teishi-fukkatsu", "kougin-nenkin-tedori", "sagyousho-hajimeru-tsutaeru", "sagyousho-kayoenai",
  ],
};
export const NAYAMI_KIJI: readonly string[] = ["shinsei-kikan"];
export const NASHI_KIJI: readonly string[] = ["shinsa-shikumi-nintei-i"];

/* ---- カードの文(1段目) ----
   gyou に書いた種類の行だけが出る。頼める先がまだ無い種類も、行は出る(押すと「システム開発中」になる)。 */
export const BAMEN: Record<Bamen, { midashi: string; gyou: Partial<Record<Shurui, string>> }> = {
  hajime: {
    midashi: "はじめの確認のみ、部分的に社労士に頼めます。",
    gyou: { soudan: "社労士へ相談だけしたい。", miru: "年金の記録を見てもらいたい。" },
  },
  shoshinbi: {
    midashi: "初診日の証明のみ、部分的に社労士に頼めます。",
    gyou: { soudan: "社労士へ相談だけしたい。", miru: "自分で集めた資料を見てもらいたい。", makaseru: "この作業だけ任せたい。" },
  },
  shindansho: {
    midashi: "診断書を医師に依頼する際、部分的に社労士に頼めます。",
    gyou: { soudan: "社労士へ相談だけしたい。", makaseru: "この作業だけ任せたい。" },
  },
  moushitate: {
    midashi: "申立書のみ、部分的に社労士に頼めます。",
    gyou: { soudan: "社労士へ相談だけしたい。", miru: "自分で作成したものを添削してもらいたい。", makaseru: "この作業だけ任せたい。" },
  },
  teishutsu: {
    midashi: "出す前に添削として部分的に社労士に頼めます。",
    gyou: { soudan: "社労士へ相談だけしたい。", miru: "出す前に、書類一式を見てもらいたい。", makaseru: "この作業だけ任せたい。" },
  },
  fushikyu: {
    midashi: "不支給のみ、部分的に社労士に頼めます。",
    gyou: { soudan: "社労士へ相談だけしたい。", miru: "不支給の理由を読み解いてもらいたい。", makaseru: "この作業だけ任せる。" },
  },
  koushin: {
    midashi: "更新だけ部分的に社労士に頼めます。",
    gyou: { soudan: "社労士へ相談だけしたい。", miru: "更新の診断書を見てもらいたい。", makaseru: "この作業だけ任せたい。" },
  },
};

/* 約束の文。カードの中と、/about・/terms・/privacy で同じ文を出す(食いちがわないように、ここだけで直す)。
   site は、そのページでのこのサイトの呼び方(規約とプライバシーポリシーは「本サイト」) */
export const YAKUSOKU = {
  okane: "載せている先から、掲載の料金も紹介料も受け取っていません。",
  shikaku: (site: "当サイト" | "本サイト" = "当サイト") => `載せている先が社労士の資格を持っているかは、${site}では確かめていません。各事務所や出品のページの記載をもとにしています。`,
  aida: "依頼の取りつぎや契約の代行は行いません。",
} as const;

/* どの場面でも同じ文 */
export const BUN = {
  muryou: "先に、無料で聞ける所を見る",
  modoru: "もどる",
  tojiru: "とじる",
  kaihatsu: "この頼み方は、今、システム開発中です。",
  atarashiiTab: "新しいタブで開きます",
  /* 一覧の下。month は、出している先の「確かめた日」のうち、いちばん古い年月 */
  chuui: (month: string) => [
    "一部だけの業務と料金を、公式のページに書いている先を載せています。",
    `外のサイトが、新しいタブで開きます。${YAKUSOKU.okane}`,
    YAKUSOKU.shikaku(),
    `料金は${month}までに調べたものです。頼む前に、範囲・払う時期・不支給のときの扱いを確かめてください。`,
  ],
} as const;

/* 「先に、無料で聞ける所を見る」の行き先。1つ目が、開いている記事と同じなら、2つ目 */
export const MURYOU_SAKI = ["nenkin-jimusho-soudan", "muryou-soudan-psw"] as const;
