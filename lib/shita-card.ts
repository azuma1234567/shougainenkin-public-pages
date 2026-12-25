/* 下から出るカード(悩みのカード・社労士に頼むカード)に共通の、出してよいかの決まり。検査は tests/tanomu.test.mjs */
export const DISMISS_DAYS = 7;
export const COUNT_MAX = 3;
/* この訪問で出した回数。2つのカードを合わせて数える(名前は、悩みのカードのときのまま) */
export const COUNT_KEY = "nayami-card-count";

export const today = () => new Date().toISOString().slice(0, 10);

/* 閉じてから7日たっていなければ true。saved は、閉じた日付 */
export function dismissedRecently(saved: string | null, now: string = today()): boolean {
  if (!saved || !/^\d{4}-\d{2}-\d{2}$/.test(saved)) return false;
  return (Date.parse(now) - Date.parse(saved)) / 86400000 < DISMISS_DAYS;
}
export const canShowMore = (count: number): boolean => count < COUNT_MAX;
