// AI の文に、答えに無いことが足されないかを測る(2026-12-28)。答えはぜんぶ架空(kotae20.mjs)。
//   node --import ./scripts/lib/ts-alias.mjs scripts/ai/tashita-hakaru.mjs okuru <出す先.json>   AI へ送る中身を作る
//   node --import ./scripts/lib/ts-alias.mjs scripts/ai/tashita-hakaru.mjs miru <できた文.json>   できた文を、見つける仕組みにかける
// AI に送る所は、サーバーの側の tools/measure-web-statement.mjs(受け口と同じ指示・同じ作り直し)。
import { readFileSync, writeFileSync } from "node:fs";
import { BYOUMEI, KOTAE20 } from "./kotae20.mjs";
import { payloadOf, withoutHint } from "../../lib/moushitatesho-ai.ts";
import { tashitaKotoba } from "../../lib/moushitatesho-tashita.ts";
const [, , mode, file] = process.argv;
if (mode === "okuru") {
  writeFileSync(file, JSON.stringify(KOTAE20.map((w) => ({ id: w.id, okuru: payloadOf({ byoumei: w.byoumei ?? BYOUMEI }, w) })), null, 1));
} else {
  const rows = JSON.parse(readFileSync(file, "utf8")), by = new Map(KOTAE20.map((w) => [w.id, w])), shurui = {};
  let hit = 0;
  for (const r of rows) {
    if (!r.bun) { console.log(`✗ ${r.id} ${r.ai}: ${r.error}`); continue; }
    const w = by.get(r.id), found = tashitaKotoba(withoutHint(r.bun), w, w.byoumei ?? BYOUMEI); if (found.length) hit++;
    for (const f of found) shurui[f.shurui] = (shurui[f.shurui] ?? 0) + 1;
    console.log(`${found.length ? "●" : "・"} ${r.id} ${r.ai}${r.no ?? ""} 【${found.map((f) => `${f.word}(${f.shurui})`).join("、")}】\n   ${r.bun}`);
  }
  console.log(`印が付いた文 ${hit}/${rows.length}`, JSON.stringify(shurui));
}
