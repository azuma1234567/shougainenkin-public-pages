/* 型のページ21本の本文を、原稿(docs/hub-genkou/*.md)から data/hubs/*.json に入れる。
     node scripts/import-hub-content.mjs          本文(source)だけを入れかえる。題・説明・日付などは、いまの json のまま
     node scripts/import-hub-content.mjs --check  書きかえずに、いまの json と同じになるかだけ見る
   2026-12-26 までは、アプリのフォルダにある 2026-09-02 の原稿から作っていた。流すと、そのあとに直した本文が
   全部もどってしまうので、いまの本文と1字ずつ合わせてある docs/hub-genkou/ から作る形にした。 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { HUB_GENKOU_NAMES, hubGenkou } from "./lib/hub-genkou.mjs";

const check = process.argv.includes("--check");
const bad = [];
for (const name of HUB_GENKOU_NAMES) {
  const target = resolve(process.cwd(), `data/hubs/${name}.json`);
  const before = readFileSync(target, "utf8");
  const output = `${JSON.stringify({ ...JSON.parse(before), source: hubGenkou(name) }, null, 2)}\n`;
  if (output === before) continue;
  bad.push(name);
  if (!check) writeFileSync(target, output);
}
if (check && bad.length) { console.error(`原稿と json がちがいます: ${bad.join(", ")}`); process.exit(1); }
console.log(`型のページの原稿 ${HUB_GENKOU_NAMES.length}本: ${check ? "json と同じ" : `書きかえ ${bad.length}本`}`);
