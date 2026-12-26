// 「書くときの助け」の文が、サイトとアプリで同じかを見る(data/moushitatesho/tasuke.ts)。
//   node scripts/check-tasuke-sync.mjs                        印(tasuke.sha256)とくらべる
//   node scripts/check-tasuke-sync.mjs <アプリのフォルダ>       アプリの src/statement/tasuke.ts とも、1字ずつくらべる
//   node scripts/check-tasuke-sync.mjs --write                文を直したあと、印を付け直す(アプリにも写してから)
// アプリの側にも、同じ印を置く。片方だけ直すと、どちらかの検査が止まる。
import { createHash } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL("../data/moushitatesho/", import.meta.url)), FILE = join(here, "tasuke.ts"), MARK = join(here, "tasuke.sha256");
const text = readFileSync(FILE, "utf8"), hash = createHash("sha256").update(text).digest("hex");
if (process.argv.includes("--write")) { writeFileSync(MARK, `${hash}\n`); console.log("印を付け直しました。アプリの tasuke.ts と印も、同じものに置きかえてください。"); }
const bad = [];
if (!existsSync(MARK) || readFileSync(MARK, "utf8").trim() !== hash) bad.push("data/moushitatesho/tasuke.ts が、印(tasuke.sha256)とちがいます。アプリにも写してから --write で付け直してください。");
const app = process.argv.slice(2).find((a) => !a.startsWith("--"));
if (app) {
  const file = join(app, "src/statement/tasuke.ts");
  if (!existsSync(file)) bad.push(`アプリに ${file} がありません。`);
  else {
    const a = text.split("\n"), b = readFileSync(file, "utf8").split("\n");
    for (let i = 0; i < Math.max(a.length, b.length); i += 1) if (a[i] !== b[i]) bad.push(`${i + 1}行目がちがう\n  サイト: ${a[i] ?? "(無い)"}\n  アプリ: ${b[i] ?? "(無い)"}`);
  }
}
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
console.log(app ? "サイトとアプリの文は、同じです。" : "文は、印と同じです。");
