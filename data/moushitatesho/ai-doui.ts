/* ================= 申立書の道具で AI を使うときの、同意の文と設定(2026-12-28) =================

   **送り先の書き方は2通り。**切りかえは、環境変数 NEXT_PUBLIC_MOUSHITATE_AI の1つだけ。
     claude … ふだんは Claude。うまく使えないとき・1日の上限をこえたときは OpenAI(決めなければ、これ)
     openai … 全部 OpenAI。Claude の前払いが切れて、払わないと決めたとき
     off    … AI のボタンを出さない
   同意の画面・道具の説明・プライバシーポリシーの「送り先」は、どれもここから出す(食いちがわないように)。
   切りかえると同意の版も変わるので、前に同意した人にも、もう1回たずねる。
   サーバー(/api/web/statement)は、届いた同意の版を見て送り先を決める。「OpenAI へ」に同意した人の答えは、Claude へは送らない。

   **ここの文を変えたら、版(VERSION)を上げる。**サーバーの lib/web-statement/input.ts の WEB_CONSENT も同じ値にする。 */
export type AiMain = "claude" | "openai";
const SETTEI = process.env.NEXT_PUBLIC_MOUSHITATE_AI || "claude";
/* 確認のしくみ(Turnstile)の鍵が無いときも、ボタンを出さない(押しても必ず失敗するため) */
export const AI_ON = (SETTEI === "claude" || SETTEI === "openai") && !!process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
export const AI_MAIN: AiMain = SETTEI === "openai" ? "openai" : "claude";
export const VERSION: Record<AiMain, string> = { claude: "web-1-claude", openai: "web-1-openai" };
export const DOUI_VERSION = VERSION[AI_MAIN];

export const AI_LIMITS = { tsuki: 20, moto10fun: 10, motoHi: 40, zentaiHi: 30 } as const;

export const OKURISAKI: Record<AiMain, string> = {
  claude: "当サイトの中継サーバー（米国）を通して、米国の Anthropic 社の AI（Claude）へ送ります。うまく使えないときや、1日に使える回数をこえたときは、米国の OpenAI 社の AI へ送ります。このときは、同じ答えが両方へ送られることがあります。",
  openai: "当サイトの中継サーバー（米国）を通して、米国の OpenAI 社の AI へ送ります。",
};

export const douiOf = (main: AiMain) => ({
  title: "AIに送る前に、確かめてください",
  items: [
    ["送るもの", "この期間の、質問への答えと、書き足した文。病院の名前、期間の年月、受診していたかどうか、傷病名。"],
    ["送らないもの", "氏名、住所、電話番号、基礎年金番号。ほかの期間の中身。ただし、自由に書く欄に書いたことは、そのまま送られます。氏名や住所は書かないでください。電話番号や年金番号らしい数字があるときは、送る前に止めます。"],
    ["送り先", OKURISAKI[main]],
    ["何のために", "答えを、申立書の欄に入る文につなぐためです。つらい気持ちが書かれているときに、相談窓口を案内するためにも使います。ほかの目的には使いません。"],
    ["残るもの", "当サイトのサーバーに、答えや文の中身は残しません。使った回数、かかった時間、匿名の番号などは残ります。AIの会社には、原則30日まで残ることがあります。"],
    ["人の操作かどうかの確認", "いたずらを防ぐため、同意したあとに、米国の Cloudflare 社の確認のしくみ（Turnstile）を読みこみます。IPアドレスとブラウザの情報が、Cloudflare 社へ送られます。書いた中身は送りません。"],
    ["同意しなくても", "AIを使わずに、最後まで書いて印刷できます。"],
  ] as const,
  /* 外国にある会社への提供(個人情報保護法28条)。同意の前に、制度と会社の取扱いを確かめてもらう。うしろに、リンクが続く */
  gaikoku: { mae: "米国の会社へ送ります。個人情報の制度は、日本とちがいます。同意する前に、", link: "米国の制度と、AIの会社の取扱い", ato: "を確かめてください。" },
  waku: "AIは、あなたの答えを文につなぐだけです。答えていないことは足さないように頼んでいますが、まれに足すことがあります。できた文は、かならず自分で読んで、ちがう所を直してください。",
  doui: "同意して、AIに送る",
  nashi: "AIを使わずに、文にする",
  chiisai: "同意は、いつでも取り消せます。くわしくは、",
});
export const DOUI = douiOf(AI_MAIN);

/* 道具の中の、AI の文 */
export const AI = {
  tsunagu: "AIに、文章につないでもらう",
  chiisai: ["AIを使うときだけ、この期間の答えを外部に送ります。はじめての時は、送る中身を確かめる画面が出ます。", "AIを使わなくても、最後まで書いて印刷できます。"],
  kakanaide: "氏名や住所は、書かないでください。",
  jiyuu: "AIを使うときは、ここに書いたことも送られます。氏名、住所、電話番号、年金番号は書かないでください。",
  okuruMiru: "この期間で、送る中身を見る",
  matsu: "文につないでいます。30秒ほどかかることがあります。",
  yameru: "やめる",
  yameta: "やめました。答えは、残っています。",
  mouichido: "もう一度つないでもらう",
  ato: (n: number) => `AIは、今月あと${n}回 使えます。`,
  nokotteiru: "書いた答えは、残っています。AIを使わずに、文にすることもできます。",
  tashita: "この言葉は、あなたの答えにありません",
  tashitaNote: "本当のことなら、そのままでかまいません。ちがうなら、直してください。",
  tashitaNai: "あなたの答えに無い言葉は、見つかりませんでした。見のがしもあるので、かならず自分で読んで確かめてください。",
  mihon: "見本のため、AIには送っていません。用意した文を出しています。",
  tsurai: "つらい気持ちが書かれているようです。いま話したいときは、相談できる所があります。",
  tsuraiGo: "相談窓口を見る",
  torikeshi: "AIの同意を取り消す",
  douiChuu: "この端末では、AIへ送ることに同意しています。",
  torikeshita: "同意を取り消しました。次にAIを使うときは、もう一度たずねます。",
} as const;

/* うまくいかないときの、理由の文。どれにも、うしろに AI.nokotteiru が続く */
export const AI_KOMATTA = {
  tanmatsu: `今月AIを使える回数は、ここまでです。AIは、ひと月に${AI_LIMITS.tsuki}回まで使えます。翌月になると、また使えます。`,
  moto: "短い時間に、たくさん使われています。少し時間をおいて、もう一度お試しください。",
  zentai: "今日は、AIを使う人が多く、ここまでになりました。明日になると、また使えます。",
  bangou: "電話番号や年金番号らしい数字があります。AIに送る前に止めました。その数字を消して、もう一度押してください。",
  nagai: "答えが長いため、AIに送れません。少し短くしてから、もう一度押してください。",
  hito: "人の操作かどうかを、確かめられませんでした。ページを開き直して、もう一度お試しください。",
  tsuushin: "通信できませんでした。電波の良い所で、もう一度お試しください。",
  shippai: "AIが、うまく文を作れませんでした。時間をおいて、もう一度お試しください。",
  tomatteiru: "いまは、AIを使えません。",
  hozon: "同意を、この端末に残せませんでした。AIには送っていません。",
} as const;
export type Komatta = keyof typeof AI_KOMATTA;
