/* 障害認定日(初診日から1年6か月後の同じ日)。同じ日が無い月に当たるときは、日付を出さない */
import test from "node:test";
import assert from "node:assert/strict";
import { hasNoNinteibi } from "../lib/onaji-hi.ts";
import { fixNinteibi, ninteibiFrom } from "../data/moushitatesho/types.ts";
import { normalize } from "../lib/moushitatesho-storage.ts";
import { nenkinDate, seidoLine, seidoTiming, shoubyou } from "../lib/tsuin-dates.ts";

const CASES = {
  "2020-01-31": "2021-07-31", "2020-03-31": "", "2020-05-31": "", "2019-07-31": "2021-01-31",
  "2019-08-28": "2021-02-28", "2019-08-29": "", "2019-08-30": "", "2019-08-31": "",
  "2022-08-29": "2024-02-29", "2022-08-30": "", "2022-08-31": "",
  "2020-10-31": "", "2020-12-31": "", "2020-02-29": "2021-08-29",
  "2020-10-30": "2022-04-30", "2020-06-15": "2021-12-15", "2020-07-01": "2022-01-01", "2020-12-01": "2022-06-01",
};
test("月の終わりの日", () => {
  for (const [from, to] of Object.entries(CASES)) {
    assert.equal(ninteibiFrom(from), to, from);
    assert.equal(hasNoNinteibi(from), to === "", from);
    const [y, m, d] = from.split("-").map(Number), date = nenkinDate(new Date(y, m - 1, d));
    assert.equal(date === null, to === "", `通院ガイド ${from}`);
  }
});
test("10年分の全部の日で、月がずれない", () => {
  for (let t = Date.UTC(2015, 0, 1); t < Date.UTC(2025, 0, 1); t += 86400000) {
    const from = new Date(t).toISOString().slice(0, 10), to = ninteibiFrom(from);
    if (to) assert.equal(to.slice(8), from.slice(8), from);
    if (to) assert.equal((Number(to.slice(0, 4)) - Number(from.slice(0, 4))) * 12 + Number(to.slice(5, 7)) - Number(from.slice(5, 7)), 18, from);
    if (Number(from.slice(8)) <= 28) assert.ok(to, from);
  }
});
test("年月だけ・空・暦に無い日", () => {
  for (const v of ["", "2020-06", "2020-02-30", "2020-13-01"]) assert.equal(ninteibiFrom(v), "", v);
  assert.equal(hasNoNinteibi("2020-06"), false);
  assert.equal(hasNoNinteibi(""), false);
});
test("前の計算でずれた日が残っている下書きだけ、空欄に戻す", () => {
  assert.equal(fixNinteibi("2019-08-31", "2021-03-03"), "");
  assert.equal(fixNinteibi("2019-08-31", "2021-02-28"), "2021-02-28");
  assert.equal(fixNinteibi("2020-06-15", "2021-12-20"), "2021-12-20");
  assert.equal(normalize({ version: 3, shoshin: "2020-03-31", ninteibi: "2021-10-01" }).ninteibi, "");
  assert.equal(normalize({ version: 3, shoshin: "2020-03-31", ninteibi: "2021-09-30" }).ninteibi, "2021-09-30");
});
test("通院ガイドの2つの道具", () => {
  const now = new Date(2021, 1, 28);
  assert.equal(seidoLine(new Date(2019, 7, 31), now).d18, "—");
  assert.match(seidoLine(new Date(2019, 7, 31), now).note, /年金事務所/);
  assert.equal(seidoLine(new Date(2019, 7, 28), now).d18, "2021年2月28日");
  assert.equal(seidoLine(new Date(2019, 7, 28), now).note, "");
  assert.equal(seidoTiming(new Date(2019, 7, 31), 18, "", now).ready, false);
  assert.equal(seidoTiming(new Date(2019, 7, 31), 18, "", new Date(2021, 2, 1)).ready, true);
  assert.equal(shoubyou("2019-09-10", "", "2019-08-31", now).nenkin.label, null);
  assert.equal(shoubyou("2019-09-10", "", "2019-08-20", now).nenkin.label, "2021年2月20日");
});
