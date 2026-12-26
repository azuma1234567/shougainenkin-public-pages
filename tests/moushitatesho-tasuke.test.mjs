// 申立書の「書くときの助け」。3つの問い・文の型・欄への入れ方・気持ちの言葉・1だけ書く(2026-12-26)
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import test from "node:test";
import { DAILY_ITEMS } from "../data/moushitatesho/types.ts";
import * as T from "../data/moushitatesho/tasuke.ts";
import { within1Year } from "../lib/onaji-hi.ts";

const K = Object.fromEntries(T.KOUMOKU.map((k) => [k.basho, k]));
const put = (text, basho, side, n) => T.ireru(text, [{ bun: T.kaisuuBun(K[basho].kaisuu, side, n), old: T.kaisuuOld(K[basho].kaisuu) }]);

test("サイトとアプリで同じ文(印とくらべる)", () => { execFileSync(process.execPath, ["scripts/check-tasuke-sync.mjs"]); });

test("10項目の名前と順番は、様式のとおり", () => assert.deepEqual(T.KOUMOKU.map((k) => k.name), [...DAILY_ITEMS]));

test("3つの問いの答えは4通り。そろうまでは、何も出さない", () => {
  const at = (q1, q2, q3) => T.ataru({ q1, q2, q3 });
  assert.deepEqual([at(true, false, null), at(true, true, null), at(false, null, true), at(false, null, false)], [1, 2, 3, 4]);
  assert.deepEqual([at(null, null, null), at(true, null, true), at(false, false, null), at(null, true, true)], [null, null, null, null]);
  assert.deepEqual([at(true, false, false), at(false, true, true)], [1, 3]);   // 答え直しても、前の枝の答えは使わない
});

test("回数の型は、決めた短い形。0回は、現在と認定日ごろで形を分ける", () => {
  const all = (side, n) => T.KOUMOKU.filter((k) => k.kaisuu).map((k) => T.kaisuuBun(k.kaisuu, side, n));
  const want = ["着替えは週3回ほど。", "歯みがきは週3回ほど。", "入浴は週3回ほど。", "食事は1日3回ほど。", "外出は週3回ほど。", "炊事は週3回ほど。", "洗濯は週3回ほど。", "掃除は月3回ほど。", "買い物は週3回ほど。"];
  assert.deepEqual(all(1, "3"), want); assert.deepEqual(all(0, "3"), want);
  assert.deepEqual(all(1, ""), Array(9).fill(""));
  assert.ok(all(1, "0").every((t) => /ていない。$/.test(t)) && all(0, "0").every((t) => /ていなかった。$/.test(t)));
  assert.equal(K.toire.kaisuu, null);
});

test("数字の欄。全角は半角に、大きすぎる数は入れられない", () => {
  assert.deepEqual([T.kazu("２", "", 35), T.kazu("35", "3", 35), T.kazu("36", "3", 35), T.kazu("100", "10", 35), T.kazu("", "3", 35), T.kazu("-2回", "", 35), T.kazu("007", "00", 35), T.kazu("0", "", 35)], ["2", "35", "3", "10", "", "2", "7", "0"]);
});

test("同じ項目は、重ならずに入れかわる。ほかの文と、本人が直した文は、そのまま", () => {
  let t = put("人混みがつらい", "nyuyoku", 1, "2");
  assert.equal(t, "人混みがつらい。入浴は週2回ほど。");
  assert.equal(put(t, "nyuyoku", 1, "2"), t);
  t = put(put(t, "souji", 1, "0"), "nyuyoku", 1, "1");
  assert.equal(t, "人混みがつらい。入浴は週1回ほど。掃除はしていない。");
  assert.equal(put(t, "souji", 1, "2"), "人混みがつらい。入浴は週1回ほど。掃除は月2回ほど。");
  assert.equal(put(t, "nyuyoku", 1, ""), t);
  const own = "入浴は週2回ほどで、母の声かけが要る。";
  assert.equal(put(own, "nyuyoku", 1, "1"), `${own}入浴は週1回ほど。`);
  assert.equal(put("昼の入浴は週2回ほど。", "nyuyoku", 1, "1"), "昼の入浴は週2回ほど。入浴は週1回ほど。");
  assert.equal(put("", "sanpo", 0, "0"), "外には出ていなかった。");
});

