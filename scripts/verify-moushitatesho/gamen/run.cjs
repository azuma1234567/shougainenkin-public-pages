// 画面の確かめを、手元の本番ビルド(next start -p 3262)に対して流す。先に npm run build。
//   node scripts/verify-moushitatesho/gamen/run.cjs <live|mihon> <画面写真を置くフォルダ>
// ブラウザの欄に、不合格か迷うものが出たら exit 1(決まりは README.md「ブラウザのエラーの見方」)。
const { spawn, spawnSync, execFileSync } = require("node:child_process");
const path = require("node:path"), fs = require("node:fs");
const ROOT = path.join(__dirname, "../../.."), [which, out] = process.argv.slice(2);
if (!["live", "mihon"].includes(which) || !out) { console.error("使い方: run.cjs <live|mihon> <フォルダ>"); process.exit(2); }
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const s = spawn("npm", ["run", "start", "--", "-p", "3262"], { cwd: ROOT, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { if ((await fetch("http://127.0.0.1:3262/dougu/moushitatesho")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 1000)); }
  const r = spawnSync("node", [path.join(__dirname, `${which}.cjs`), "http://127.0.0.1:3262", path.resolve(out)], { stdio: "inherit", timeout: 400000 });
  s.kill("SIGTERM");
  try { execFileSync("bash", ["-c", `lsof -ti tcp:3262 -sTCP:LISTEN | grep -v '^${process.pid}$' | xargs -r kill`]); } catch {}
  process.exit(r.status ?? 1);
})();
