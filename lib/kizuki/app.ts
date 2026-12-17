/* 運営者のもうひとつのアプリ(App Store ID 6845470737)の、版が変わると変わる事実。
   紹介ページ(app/kizuki/page.tsx)・/app からのリンク・構造化データ・llms.txt は、すべてここを読む。
   値は版 1.0.3(名前「こころのストレスチェック・メンタル日記」、13歳以上)に合わせてある(2026-12-17)。
   1.0.3 が App Store に出るまでは、この変更を push しない(1.0.2 のままの App Store と食い違うため)。
   /kizuki/support・privacy・terms の3ページの名前は、文書の側で別に決まっているので、ここを読まない(lib/kizuki/page.ts)。 */
const APP_ID = "6845470737";

export const KIZUKI_APP = {
  id: APP_ID,
  name: "こころのストレスチェック・メンタル日記",
  /* 使える人の年齢 */
  age: "13歳以上",
  /* 対応する OS */
  os: "iOS 16.4以降",
  /* 画面のボタンのリンク。App Store Connect で作ったキャンペーンリンク(ct=site_kizuki)。
     App Store Connect が出す /app/apple-store/id… の形は、パソコンのブラウザでは開けない(2026-12-17 に確認)ので、/jp/app/id… にする。
     クリックの計測(lib/app-store-click.ts)は URL の中の ID で見分けるので、リンクの形を変えても直さなくてよい。 */
  storeUrl: `https://apps.apple.com/jp/app/id${APP_ID}?pt=129162943&ct=site_kizuki&mt=8`,
  /* セルフチェック(/check)の結果の下のボタン。どのページから来たかを App Store Connect で分けるため、印(ct)だけ変える。 */
  checkStoreUrl: `https://apps.apple.com/jp/app/id${APP_ID}?pt=129162943&ct=site_check&mt=8`,
  /* 構造化データに書く、計測の印が付かない App Store のページ */
  canonicalStoreUrl: `https://apps.apple.com/jp/app/id${APP_ID}`,
} as const;

export const KIZUKI_PATH = "/kizuki";
