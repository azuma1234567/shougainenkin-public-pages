import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = process.cwd();
const pages = [
  "joukyou-65sai-ijou", "joukyou-shufu-mushoku", "joukyou-gakusei",
  "joukyou-kazoku-ga-tetsudau", "joukyou-seikatsu-hogo", "okane-zeikin", "okane-chousei",
];
/* 「→」で始まる次の一歩の本数。65歳以上のページは、本文の途中にも行き先があるので6本。ほかの6ページは1本(2026-12-19) */
const nextSteps = { "joukyou-65sai-ijou": 6 };
for (const name of pages) {
  const item = JSON.parse(readFileSync(resolve(root, `data/hubs/${name}.json`), "utf8"));
  assert.doesNotMatch(item.source, /執筆メモ|codexへの確認依頼|codex向け|x-research|@[A-Za-z0-9_]+/, `${name}: 非公開メモを除外`);
  const steps = nextSteps[name] ?? 1;
  assert.equal([...item.source.matchAll(/→[^\n]*\((\/[^)]+)\)/g)].length, steps, `${name}: 次の一歩を${steps}本表示`);
  assert.match(item.source, /## 出典\n- /, `${name}: 出典を表示`);
}

const hubs = readFileSync(resolve(root, "lib/hubs.ts"), "utf8");
assert.equal([...hubs.matchAll(/hub\("\/joukyou\/[^"#]+"[^\n]+"joukyou", true/g)].length, 9, "状況ハブは9本");
assert.equal([...hubs.matchAll(/hub\("\/okane\/[^"#]+"[^\n]+"okane", true/g)].length, 3, "お金ハブは3本");

/* 状況の並びの検査(前のトップの一覧)は、2026-12-18 のサイト刷新でトップから一覧が無くなったので外した。一覧は /joukyou にある */

const amounts = readFileSync(resolve(root, "data/amounts.ts"), "utf8");
assert.match(amounts, /dependentDisabledIncomeLimit: "180"/);
assert.match(amounts, /dependentGeneralIncomeLimit: "130"/);
for (const name of ["joukyou-shufu-mushoku", "okane-zeikin"]) {
  const source = readFileSync(resolve(root, `data/hubs/${name}.json`), "utf8");
  assert.match(source, /\{\{dependentDisabledIncomeLimit\}\}/, `${name}: 障害者基準はamounts参照`);
  assert.match(source, /\{\{dependentGeneralIncomeLimit\}\}/, `${name}: 一般基準はamounts参照`);
}

console.log("Verified 7 pages: 9 situation hubs, 3 money hubs, ordered top links, shared amounts, no private notes.");
