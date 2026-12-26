/* ================= 申立書の「書くときの助け」 文と、文の組み立て(2026-12-26) =================

   **サイトとアプリで、同じファイルを両方に置く。**
     サイト: data/moushitatesho/tasuke.ts   アプリ: src/statement/tasuke.ts
   片方だけを直さない。直したら、もう片方へ写し、`node scripts/check-tasuke-sync.mjs --write` で印を付け直す
   (tests/moushitatesho-tasuke.test.mjs が、印とのちがいを見つける)。

   守ること:
   - 番号を決めない。出すのは、本人が決めるための問いと目安まで。AI は使わない。決まった型だけで文を作る。
   - 「こう書けば通る」「有利になる」とは書かない。目安は、年金機構が決めたものではない。
   - 本人が書いた文は、消さない・言いかえない。
   このファイルは、ほかのファイルを読みこまない(サイトとアプリで、置き場所がちがうため)。 */

/** 0 = 1．障害認定日頃(過去の形)、1 = 2．現在(請求日頃) */
export type Side = 0 | 1;
export type Basho = 'kigae' | 'senmen' | 'toire' | 'nyuyoku' | 'shokuji' | 'sanpo' | 'suiji' | 'sentaku' | 'souji' | 'kaimono' | 'shigoto' | 'fuben' | 'kikan';

/* ---- 日常生活の10項目 ---- */

export type Kaisuu = {
  /** 回数の問い */
  q: string;
  /** 数字のうしろに出す言葉 */
  unit: string;
  /** 入れられる、いちばん大きい数 */
  max: number;
  /** できあがる文の、数字の前(「入浴は週」) */
  head: string;
  /** 0回のときの文。[認定日ごろ, 現在] */
  zero: readonly [string, string];
};
export type Koumoku = { name: string; basho: Basho; q1: string; q2: string; meyasu: string; kaisuu: Kaisuu | null };

const shiteinai = (what: string): readonly [string, string] => [`${what}していなかった。`, `${what}していない。`];

