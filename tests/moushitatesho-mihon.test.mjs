/* 「見本で試す」の内容(data/moushitatesho/mihon.ts)。v3 の形のまま・個人の情報なし・どの欄も紙に収まる字数。 */
import assert from "node:assert/strict";
import test from "node:test";
import { mihonState } from "../data/moushitatesho/mihon.ts";
import { emptyState } from "../data/moushitatesho/types.ts";
import { MAIN_BACK, MAIN_FRONT } from "../data/moushitatesho/layout.ts";
import { normalize } from "../lib/moushitatesho-storage.ts";
import { capacityOf, countChars } from "../lib/moushitatesho-periods.ts";

const m = mihonState();

test("見本は v3 の形のまま(読みこみを通しても変わらない・キーは空の下書きと同じ)", () => {
  assert.deepEqual(normalize(JSON.parse(JSON.stringify(m))), m);
  assert.deepEqual(Object.keys(m).sort(), Object.keys(emptyState()).sort());
  assert.deepEqual(Object.keys(m.back.genzai).sort(), Object.keys(emptyState().back.genzai).sort());
});

test("見本に、請求者・代筆者の情報が入っていない", () => {
  assert.deepEqual(m.seikyuusha, { name: "", address: "", tel: "" });
  assert.equal(m.daihitsu, null);
  assert.equal(m.moushitateDate, "");
});

test("傷病名はうつ病、期間は4つ、通院していない期間が1つ、裏面(いまの生活)も入っている", () => {
  assert.equal(m.byoumei, "うつ病");
  assert.equal(m.waku.length, 4);
  assert.equal(m.waku.filter((w) => !w.jushin).length, 1);
  assert.ok(m.waku.every((w) => w.text.trim()));
  assert.equal(Object.keys(m.back.genzai.daily).length, 10);
  assert.ok(m.back.genzai.sonota);
});

test("病院の名前は、架空と分かる「みほん」で始まる", () => {
  for (const w of m.waku) if (w.jushin) assert.match(w.kikan, /^みほん/);
});

test("期間は古い順につながっていて、どれも5年以内", () => {
  for (let i = 1; i < m.waku.length; i += 1) assert.ok(m.waku[i - 1].to < m.waku[i].from);
  for (const w of m.waku) { const y = (v) => Number(v.slice(0, 4)) * 12 + Number(v.slice(5, 7)); assert.ok(y(w.to || "2026-12") - y(w.from) < 60); }
});

test("どの欄も、紙に入る目安の字数より少ない", () => {
  for (const [i, w] of m.waku.entries()) assert.ok(countChars(w.text) < capacityOf(MAIN_FRONT.rows[i].body, m.fontPt), `期間${i + 1}`);
  assert.ok(countChars(m.back.genzai.sonota) < capacityOf(MAIN_BACK.sections[1].sonota, m.fontPt));
});

test("表の文と裏面が食い違わない(医師に止められている・母の付き添い)", () => {
  const last = m.waku[3].text;
  assert.equal(last, "月に1回通院し、薬を続けている。通院には母が付き添っている。医師からは、いまは仕事をせず、休むように言われている。午前中に起きられない日が、週に3日ほどある。外出は、通院と、週に1回、母と近所へ買い物に行くくらい。");
  assert.ok(m.back.genzai.reasons.includes(1));
  assert.doesNotMatch(last, /実家/);
});
