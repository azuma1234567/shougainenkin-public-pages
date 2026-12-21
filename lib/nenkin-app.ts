/* 障害年金のアプリ(1.0.8 から、申立書を書き上げるためのアプリ)の名前と、紹介ページ(/app)の題と説明。
   サイトの名前(lib/constants.ts の SITE_NAME)とは別。App Store の名前を変えたら、ここも直す。 */
export const NENKIN_APP = {
  name: "障害年金の申立書作成",
  homeName: "申立書",
  path: "/app",
  title: "障害年金の申立書作成｜病歴・就労状況等申立書を書いて印刷できる無料アプリ",
  description:
    "病歴・就労状況等申立書を、質問に答えながら最後まで書き上げる無料のiPhoneアプリ。年金事務所の様式のままPDFにして印刷できます。アカウント登録は不要です。",
} as const;

/* 新しい版(1.0.8)が App Store に出るまでの断り書き(2026-12-21)。
   1.0.8 は 2026-12-21 に App Store に出たので、false にして2か所とも消した。(文と設定はここだけ) */
const BEFORE_RELEASE: boolean = false;
export const BEFORE_RELEASE_NOTE = {
  /** /app のいちばん上 */
  app: BEFORE_RELEASE ? "新しい版（1.0.8）は、まもなく配信します。いま App Store にあるのは前の版で、このページの画面とはちがいます。" : "",
  /** /support「AIの回数上限に達しました」の答えの最後 */
  support: BEFORE_RELEASE ? "前の版（1.0.7 まで）は、ひと月に合計400回までです。" : "",
};
