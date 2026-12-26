/* 悩みのカードの「地点」。コラムを、手続きのどのあたりで読むものかで9つに分け、地点ごとに1組(悩み3つ・予備2つ・どれでもない方の行き先)を持つ。
   - 1本だけ中身を変えたいときは、data/nayami-iriguchi.ts にそのスラッグを足す。そちらが優先される(ここの割り当ては、数えるときの地点の記号に使うので残す)。
   - 行き先が、開いている記事と同じ悩みは出さず、予備を出す。決まりは lib/nayami-iriguchi.ts。
   - 行き先(to)は、コラムのスラッグ。コラムでないページは「/」で始まる住所で書く(「#…」で、そのページの節へ行く)。文は 2026-12-25 に決めたもの。 */
export type ChitenId = "a" | "b" | "c" | "d" | "e" | "f" | "g" | "h" | "i";
export type ChitenNayami = { text: string; to: string };
type Hoka = { short: string; to: string };
export type Chiten = {
  name: string;
  slugs: string[];
  /* 個別の指定だけの地点(f)には、型が無い */
  kata?: {
    nayami: [ChitenNayami, ChitenNayami, ChitenNayami];
    yobi: [ChitenNayami, ChitenNayami];
    /* short は「どれでもない方は、◯◯へ」の◯◯ */
    hoka: Hoka;
    /* hoka の行き先が、開いている記事と同じときに使う */
    hokaJishin?: Hoka;
  };
};

