// 検査を見はる仕組み(scripts/kensa.mjs)が、「動いていない」「数が減った」を不合格にすること
import test from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { batsu, hantei, kazoeru, more } from "../scripts/kensa.mjs";

test("数の読み方: いまの検査が出す形を、どれも読める", () => {
  assert.equal(kazoeru("ℹ tests 80\nℹ pass 79\nℹ fail 1"), 79);
  assert.equal(kazoeru("104 / 104 合格(30秒)"), 104);
  assert.equal(kazoeru("tanomu: 1477 / 1477 合格。ブラウザのエラー 不合格 0・迷うもの 0"), 1477);
  assert.equal(kazoeru("○ 合格 68/68"), 68);
  assert.equal(kazoeru("\n12/12 通過"), 12);
  assert.equal(kazoeru("# 見出し\n○ 1. あ\n   メモ\n× 2. い\n○ 3. う"), 2);
  assert.equal(kazoeru("1. ○ あ\n2. ○ い (0件)"), 2);
  assert.equal(kazoeru("OK 動く\nOK 開く\nNG 印刷"), 2);
  assert.equal(kazoeru("用語辞典検証: 40語 OK\nくらべた回数 312"), 312);
  assert.equal(kazoeru('{ "checkedInternalTargets": 250 }', { json: "checkedInternalTargets" }), 250);
  assert.equal(kazoeru("文は、印と同じです。", { ichi: "文は、印と同じです。" }), 1);
});
test("動いていない検査は、0件になる", () => {
  for (const t of ["", "OKです", "0 / 0 合格", "ℹ pass 0", "用語辞典検証: 40語 OK"]) assert.equal(kazoeru(t), 0, t);
});
test("不合格にするもの: 止まった・時間切れ・0件・控えなし・1割以上減った", () => {
  const h = (code, kazu, mae) => hantei({ code, kazu, mae })[0];
  assert.deepEqual([h(1, 100, 100), h("jikan", 100, 100), h("signal", 9, 9), h(0, 0, 100), h(0, NaN, 100), h(0, 100, undefined), h(0, 89, 100)], Array(7).fill("ng"));
  assert.deepEqual([h(0, 90, 100), h(0, 100, 100), h(0, 130, 100), h(0, 1, 1)], Array(4).fill("ok"));
  assert.match(hantei({ code: 0, kazu: 95, mae: 100 })[1], /少し減った/);
});
test("一覧に無い検査のファイルを見つける。いまのファイルは、全部一覧にある", () => {
  const list = [{ run: ["scripts/verify-a.mjs"] }];
  assert.deepEqual(more(["scripts/verify-a.mjs", "scripts/verify-b.mjs", "scripts/lib/x.mjs", "scripts/x/y.test.mjs"], list, {}), { tarinai: ["scripts/verify-b.mjs", "scripts/x/y.test.mjs"], nai: [] });
  assert.deepEqual(more([], list, {}).nai, ["scripts/verify-a.mjs"]);
  assert.deepEqual(more(["scripts", "tests"].flatMap((d) => readdirSync(d, { recursive: true }).map((f) => `${d}/${f}`))), { tarinai: [], nai: [] });
});

test("合格で終わっても、× の行があれば不合格にする", () => {
  assert.equal(batsu("○ 1: よい\n× 3: 文が無い\n  × 4: 数字\n"), 2);
  assert.equal(batsu("| C-6 | × | 日付が古い | 2 |\n| C-7 | ○ | よい | 0 |\n"), 1, "表の中の × も数える");
  assert.equal(batsu("○ 5: × を付けた所は 0\nPASS: よい\n"), 0, "文の途中の × は数えない");
  assert.equal(hantei({ code: 0, kazu: 100, mae: 100, ng: 2 })[0], "ng");
});
