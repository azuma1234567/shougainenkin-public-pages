// 期間の分け方・5年の注意・文字数の目安・印刷の前の確認(2026-12-19 段階E-1)
import assert from "node:assert/strict";
import test from "node:test";
import { CONT_FRONT, MAIN_FRONT } from "../data/moushitatesho/layout.ts";
import { emptyState, newWaku } from "../data/moushitatesho/types.ts";
import { capacityOf, countChars, isOver5Years, monthsIn, printChecks, splitPeriod } from "../lib/moushitatesho-periods.ts";

const w = (o) => ({ ...newWaku(), ...o });
const NOW = "2026-12";

test("ちょうど5年は出ない。1か月でもこえたら出る。「現在」は今月まで数える", () => {
  assert.equal(monthsIn({ from: "2015-04", to: "2020-03" }, NOW), 60);
  assert.equal(isOver5Years({ from: "2015-04", to: "2020-03" }, NOW), false);
  assert.equal(isOver5Years({ from: "2015-04", to: "2020-04" }, NOW), true);
  assert.equal(isOver5Years({ from: "2022-01", to: "" }, NOW), false);
  assert.equal(isOver5Years({ from: "2021-12", to: "" }, NOW), true);
  assert.equal(isOver5Years({ from: "", to: "2020-04" }, NOW), false);
});

test("2つに分ける。月はすきまなくつながり、書いた文は1字も減らない", () => {
  const src = w({ from: "2020-01", to: "", kikan: "B病院", text: "本文\n\n【仕事のこと】\n事務", work: true });
  const [a, b] = splitPeriod(src, NOW);
  assert.deepEqual([a.from, a.to, b.from, b.to], ["2020-01", "2023-06", "2023-07", ""]);
  assert.equal(a.text, src.text);
  assert.equal(a.id, src.id);
  assert.notEqual(b.id, src.id);
  assert.deepEqual([b.text, b.kikan, b.jushin, b.work], ["", "B病院", true, true]);
});

test("どの長さでも、分けた2つの月数の合計は、もとと同じ", () => {
  for (let y = 2000; y <= 2026; y += 1) for (const m of ["01", "06", "12"]) for (const to of ["2026-12", "2026-01", ""]) {
    const src = { from: `${y}-${m}`, to }, two = splitPeriod(w(src), NOW);
    if (monthsIn(src, NOW) < 2) { assert.equal(two, null); continue; }
    assert.equal(monthsIn(two[0], NOW) + monthsIn(two[1], NOW), monthsIn(src, NOW));
    assert.ok(two[0].to < two[1].from && two[0].from <= two[0].to);
  }
});

test("はじめの月が無い・1か月だけのときは、分けない", () => {
  assert.equal(splitPeriod(w({ from: "", to: "2020-01" }), NOW), null);
  assert.equal(splitPeriod(w({ from: "2020-01", to: "2020-01" }), NOW), null);
  assert.equal(splitPeriod(w({ from: "2020-05", to: "2020-01" }), NOW), null);
});

test("文字数の目安は、欄の大きさから出す", () => {
  assert.equal(capacityOf(MAIN_FRONT.rows[0].body, 10.5), 410);
  assert.equal(capacityOf(MAIN_FRONT.rows[0].body, 9), 540);
  assert.equal(capacityOf(CONT_FRONT.rows[0].body, 10.5), 140);
  assert.equal(capacityOf(CONT_FRONT.rows[0].body, 9), 190);
  assert.equal(countChars("あい\nう😀"), 4);
});

test("印刷の前の確認。空の下書きでは4つとも「まだ」、ぜんぶ書けば4つとも書けた", () => {
  const s = emptyState();
  assert.deepEqual(printChecks(s).map((c) => c.ok), [false, false, false, false]);
  const back = { ...s.back.genzai, work: false, daily: Object.fromEntries(Array.from({ length: 10 }, (_, i) => [i, 1])) };
  const full = { ...s, byoumei: "うつ病", hatsubyou: "2020-01", shoshin: "2020-06-01", waku: [w({ text: "あ" }), w({ text: "い" }), w({ text: "う" })],
    back: { ...s.back, genzai: back }, seikyuusha: { name: "年金 花子", address: "東京都", tel: "03-1234-5678" } };
  assert.deepEqual(printChecks(full).map((c) => [c.ok, c.text]), [[true, "はじめの3つ"], [true, "期間 3つ（3つとも記入あり）"], [true, "働き方と、日常生活"], [true, "請求者の欄"]]);
  const part = { ...full, waku: [full.waku[0], w({}), full.waku[2]], seikyuuType: "sokyuu", seikyuusha: { ...full.seikyuusha, tel: "" } };
  assert.deepEqual(printChecks(part).filter((c) => !c.ok).map((c) => [c.step, c.period, c.text]), [[3, 1, "期間 2の文が、まだ空欄です。"], [6, undefined, "働き方と、日常生活に、まだ空欄があります。"], [7, undefined, "請求者の電話番号が、まだ空欄です。"]]);
});