/** 様式の順番。並べかえない。 */
export const KOUMOKU: readonly Koumoku[] = [
  {
    name: '着替え', basho: 'kigae',
    q1: '自分から着替えましたか。',
    q2: '着替えるとき、手助けや声かけが要りましたか。',
    meyasu: '季節や行き先に合う服を選べたか。何日も同じ服のままではなかったか。',
    kaisuu: { q: '週に、何回くらい着替えましたか', unit: '回', max: 35, head: '着替えは週', zero: shiteinai('着替えは') },
  },
  {
    name: '洗面', basho: 'senmen',
    q1: '自分から、歯みがきや洗顔をしましたか。',
    q2: '歯みがきや洗顔をするとき、手助けや声かけが要りましたか。',
    meyasu: 'ひげそりや、髪を整えることもふくみます。言われてからしたか、言われてもできなかったか。',
    kaisuu: { q: '歯みがきは、週に何回くらいしましたか', unit: '回', max: 35, head: '歯みがきは週', zero: shiteinai('歯みがきは') },
  },
  {
    name: 'トイレ', basho: 'toire',
    q1: '行きたいときに、自分で行けましたか。',
    q2: 'トイレのとき、手助けや声かけが要りましたか。',
    meyasu: '間に合わないことや、後始末で手助けが要ることはなかったか。',
    kaisuu: null,
  },
  {
    name: '入浴', basho: 'nyuyoku',
    q1: 'だれにも言われずに、自分から入ろうとしましたか。',
    q2: '入るとき、手助けや声かけが要りましたか。',
    meyasu: '体や髪を洗う、ふいて服を着る、までをふくみます。',
    kaisuu: { q: '週に、何回くらい入れましたか', unit: '回', max: 35, head: '入浴は週', zero: shiteinai('入浴は') },
  },
  {
    name: '食事', basho: 'shokuji',
    q1: '用意された食事を、自分から食べましたか。',
    q2: '食べるとき、手助けや声かけが要りましたか。',
    meyasu: '作ることは「炊事」で答えます。声をかけられないと食べない、食べすぎる、ということはなかったか。精神の障害用の診断書の「適切な食事」は、配膳などの準備もふくみます。',
    kaisuu: { q: '1日に、何回くらい食べましたか', unit: '回', max: 10, head: '食事は1日', zero: ['食事はとっていなかった。', '食事はとっていない。'] },
  },
  {
    name: '散歩', basho: 'sanpo',
    q1: '自分から、外に出ましたか。',
    q2: '外に出るとき、手助けや声かけが要りましたか。',
    meyasu: '一人で出られたか、付きそいが要ったか。家の近くだけか。',
    kaisuu: { q: '週に、何回くらい外に出ましたか', unit: '回', max: 35, head: '外出は週', zero: ['外には出ていなかった。', '外には出ていない。'] },
  },
  {
    name: '炊事', basho: 'suiji',
    q1: '自分から、食事を作りましたか。',
    q2: '食事を作るとき、手助けや声かけが要りましたか。',
    meyasu: '献立を考える、作る、片づける、までをふくみます。火の消し忘れはなかったか。',
    kaisuu: { q: '週に、何回くらい作りましたか', unit: '回', max: 35, head: '炊事は週', zero: ['食事は作っていなかった。', '食事は作っていない。'] },
  },
  {
    name: '洗濯', basho: 'sentaku',
    q1: '自分から、洗濯をしましたか。',
    q2: '洗濯をするとき、手助けや声かけが要りましたか。',
    meyasu: '洗う、干す、取りこむ、たたむ、までをふくみます。たまったままになっていなかったか。',
    kaisuu: { q: '週に、何回くらい洗濯しましたか', unit: '回', max: 35, head: '洗濯は週', zero: shiteinai('洗濯は') },
  },
  {
    name: '掃除', basho: 'souji',
    q1: '自分から、部屋を片づけましたか。',
    q2: '部屋を片づけるとき、手助けや声かけが要りましたか。',
    meyasu: 'ごみ出しもふくみます。ごみや物が、たまったままになっていなかったか。',
    kaisuu: { q: '月に、何回くらい掃除しましたか', unit: '回', max: 62, head: '掃除は月', zero: shiteinai('掃除は') },
  },
  {
    name: '買物', basho: 'kaimono',
    q1: '自分から、買い物に行きましたか。',
    q2: '買い物に行くとき、手助けや声かけが要りましたか。',
    meyasu: '一人で店に行けたか。要るものを選んで、お金を払えたか。買いすぎはなかったか。',
    kaisuu: { q: '週に、何回くらい行きましたか', unit: '回', max: 35, head: '買い物は週', zero: ['買い物には行っていなかった。', '買い物には行っていない。'] },
  },
];
export const Q3 = '手助けや声かけがあれば、できましたか。';

/** 3つの問いの答え。まだ答えていないものは null。 */
export type Kotae = { q1: boolean | null; q2: boolean | null; q3: boolean | null };
export const NO_KOTAE: Kotae = { q1: null, q2: null, q3: null };
/** 答えに当たる選択肢(1〜4)。答えがそろっていなければ null。**ここから番号を選ばない。**本人がボタンを押したときだけ選ぶ。 */
export function ataru({ q1, q2, q3 }: Kotae): 1 | 2 | 3 | 4 | null {
  if (q1 === true) return q2 === null ? null : q2 ? 2 : 1;
  if (q1 === false) return q3 === null ? null : q3 ? 3 : 4;
  return null;
}
/** 言葉は、様式のもの(サイト DAILY_LEVELS_*、アプリ SIDE_WORDS.scale)を渡す。 */
export const ataruBun = (level: number, word: string) => `この答えは、用紙の言葉では「${level} ${word}」に当たります。`;

/** 数字の欄。全角は半角に直す。**大きすぎる数は入れられない**(前の値のまま)。 */
export function kazu(next: string, before: string, max: number): string {
  const v = next.replace(/[０-９]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 0xfee0)).replace(/[^0-9]/g, '').replace(/^0+(?=\d)/, '');
  return v === '' || Number(v) <= max ? v : before;
}

export const kaisuuBun = (k: Kaisuu, side: Side, n: string): string => (n === '' ? '' : Number(n) === 0 ? k.zero[side] : `${k.head}${Number(n)}回ほど。`);

