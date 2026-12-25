/* コラムの「悩みの入口」。検索から来た人に、そのページを読む人が抱えがちな悩みを3つ見せて、答えのある節へ送る。
   出すのは、ここにスラッグがあるコラムだけ(components/NayamiIriguchi.tsx)。本文を読み終えたころに、画面の下から出るカードで見せる。
   行き先:
   - page: ほかのページの住所
   - heading: 同じページの節の見出しの文。id は、手で組んだページ(shinsei-kikan など)で、その節に付けてある id。
     id を書かないページ(原稿から組むページ)は、見出しの文から id を引く(見出しが無ければビルドが止まる)。 */
export type NayamiTo = { page: string } | { heading: string; id?: string };
export type Nayami = { id: string; text: string; to: NayamiTo };
export type NayamiIriguchiData = {
  audience: string;
  nayami: [Nayami, Nayami, Nayami];
  /* short: 行き先を短く言ったもの。カードの「どれでもない方は、◯◯へ」に使う。audience・text・button は、いまは画面に出していない(あとで使う) */
  hoka: { text: string; button: string; short: string; to: NayamiTo };
};

export const NAYAMI_IRIGUCHI: Record<string, NayamiIriguchiData> = {
  "shinsei-kikan": {
    audience: "出し終えて、結果を待っているあなたへ",
    nayami: [
      { id: "kami", text: "年金機構から紙が届いた。悪い知らせかもしれない", to: { heading: "待っている間にすること", id: "matsu" } },
      { id: "todokanai", text: "出してから3か月たつのに、まだ何も届かない", to: { heading: "3か月を過ぎたら、電話で確かめる", id: "tel" } },
      { id: "fuan", text: "落ちていたらどうしよう、と毎日考えてしまう", to: { heading: "不支給だったとき", id: "fushikyu" } },
    ],
    hoka: { text: "結果が届いたら、どこを見ればよいかを先に知っておきます。", button: "届いたあとの手続きを読む", short: "届いたあとの手続き", to: { page: "/columns/jukyuugo-tetsuduki" } },
  },
  "teishutsusaki-yuusou": {
    audience: "もうすぐ書類を出すあなたへ",
    nayami: [
      { id: "doko", text: "自分の場合、どこに出せばいいのか分からない", to: { heading: "どこに出すか", id: "saki" } },
      { id: "yuusou", text: "窓口に行くのがつらい。郵送で済ませたい", to: { heading: "送り方 5つの手順", id: "okuru" } },
      { id: "fubi", text: "このまま出して、不備で戻ってこないか心配", to: { heading: "出す前に確かめる5つ", id: "kakunin" } },
    ],
    hoka: { text: "出したあと、何が届いて、どのくらい待つのかを先に知っておきます。", button: "出したあとの流れを読む", short: "出したあとの流れ", to: { heading: "出したあと", id: "ato" } },
  },
  "moushitatesho-a4-insatsu": {
    audience: "申立書を仕上げているあなたへ",
    nayami: [
      { id: "kore-de-ii", text: "書き終えたけれど、これで出していいのか分からない", to: { heading: "刷ったあと、書いたあとの確認", id: "kakunin" } },
      { id: "kuichigai", text: "診断書と、書いてあることがちがう気がする", to: { heading: "診断書と、並べて読む", id: "naraberu" } },
      { id: "mijushin", text: "病院に行っていなかった期間を、どう書けばいいか迷う", to: { page: "/columns/moushitatesho-mijushin-kikan" } },
    ],
    hoka: { text: "刷り終えたら、次は提出です。", button: "提出先と送り方を読む", short: "提出先と送り方", to: { page: "/columns/teishutsusaki-yuusou" } },
  },
  "jushinjokyo-shomeisho": {
    audience: "初診日を確かめているあなたへ",
    nayami: [
      { id: "kiroku-nai", text: "最初の病院に、もう記録がないと言われた", to: { heading: "カルテがない、病院がないとき" } },
      { id: "haiin", text: "最初の病院が、なくなっていた", to: { heading: "カルテがない、病院がないとき" } },
      { id: "dore-ga-saisho", text: "何軒も病院を変えていて、どこが最初なのか分からない", to: { heading: "頼む先は「その症状で最初にかかった病院」" } },
    ],
    hoka: { text: "証明書を頼んだら、次は診断書を頼む準備です。", button: "診断書を頼む時期を読む", short: "診断書を頼む時期", to: { page: "/columns/shindansho-irai-timing" } },
  },
  "shinsatsu-mae-memo": {
    audience: "これから診断書を頼むあなたへ",
    nayami: [
      { id: "iidasenai", text: "「診断書をお願いします」と、言い出せない", to: { heading: "渡し方に、特別な言葉は要らない" } },
      { id: "dekiteimasu", text: "診察では、つい「できています」と答えてしまう", to: { heading: "家族がしてくれていることを「できている」に入れない" } },
      { id: "hataraiteiru", text: "働いていると書かれたら、通らないのではと心配", to: { page: "/columns/shindansho-shurojokyo" } },
    ],
    hoka: { text: "伝える中身が決まったら、次は頼む時期です。", button: "診断書を頼む時期を読む", short: "診断書を頼む時期", to: { page: "/columns/shindansho-irai-timing" } },
  },
};
