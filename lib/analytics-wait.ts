/* 海外のボットを GA4 の数字にまぜないための、待つかどうかの判定(2026-12-29。使うのは components/Analytics.tsx)。
   navigator.webdriver では見分けられないボットが、開いてすぐ・操作なしで数えられていた。
   端末の時間帯が日本でない人だけ、最初の操作があるまで gtag.js を読み込まない。
   - ページの表示は変えない(遮断はしない)
   - 時間帯は、ここで見るだけ。GA4 へは送らない */
const JAPAN = "Asia/Tokyo";

const deviceTimeZone = (): unknown => Intl.DateTimeFormat().resolvedOptions().timeZone;

/** 最初の操作まで待つか。時間帯が分からないときは、日本の人を落とさないよう、待たない(今までどおり数える) */
export function waitsForInteraction(getTimeZone: () => unknown = deviceTimeZone): boolean {
  try {
    const timeZone = getTimeZone();
    /* Etc/Unknown は、端末の時間帯が分からないときにブラウザが返す名前 */
    if (typeof timeZone !== "string" || timeZone.trim() === "" || timeZone === "Etc/Unknown") return false;
    return timeZone !== JAPAN;
  } catch {
    return false;
  }
}

/* scroll は、人が触らなくても起きる(#つきの住所・位置の復元・スクリプト)ので入れない */
export const INTERACTION_EVENTS = ["pointerdown", "touchstart", "keydown", "wheel"] as const;

/** 最初の操作で、1回だけ callback を呼ぶ。返り値は、待つのをやめる関数 */
export function onFirstInteraction(target: EventTarget, callback: () => void): () => void {
  const options = { capture: true, passive: true };
  const stop = () => {
    for (const name of INTERACTION_EVENTS) target.removeEventListener(name, first, options);
  };
  const first = () => {
    stop();
    callback();
  };
  for (const name of INTERACTION_EVENTS) target.addEventListener(name, first, options);
  return stop;
}