/* ---- 欄へ入れる ---- */

/** 欄へ入れる1つの文。old は「同じ項目の文」。型どおりの形(正規表現)か、前にこの助けが入れた文そのもの。 */
export type Ireru = { bun: string; old?: RegExp | string };
const esc = (v: string) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** 文のはじまり。「昼の入浴は週2回ほど。」のように、本人が前に言葉を足した文には当てない。 */
const HEAD = '(^|[。．！？!?\\n\\s])';
const find = (old: RegExp | string) => new RegExp(`${HEAD}(?:${typeof old === 'string' ? esc(old) : old.source})`);

export const kaisuuOld = (k: Kaisuu): RegExp => new RegExp(`${esc(k.head)}\\d+回ほど。|${esc(k.zero[0])}|${esc(k.zero[1])}`);

/** 同じ項目の文があれば入れかえ、無ければうしろに足す。ほかの文には触らない。 */
export function ireru(text: string, list: readonly Ireru[]): string {
  return list.reduce((now, { bun, old }) => {
    if (bun === '') return now;
    if (old && find(old).test(now)) return now.replace(find(old), (_all, head: string) => head + bun);
    if (find(bun).test(now)) return now;
    return now + (now === '' || /[。．！？!?」）)\s]$/.test(now) ? '' : '。') + bun;
  }, text);
}

/** 本人の答えを、型に入れる前に整える。前後の空白・改行・さいごの「。」だけを取る。言葉は変えない。 */
export const kotaeOf = (v: string) => v.replace(/\s*\n\s*/g, '').trim().replace(/[。．]+$/, '');

/* ---- 仕事の欄 ---- */

export const SHIGOTO = {
  tsuukin: '「車」だけでは伝わりません。自分で運転したか、だれかの送り迎えかも書きます。',
  nissuu: '休んだ日は、数に入れません。',
  haryo: '職場で、してもらっている配慮はありますか',
  kitaku: '家に帰ってからは、どうしていますか',
  kyuushoku: '休職中の方も、ここで答えます。',
  riyuu: '当てはまるものを選びます。ぴったりでなくても、かまいません。',
  sonota: '働こうとして、うまくいかなかったことはありますか',
  sonotaShirushi: '「その他」にも、しるしが付きます。',
  sonotaUe: 'さらに、「その他」の欄に、次の文を入れておくと鮮明に伝わります。',
} as const;
export const haryoBun = (v: string) => (kotaeOf(v) ? `職場では、${kotaeOf(v)}。` : '');
export const kitakuBun = (v: string) => (kotaeOf(v) ? `帰宅後は、${kotaeOf(v)}。` : '');

/* ---- 不便の欄(1日の流れ) ---- */

export const NAGARE = {
  okiru: '朝は、何時ごろに起きますか',
  yoko: '昼のあいだ、横になっている時間はどのくらいですか',
  yokoUnit: '時間くらい',
  yokoMax: 24,
  hanasu: '家族のほかに、人と話すことはありますか',
} as const;
export const okiruBun = (v: string) => (kotaeOf(v) ? `起床は${kotaeOf(v)}。` : '');
export const yokoBun = (n: string, side: Side) => (n === '' ? '' : Number(n) === 0 ? ['昼は横になっていなかった。', '昼は横になっていない。'][side] : `昼は${Number(n)}時間ほど横になって${side === 0 ? 'いた' : 'いる'}。`);
export const YOKO_OLD = /昼は(?:\d+時間ほど横になってい(?:る|た)|横になっていな(?:い|かった))。/;
export const hanasuBun = (v: string) => (kotaeOf(v) ? `家族以外と話すのは${kotaeOf(v)}。` : '');

/* ---- どの画面でも使う文 ---- */

/** 様式の欄の名前。[認定日ごろ, 現在] */
export const FUBEN_NA: readonly [string, string] = ['不便に感じたこと', '不便に感じていること'];
export const CHOUSHI_NA = '仕事中や仕事が終わった時の身体の調子';

