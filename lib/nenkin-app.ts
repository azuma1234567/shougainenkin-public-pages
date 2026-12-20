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
