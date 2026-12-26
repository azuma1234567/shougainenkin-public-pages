/* コラムの「悩みの入口」の、個別の指定。ここにスラッグがあるコラムは、地点の型(data/nayami-chiten.ts)より、ここの中身を優先する。
   ほかのコラムを個別の中身に変えるときは、ここに同じ形で足すだけでよい。本文を読み終えたころに、画面の下から出るカードで見せる。
   行き先(to)は、すべて別のページの住所(2026-12-25。同じページの節へは送らない)。「#…」を付ければ、そのページの節へ行く。
   行き先は、今ある記事だけ(新しいページは作らない)。 */
export type Nayami = { id: string; text: string; to: string };
export type NayamiIriguchiData = {
  audience: string;
  nayami: [Nayami, Nayami, Nayami];
  /* short: 行き先を短く言ったもの。カードの「どれでもない方は、◯◯へ」に使う。audience・text・button は、いまは画面に出していない(あとで使う) */
  hoka: { text: string; button: string; short: string; to: string };
};

export const NAYAMI_IRIGUCHI: Record<string, NayamiIriguchiData> = {
  "shinsei-kikan": {
    audience: "出し終えて、結果を待っているあなたへ",
    nayami: [
      { id: "okane", text: "待っているあいだ、生活のお金がもたない", to: "/columns/shoubyou-teatekin" },
      { id: "shinsa", text: "審査で、何を見られているのか分からない", to: "/columns/shinsa-shikumi-nintei-i" },
      { id: "fuan", text: "落ちていたらどうしよう、と毎日考えてしまう", to: "/columns/fushikyuu-shinsa-seikyu" },
    ],
    hoka: { text: "結果が届いたら、どこを見ればよいかを先に知っておきます。", button: "届いたあとの手続きを読む", short: "届いたあとの手続き", to: "/columns/jukyuugo-tetsuduki" },
  },
  "teishutsusaki-yuusou": {
    audience: "もうすぐ書類を出すあなたへ",
    nayami: [
      { id: "doko", text: "自分の場合、どこに出せばいいのか分からない", to: "/columns/nenkin-jimusho-soudan" },
      { id: "yuusou", text: "窓口に行くのがつらい。郵送で済ませたい", to: "/columns/shinsei-shindoi" },
      { id: "fubi", text: "このまま出して、不備で戻ってこないか心配", to: "/columns/shinsa-shikumi-nintei-i#提出前の最終チェック-認定医の目で読み直す8項目" },
    ],
    hoka: { text: "出したあと、何が届いて、どのくらい待つのかを先に知っておきます。", button: "出したあとの流れを読む", short: "出したあとの流れ", to: "/columns/shinsei-kikan" },
  },
  "moushitatesho-a4-insatsu": {
    audience: "申立書を仕上げているあなたへ",
    nayami: [
      { id: "kore-de-ii", text: "書き終えたけれど、これで出していいのか分からない", to: "/columns/moushitatesho-kakikata" },
      { id: "kuichigai", text: "診断書と、書いてあることがちがう気がする", to: "/columns/shindansho-jittai-chigau" },
      { id: "mijushin", text: "病院に行っていなかった期間を、どう書けばいいか迷う", to: "/columns/moushitatesho-mijushin-kikan" },
    ],
    hoka: { text: "刷り終えたら、次は提出です。", button: "提出先と送り方を読む", short: "提出先と送り方", to: "/columns/teishutsusaki-yuusou" },
  },
  "jushinjokyo-shomeisho": {
    audience: "初診日を確かめているあなたへ",
    nayami: [
      { id: "kiroku-nai", text: "最初の病院に、もう記録がないと言われた", to: "/nayami/shoshinbi-karute#カルテはないと言われたらもうひとつ聞く" },
      { id: "haiin", text: "最初の病院が、なくなっていた", to: "/columns/shoshinbi-haiin" },
      { id: "dore-ga-saisho", text: "何軒も病院を変えていて、どこが最初なのか分からない", to: "/nayami/shoshinbi-karute#最初の病院を思い出せないとき" },
    ],
    hoka: { text: "証明書を頼んだら、次は診断書を頼む準備です。", button: "診断書を頼む時期を読む", short: "診断書を頼む時期", to: "/columns/shindansho-irai-timing" },
  },
  "shinsatsu-mae-memo": {
    audience: "これから診断書を頼むあなたへ",
    nayami: [
      { id: "iidasenai", text: "「診断書をお願いします」と、言い出せない", to: "/columns/shindansho-tanomikata" },
      { id: "dekiteimasu", text: "診察では、つい「できています」と答えてしまう", to: "/columns/shindansho-ishi-ni-tsutaeru" },
      { id: "hataraiteiru", text: "働いていると書かれたら、通らないのではと心配", to: "/columns/shindansho-shurojokyo" },
    ],
    hoka: { text: "伝える中身が決まったら、次は頼む時期です。", button: "診断書を頼む時期を読む", short: "診断書を頼む時期", to: "/columns/shindansho-irai-timing" },
  },
};
