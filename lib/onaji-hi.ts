/* 「初診日から1年6か月後の、同じ日」(2026-12-26)。
   8月31日の18か月後のように、その月に同じ日が無いときは null。月の終わりの日か、次の月の1日かを
   公式の資料で確かめられていないので、日付は出さず、本人に確かめてもらう(申立書のアプリと同じ決まり)。
   Date に足し算させると、2月31日が3月3日にずれるので、ここでは使わない。 */
export const NINTEI_MONTHS = 18;

/* v は YYYY-MM-DD。日が無い(年月だけ)・暦に無い日も null */
export function sameDayAfter(v: string, months: number): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec((v ?? "").trim());
  if (!m) return null;
  const [y, mo, d] = m.slice(1).map(Number), at = y * 12 + mo - 1 + months;
  const daysIn = (n: number) => new Date(Date.UTC(Math.floor(n / 12), (n % 12) + 1, 0)).getUTCDate();
  if (mo < 1 || mo > 12 || d < 1 || d > daysIn(y * 12 + mo - 1) || d > daysIn(at)) return null;
  return `${String(Math.floor(at / 12)).padStart(4, "0")}-${String((at % 12) + 1).padStart(2, "0")}-${m[3]}`;
}

/* 日まで入っているのに、1年6か月後に同じ日が無いか。画面に、空欄の理由を出すとき */
export const hasNoNinteibi = (shoshin: string) => /^\d{4}-\d{2}-\d{2}$/.test((shoshin ?? "").trim()) && sameDayAfter(shoshin, NINTEI_MONTHS) === null;

/* 今日(now)が、障害認定日から1年たっていないか。「1だけ書く」を出すとき(記載要領: 1年以上離れているときは、1と2の両方)。
   障害認定日がまだ来ていない・入っていないときは false */
export function within1Year(ninteibi: string, now: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ninteibi) || now < ninteibi) return false;
  return now < (sameDayAfter(ninteibi, 12) ?? `${Number(ninteibi.slice(0, 4)) + 1}-03-01`);   // 2月29日の1年後だけ、同じ日が無い
}