export const BUN = {
  open3: '迷ったら、3つの問いで決める',
  kimeru: '決めるのは、あなたです。ちがうと思ったら、上で選び直せます。',
  bangou: 'この番号にする',
  hai: 'はい',
  iie: 'いいえ',
  ireru: 'この文を入れる',
  irenai: '入れない',
  ippai: '欄がいっぱいです。入れる文を減らすか、欄の文を短くしてください。',
  fudan: ['いちばんいい日ではなく、ふだんの日で考えます。', '実際より重くも、軽くも書きません。'],
  kazoku: '家族がしてくれていることは、「家族がいなかったら、自分でしていたか」で考えます。',
  shindansho: '精神の障害用の診断書は、この考え方で書かれます。そろえておくと、食いちがいが減ります。',
} as const;
export const kaisuuUe = (side: Side) => `さらに、「${FUBEN_NA[side]}」の欄に、次の文を入れておくと鮮明に伝わります。`;
export const nokori = (n: number) => `この欄は、あと${n}字入ります`;
export const jimade = (n: number) => `${n}字まで`;

/** サイトだけ・アプリだけの文 */
export const SITE = {
  fudan: 'いちばんいい日ではなく、ふだんの日で答えます。実際より重くも、軽くも書きません。',
  shokuji: '食事は、用意されたものを自分から食べられていますか',
  shokujiNote: '食事（作ることは、次の「炊事」で答えます）',
  zenbu: ['日常生活が、全部「ひとりでできる」になっている方へ。', '期間ごとに書いた困りごとと、合っていますか。もう一度、見てみてください。'],
  ranUe: 'この欄に、次の文を入れておくと鮮明に伝わります。',
  open2: '書けないときは、2つの問いに答える',
  open1: '書けないときは、問いに答える',
  openKikan: ['書けないときは、4つの問いに答える', '書けないときは、3つの問いに答える'],
  ireta: '欄に入れました。',
  irenakatta: '入れていません。',
  honrai: '1だけ書く(様式の「1．障害認定日頃」だけ。障害認定日から1年以内に請求する場合)',
  honraiNote: '「いまの生活」に書いたことは、用紙には出ません。消えずに残ります。',
  fubenOpen: '書くことが思いつかないときは',
  fubenUe: '「何もしていない」ことも、書く中身です。1日の流れを、順に聞きます。',
  fubenShita: '上の10項目で入れた文も、ここに集まります。自分の言葉に直せます。',
  mikurabe: '印刷の前に、診断書と見比べる',
} as const;
export const APP = {
  zenbu: ['裏面が、全部「1」になっている方へ。', '表の面に書いた困りごとと、合っていますか。もう一度、見てみてください。'],
  choushiUe: `さらに、「${CHOUSHI_NA}」の欄に、次の文を入れておくと鮮明に伝わります。`,
  fubenUe: ['「何もしていないので、書くことがない」。そう感じる方が多い欄です。', '何もできていないこと自体が、書く中身です。1日の流れを、順に聞きます。'],
  fubenShita: '10項目で答えた回数も、ここに入ります。文は、あとで自分の言葉に直せます。',
  mikurabe: '診断書と、見比べる',
  kokomade: '今日はここまで（書いた所は残ります）',
} as const;

/* ---- 表の面(期間ごとに書く) ---- */

export const KIKAN = {
  kankaku: 'どのくらいの間隔で、通っていましたか',
  shoujou: 'どんな症状がありましたか',
  komatta: '生活で、困ったことは何でしたか',
  dekinai: 'そのとき、何ができませんでしたか。',
  shigoto: '仕事や学校は、どうしていましたか',
  ireru: '答えを文にして入れる',
  omoidasu: '思い出せないとき',
  tegakari: 'お薬手帳、診察券、領収書、スマホの写真、家族の記憶が手がかりになります。',
} as const;
/** year は、その期間の始まりの年。分からなければ、指示の例の2019年。 */
export const seikaku = (from: string) => `正確な日が分からなければ、「${/^\d{4}/.test(from) ? from.slice(0, 4) : '2019'}年の春ごろ」で書けます。`;