test("仕事・1日の流れ・期間の文。答えは言いかえず、入っている分だけ", () => {
  assert.equal(T.haryoBun(" 電話に出なくてよい。 ") + T.kitakuBun("すぐ横になる"), "職場では、電話に出なくてよい。帰宅後は、すぐ横になる。");
  assert.deepEqual([T.haryoBun(" "), T.kitakuBun("。"), T.okiruBun(""), T.yokoBun("", 1), T.hanasuBun("")], ["", "", "", "", ""]);
  assert.deepEqual([T.okiruBun("昼の11時ごろ"), T.yokoBun("6", 1), T.yokoBun("6", 0), T.yokoBun("0", 1), T.yokoBun("0", 0), T.hanasuBun("ほとんどない")],
    ["起床は昼の11時ごろ。", "昼は6時間ほど横になっている。", "昼は6時間ほど横になっていた。", "昼は横になっていない。", "昼は横になっていなかった。", "家族以外と話すのはほとんどない。"]);
  assert.equal(T.ireru("昼は6時間ほど横になっている。", [{ bun: T.yokoBun("0", 1), old: T.YOKO_OLD }]), "昼は横になっていない。");
  assert.equal(T.tsunagu(["2週間に1回", "", " 眠れなかった。 ", "家事が\nできなかった"]), "2週間に1回。眠れなかった。家事ができなかった。");
  assert.equal(T.ireru("前の文。", [{ bun: "新しい文。", old: "前に入れた文。" }]), "前の文。新しい文。");
  assert.equal(T.ireru("前の文。$&のまま。", [{ bun: "料金は$1。", old: "$&のまま。" }]), "前の文。料金は$1。");
});

test("気持ちの言葉だけのときに、もう1つ聞く。できなかったことが書いてあれば、聞かない", () => {
  for (const v of ["つらかった", "しんどかった", "苦しかった。", "大変だった", "とにかく、つらかったです", "毎日しんどくて、苦しかった", "本当に辛い", "気分が落ち込んだ", "不安でいっぱいだった", "疲れやすかった", "イライラした"]) assert.equal(T.kimochiDake(v), true, v);
  for (const v of ["", "。", "食事が作れなかった", "つらくて、お風呂に入れなかった", "疲れて一日中寝ていた", "眠れなかった", "人と話すのがこわくて、電話に出られなかった", "生活", "毎日", "部屋が片づかなかった", "死にたいと思った", "消えたかった"]) assert.equal(T.kimochiDake(v), false, v);
});

test("年は、その期間の始まりに合わせる", () => assert.deepEqual([T.seikaku("2021-04").includes("「2021年の春ごろ」"), T.seikaku("").includes("「2019年の春ごろ」")], [true, true]));

test("「1だけ書く」は、障害認定日から1年たっていないときだけ", () => {
  assert.deepEqual([["2026-01-15", "2026-12-26"], ["2025-12-27", "2026-12-26"], ["2025-12-26", "2026-12-26"], ["2020-01-01", "2026-12-26"], ["2027-01-01", "2026-12-26"], ["", "2026-12-26"], ["2024-02-29", "2025-02-28"], ["2024-02-29", "2025-03-01"]].map(([a, b]) => within1Year(a, b)),
    [true, true, false, false, false, false, true, false]);
});

test("言わないと決めた言い方が無い", () => {
  const all = JSON.stringify([T.KOUMOKU, T.SHIGOTO, T.NAGARE, T.BUN, T.SITE, T.APP, T.KIKAN, T.MIKURABE]);
  for (const w of ["通る", "有利", "通りやすい", "受かる", "もらえる", "当社"]) assert.ok(!all.includes(w), w);
});
