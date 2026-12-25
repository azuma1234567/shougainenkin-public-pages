/* 開いた端末の見分け(/dougu/moushitatesho の入口の出し分け。2026-12-26)。
   - iphone: iPhone・iPad(iPod touch も)。iPad は Mac を名乗るので、指の数で見分ける
   - android: Android のスマホ・タブレット
   - hoka: それ以外(パソコンなど)。見分けられないときと、検索エンジンなどの巡回も、ここ
   巡回を分けるのは、Google のスマホ用の巡回が Android を名乗るため。検索には、いつもの形(「はじめる」が主役)を見せる。
   同じ決まりを、画面を描く前の短いスクリプト(KATA_JS)と、部品(kataOf)の両方で使う。決まりはここだけに書く。 */
export const KATA = ["iphone", "android", "hoka"] as const;
export type Kata = (typeof KATA)[number];

/* 巡回・リンクの下見の名乗り。Cubot は Android のスマホの会社なので、先に消してから見る */
const CUBOT = "cubot";
const JUNKAI = "bot|crawl|spider|slurp|inspectiontool|googleother|mediapartners-google|apis-google|google-read-aloud|facebookexternalhit|ia_archiver|headless";
/* Windows Phone は、iPhone と Android の両方を名乗る */
const HOKA = "windows phone";
const IPHONE = "iPhone|iPad|iPod";
const ANDROID = "Android";

export type Tanmatsu = { userAgent?: string; platform?: string; maxTouchPoints?: number };

export function kataOf(nav: Tanmatsu | undefined): Kata {
  const ua = nav?.userAgent ?? "";
  if (!ua || new RegExp(JUNKAI, "i").test(ua.replace(new RegExp(CUBOT, "gi"), "")) || new RegExp(HOKA, "i").test(ua)) return "hoka";
  if (new RegExp(IPHONE).test(ua) || (nav?.platform === "MacIntel" && (nav.maxTouchPoints ?? 0) > 1)) return "iphone";
  return new RegExp(ANDROID).test(ua) ? "android" : "hoka";
}

/* 上と同じことをする、ブラウザの古い版でも動く式(値は "iphone" / "android" / "hoka")。tests/iriguchi.test.mjs が、2つの答えをくらべる */
export const KATA_JS = `(function(n){var u=n.userAgent||"";if(!u||/${JUNKAI}/i.test(u.replace(/${CUBOT}/gi,""))||/${HOKA}/i.test(u))return"hoka";if(/${IPHONE}/.test(u)||n.platform==="MacIntel"&&n.maxTouchPoints>1)return"iphone";return/${ANDROID}/.test(u)?"android":"hoka"})(navigator)`;