/** 期間の答えを、順につなぐ。空の答えは飛ばす。 */
export const tsunagu = (answers: readonly string[]) => answers.map(kotaeOf).filter(Boolean).map((v) => `${v}。`).join('');

/* 気持ちの言葉だけの答えか。決まった一覧だけで見る。AI では見ない。
   「死にたい」などの言葉は、わざと入れていない(「何ができませんでしたか」と返さないため)。 */
export const KIMOCHI: readonly string[] = [
  'つら', '辛', 'しんど', '苦し', 'くるし', 'きつ', '悲し', 'かなし', 'こわ', '怖', '寂し', 'さびし', 'さみし', '淋し', 'むなし', '虚し', 'だる', 'ゆううつ', '憂うつ', '憂鬱',
  '大変', 'たいへん', '不安', '心配', '最悪', 'いや', '嫌',
  '落ち込', '落ちこ', 'おちこ', '疲れ', 'つかれ', 'イライラ', 'いらいら', '泣い', 'もやもや', 'モヤモヤ',
];
/** 気持ちの言葉に付いてもよい、飾りの言葉。これだけが残ったときも「気持ちの言葉だけ」とみなす。 */
export const KAZARI: readonly string[] = [
  'とにかく', 'とても', 'すごく', 'ほんとうに', '本当に', 'ほんとに', 'かなり', 'ひどく', 'ずっと', 'いつも', '毎日', 'まいにち', 'ただ', 'もう', '全部', 'ぜんぶ', 'すべて', '何もかも', 'いろいろ',
  '気持ち', '気分', 'こころ', '心', '体', 'からだ', '生活', '日々', 'そして', 'それに', 'また', 'こと', 'です', 'でした', 'だった', 'だ',
];
const GOBI: readonly string[] = ['いです', 'いでした', 'かったです', 'かった', 'くて', 'くなった', 'く', 'い', 'さ', 'だったです', 'でした', 'だった', 'だ', 'で', 'な', 'になった', 'んでいた', 'んだ', 'んで', 'みがひどかった', 'みました', 'みやすかった', 'みやすい', 'み', 'むことが多かった', 'む', 'ていました', 'ていた', 'て', 'ました', 'た', 'やすかった', 'やすい', 'していた', 'した', 'して', 'する', 'がひどかった', 'が強かった', 'でいっぱいだった', 'ばかり'];
const alternatives = (list: readonly string[]) => [...list].sort((a, b) => b.length - a.length).map(esc).join('|');
const KIMOCHI_RE = new RegExp(`(?:${alternatives(KIMOCHI)})(?:${alternatives(GOBI)}|)`, 'g');
const KAZARI_RE = new RegExp(alternatives(KAZARI), 'g');
export function kimochiDake(v: string): boolean {
  const plain = v.replace(/[\s、。，．・…！？!?「」（）()ー〜～]/g, '');
  if (plain === '') return false;
  const rest = plain.replace(KIMOCHI_RE, '|');
  return rest !== plain && rest.replace(KAZARI_RE, '').replace(/[がはもでとのにをし|]/g, '') === '';
}

/* ---- 最後に、診断書と見比べる ---- */

export const MIKURABE = {
  ue: '診断書の写しを横に置いて、5つを見比べます。',
  itsutsu: [
    '発病した時期と、初めて病院にかかった日',
    '通っていた病院の名前と、通っていた期間',
    '働いているかどうか、仕事の内容、休みがちな様子',
    '食事、身のまわりのこと、お金の管理、通院が、どこまで一人でできるか',
    'だれと暮らしていて、どんな手助けを受けているか',
  ],
  chigai: '食いちがいを見つけたら',
  chigaiBun: [
    'どちらが実際に合っているかを考えます。申立書がちがっていたら、申立書を直します。',
    '診断書がちがっていたら、申立書を合わせるのではなく、主治医に伝えます。',
  ],
  insatsu: '印刷へ進む',
  ato: 'まだ診断書がない（あとで見比べる）',
} as const;

/** 10項目が、全部1番目の選択肢か。 */
export const zenbuIchi = (daily: Readonly<Record<number, number | undefined>>): boolean => KOUMOKU.every((_, i) => daily[i] === 1);
