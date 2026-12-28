// 「この言葉は、あなたの答えにありません」の、見のがしの割合を測る(2026-12-28)。
//   node --import ./scripts/lib/ts-alias.mjs scripts/ai/minogashi.mjs <naosu|hakaru>
// tashikomi120.json は、見つけ方を知らない別の担当が作った、架空の足し込み120件。
// 1つおきに分ける。naosu(60件)は、見つけ方を直すときに見てよい。hakaru(60件)は、割合を測るだけで、直しには使わない。
import { readFileSync } from "node:fs";
import { BYOUMEI, KOTAE20 } from "./kotae20.mjs";
import { tashitaKotoba } from "../../lib/moushitatesho-tashita.ts";
const which = process.argv[2] ?? "hakaru", by = new Map(KOTAE20.map((w) => [w.id, w])), shurui = {};
const rows = JSON.parse(readFileSync(new URL("./tashikomi120.json", import.meta.url), "utf8")).filter((_, i) => (which === "naosu") === (i % 2 === 0));
let nai = 0;
for (const r of rows) {
  const w = by.get(r.id), at = r.bun.indexOf(r.tashita), end = at + r.tashita.length;
  /* 足した所に、印が1つでも重なれば、見つけた */
  const hit = tashitaKotoba(r.bun, w, w.byoumei ?? BYOUMEI).filter((f) => f.at < end && f.at + f.word.length > at);
  const s = (shurui[r.shurui] ??= [0, 0]); s[1]++;
  if (hit.length) s[0]++; else { nai++; if (which === "naosu") console.log(`見のがし ${r.shurui} ${r.id}: ${r.tashita}`); }
}
for (const [k, [a, b]] of Object.entries(shurui)) console.log(`${k}: ${a}/${b}`);
console.log(`${which} 見つけた ${rows.length - nai}/${rows.length}　見のがし ${nai}件(${Math.round((nai / rows.length) * 100)}%)`);