export const CHITEN: Record<ChitenId, Chiten> = {
  a: {
    name: "始める前",
    slugs: ["taishou-shoubyou-kyoukai", "tekio-shogai-shogai-nenkin", "hattatsu-shougai", "kiso-kousei-chigai", "ikura-moraeru", "techou-to-nenkin", "shoubyou-teatekin", "hatachi-mae", "jibun-de-shinsei", "sharoushi-kawaranai-koto", "shinsei-shindoi", "muryou-soudan-psw"],
    kata: {
      nayami: [
        { text: "自分の病名でも、対象になるのか分からない", to: "taishou-shoubyou-kyoukai" },
        { text: "何から始めればいいのか分からない", to: "jibun-de-shinsei" },
        { text: "手続きが多そうで、自分にできる気がしない", to: "shinsei-shindoi" },
      ],
      yobi: [
        { text: "いくら受け取れるのか知りたい", to: "ikura-moraeru" },
        { text: "手帳がないと、申請できないのか", to: "techou-to-nenkin" },
      ],
      hoka: { short: "初診日の確かめ方", to: "/nayami/shoshinbi-karute" },
    },
  },
  b: {
    name: "初診日と書類",
    slugs: ["jushinjokyo-shomeisho", "shoshinbi-haiin", "daisansha-shomei", "shakaiteki-chiyu", "nofu-yoken", "hitsuyou-shorui-seishin", "nenkin-jimusho-soudan", "sokyuu-seikyuu", "ninteibi-jigojusho"],
    kata: {
      nayami: [
        { text: "最初の病院に、もう記録がないと言われた", to: "/nayami/shoshinbi-karute#カルテはないと言われたらもうひとつ聞く" },
        { text: "どこが最初の病院なのか、はっきりしない", to: "/nayami/shoshinbi-karute#最初の病院を思い出せないとき" },
        { text: "保険料を払っていない時期がある。それでも出せるのか", to: "nofu-yoken" },
      ],
      yobi: [
        { text: "最初の病院が、なくなっていた", to: "shoshinbi-haiin" },
        { text: "何をそろえればいいのか分からない", to: "hitsuyou-shorui-seishin" },
      ],
      hoka: { short: "診断書を頼む時期", to: "shindansho-irai-timing" },
    },
  },
  c: {
    name: "診断書を頼む",
    slugs: ["shindansho-tanomikata", "shindansho-irai-timing", "shindansho-ishi-ni-tsutaeru", "shinsatsu-mae-memo", "shindansho-kaitekurenai", "nichijo-seikatsu-7koumoku", "hitorigurashi-furi"],
    kata: {
      nayami: [
        { text: "「診断書をお願いします」と、言い出せない", to: "shindansho-tanomikata" },
        { text: "頼んだのに、書いてもらえない", to: "shindansho-kaitekurenai" },
        { text: "診察では、つい「できています」と答えてしまう", to: "shindansho-ishi-ni-tsutaeru" },
      ],
      yobi: [
        { text: "一人暮らしだと、通らないのではと心配", to: "hitorigurashi-furi" },
        { text: "日常生活の何を見られるのか知りたい", to: "nichijo-seikatsu-7koumoku" },
      ],
      hoka: { short: "診断書を頼む時期", to: "shindansho-irai-timing" },
      hokaJishin: { short: "受け取った診断書の確かめ方", to: "shindansho-kakunin" },
    },
  },
  d: {
    name: "診断書を受け取った",
    slugs: ["shindansho-kakunin", "shindansho-jittai-chigau", "tokyu-hantei-guideline", "shindansho-shurojokyo"],
    kata: {
      nayami: [
        { text: "思っていたより、軽く書かれている気がする", to: "shindansho-jittai-chigau" },
        { text: "自分は何級くらいになるのか知りたい", to: "tokyu-hantei-guideline" },
        { text: "働いていることが、どう書かれているのか気になる", to: "shindansho-shurojokyo" },
      ],
      yobi: [
        { text: "封を開けて、中を見ていいのか分からない", to: "shindansho-kakunin" },
        { text: "家族にしてもらっていることを、どう伝えればいいか", to: "kazoku-enjo-kakikata" },
      ],
      hoka: { short: "申立書の書き方", to: "moushitatesho-kakikata" },
    },
  },
  e: {
    name: "申立書を書いている",
    slugs: ["moushitatesho-kakikata", "moushitatesho-kikan-kugiri", "moushitatesho-mijushin-kikan", "moushitatesho-a4-insatsu", "kazoku-enjo-kakikata"],
    kata: {
      nayami: [
        { text: "昔のことを思い出すのがつらくて、手が止まる", to: "shinsei-shindoi" },
        { text: "期間を、どこで区切ればいいのか分からない", to: "moushitatesho-kikan-kugiri" },
        { text: "書き終えたけれど、これで出していいのか分からない", to: "moushitatesho-a4-insatsu" },
      ],
      yobi: [
        { text: "病院に行っていなかった期間を、どう書けばいいか迷う", to: "moushitatesho-mijushin-kikan" },
        { text: "家族にしてもらっていることを、どう書けばいいか", to: "kazoku-enjo-kakikata" },
      ],
      hoka: { short: "提出先と送り方", to: "teishutsusaki-yuusou" },
    },
  },
  f: { name: "出すところ", slugs: ["teishutsusaki-yuusou"] },
  g: {
    name: "結果を待っている",
    slugs: ["shinsei-kikan", "shinsa-shikumi-nintei-i"],
    kata: {
      nayami: [
        { text: "待っているあいだ、生活のお金がもたない", to: "shoubyou-teatekin" },
        { text: "結果がいつ届くのか分からない", to: "shinsei-kikan" },
        { text: "落ちていたらどうしよう、と毎日考えてしまう", to: "fushikyuu-shinsa-seikyu" },
      ],
      yobi: [
        { text: "審査で、何を見られているのか分からない", to: "shinsa-shikumi-nintei-i" },
        { text: "なぜ落ちる人がいるのか知りたい", to: "fushikyu-85ken" },
      ],
      hoka: { short: "届いたあとの手続き", to: "jukyuugo-tetsuduki" },
    },
  },
  h: {
    name: "結果が届いた",
    slugs: ["jukyuugo-tetsuduki", "fushikyuu-shinsa-seikyu", "fushikyu-85ken"],
    kata: {
      nayami: [
        { text: "不支給だった。もう、できることはないのか", to: "fushikyuu-shinsa-seikyu" },
        { text: "なぜ落ちたのか、理由が分からない", to: "fushikyu-85ken" },
        { text: "通った。このあと、何をすればいいのか", to: "jukyuugo-tetsuduki" },
      ],
      yobi: [
        { text: "手取りでいくらになるのか知りたい", to: "kougin-nenkin-tedori" },
        { text: "働きはじめたら、止まるのか", to: "hatarakinagara" },
      ],
      hoka: { short: "更新のしくみ", to: "koushin-kakuninhodo" },
    },
  },
  i: {
    name: "受け取っている",
    slugs: ["koushin-kakuninhodo", "koushin-hatarakinagara", "hatarakinagara", "shougaisha-koyou-nenkin", "kousei-3kyu-hataraku", "zaitaku-freelance-nenkin", "hikazei-shuunyuu", "gaku-kaitei-seikyuu", "shikyuu-teishi-fukkatsu", "kougin-nenkin-tedori", "sagyousho-hajimeru-tsutaeru", "sagyousho-kayoenai"],
    kata: {
      nayami: [
        { text: "次の更新で止められないか、不安でたまらない", to: "koushin-kakuninhodo" },
        { text: "働き始めたい。年金は止まるのか", to: "koushin-hatarakinagara" },
        { text: "等級が下がった、または止まった", to: "shikyuu-teishi-fukkatsu" },
      ],
      yobi: [
        { text: "症状が重くなった。等級を上げられるのか", to: "gaku-kaitei-seikyuu" },
        { text: "ほかに収入があると、税金や扶養はどうなるのか", to: "hikazei-shuunyuu" },
      ],
      hoka: { short: "受給後の手続き", to: "jukyuugo-tetsuduki" },
    },
  },
};
