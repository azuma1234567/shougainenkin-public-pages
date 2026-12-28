// 検査を全部流して、「動かなかった」「数が減った」も不合格にする(2026-12-28)。
//   node scripts/kensa.mjs http://localhost:3000 [名前 名前…]     流す(名前を書くと、それだけ)
//   node scripts/kensa.mjs http://localhost:3000 --kaku [名前…]   合格した検査の数を、控え(scripts/kensa-kazu.json)に書く
//
// きっかけ: 申立書の見本の確かめ(gamen/mihon.cjs)が、12月26日から途中で止まっていたのに、だれも気づかなかった。
// 1本ずつ手で流していて、流していないことも、数が減ったことも、どこにも出なかったため。
//
// 不合格にするもの
//   1. 検査が不合格・途中で止まった・時間切れ
//   2. 動いた数が0件、または数が読めない
//   3. 控えの数より1割以上減った(1割より少ない減り方は、「減った」と知らせる)
//   4. 控えに無い検査(はじめて流すものは --kaku で控えを作る)
//   5. 合格で終わったのに、出力に × の行がある
//   6. 一覧(scripts/kensa-list.mjs)に入っていない検査のファイルがある
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { KENSA, NOZOKU } from "./kensa-list.mjs";

export const HERU = 0.9;
const HIKAE = "scripts/kensa-kazu.json";

/** 検査の出力から、動いた数を読む。読めなければ 0。いくつかの形があるときは、いちばん多いものを使う */
export function kazoeru(text, item = {}) {
  const lines = text.replace(/\x1b\[[0-9;]*m/g, "").split("\n"), found = [0];
  if (item.ichi && lines.includes(item.ichi)) found.push(1);
  if (item.json) { const m = text.match(new RegExp(`"${item.json}":\\s*(\\d+)`)); if (m) found.push(Number(m[1])); }
  for (const line of lines) {
    let m = line.match(/^(?:ℹ|#) pass (\d+)$/); if (m) found.push(Number(m[1]));
    m = line.match(/(\d+)\s*\/\s*(\d+)\s*(?:件)?(?:合格|通過)/) ?? line.match(/合格\s*(\d+)\s*\/\s*(\d+)/); if (m) found.push(Number(m[1]));
    m = line.match(/^くらべた回数 (\d+)$/); if (m) found.push(Number(m[1]));
  }
  found.push(lines.filter((l) => /^\s*(?:\d+\.\s*)?(?:★\s*)?(?:[-|]\s*)?(?:[○✓]|(?:OK|PASS)(?=[\s:]))|\|\s*○\s*\|/.test(l)).length);
  return Math.max(...found);
}

/** 出力の中の「×」で始まる行の数。× を出したのに、終わりの番号が 0(合格)のままの検査があった(verify-jukyuugo) */
export const batsu = (text) => text.split("\n").filter((l) => /^\s*(?:×|✗|✖|NG[\s:]|FAIL[\s:])|\|\s*×\s*\|/.test(l)).length;

/** 1本ぶんの判定。mae は控えの数(無ければ undefined) */
export function hantei({ code, kazu, mae, ng = 0 }) {
  if (code !== 0) return ["ng", code === "jikan" ? "時間切れ" : `不合格か、途中で止まった(終わりの番号 ${code})`];
  if (ng) return ["ng", `合格で終わったのに、× の行が ${ng} ある`];
  if (!(kazu > 0)) return ["ng", "1件も動いていない(数が0か、読めない)"];
  if (mae === undefined) return ["ng", "控えの数が無い。はじめてなら --kaku で控えを作る"];
  if (kazu < mae * HERU) return ["ng", `数が大きく減った(前は ${mae})`];
  if (kazu < mae) return ["ok", `数が少し減った(前は ${mae})`];
  return ["ok", ""];
}

/** 一覧に入っていない検査のファイルと、一覧にあるのに無くなったファイル */
export function more(files, list = KENSA, skip = NOZOKU) {
  const listed = new Set(list.flatMap((k) => k.run.filter((x) => x.startsWith("scripts/"))));
  const kensa = files.filter((f) => /^scripts\/(?:verify-|check-|prelaunch-)|\.test\.[mc]?js$/.test(f) && /\.[mc]?js$/.test(f) && !f.startsWith("tests/"));
  return { tarinai: kensa.filter((f) => !listed.has(f) && !(f in skip)), nai: [...listed, ...Object.keys(skip)].filter((f) => !files.includes(f)) };
}

function nagasu(item, fill) {
  return new Promise((done) => {
    const args = item.run.flatMap((x) => (x === "{tests}" ? readdirSync("tests").filter((f) => f.endsWith(".test.mjs")).sort().map((f) => `tests/${f}`) : [fill(x)]));
    const env = { ...process.env, ...Object.fromEntries(Object.entries(item.env ?? {}).map(([k, v]) => [k, fill(v)])) };
    const child = spawn(process.execPath, ["--import", "./scripts/lib/kazoe.mjs", ...args], { env, stdio: ["ignore", "pipe", "pipe"] });
    let text = "", late = false; const started = Date.now();
    child.stdout.on("data", (d) => { text += d; }); child.stderr.on("data", (d) => { text += d; });
    const timer = setTimeout(() => { late = true; child.kill("SIGTERM"); setTimeout(() => child.kill("SIGKILL"), 5000).unref(); }, 15 * 60 * 1000);
    child.on("close", (code) => { clearTimeout(timer); done({ text, code: late ? "jikan" : code ?? "signal", byou: Math.round((Date.now() - started) / 1000) }); });
  });
}

async function main() {
  const args = process.argv.slice(2), origin = args.find((a) => a.startsWith("http")), kaku = args.includes("--kaku"), only = args.filter((a) => !a.startsWith("http") && !a.startsWith("--"));
  if (!origin || !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/?$/.test(origin)) { console.error("使い方: node scripts/kensa.mjs http://localhost:3000 [--kaku] [名前…](手元のサーバーだけ)"); process.exit(2); }
  if (!(await fetch(origin).then((r) => r.ok, () => false))) { console.error(`× ${origin} が開けない。先に npm run build と npm run start`); process.exit(2); }
  const unknown = only.filter((n) => !KENSA.some((k) => k.name === n)); if (unknown.length) { console.error(`× 知らない名前: ${unknown.join(" ")}`); process.exit(2); }
  const tmp = mkdtempSync(path.join(tmpdir(), "kensa-")), port = new URL(origin).port || "80";
  for (const d of ["live", "mihon"]) mkdirSync(path.join(tmp, d));
  const fill = (x) => x.replaceAll("{origin}", origin.replace(/\/$/, "")).replaceAll("{port}", port).replaceAll("{tmp}", tmp);
  const hikae = existsSync(HIKAE) ? JSON.parse(readFileSync(HIKAE, "utf8")) : {}, out = {}, list = KENSA.filter((k) => !only.length || only.includes(k.name));
  const one = async (item) => {
    const r = await nagasu(item, fill), kazu = kazoeru(r.text, item), [kekka, wake] = hantei({ code: r.code, kazu, ng: batsu(r.text), mae: kaku ? hikae[item.name] ?? kazu : hikae[item.name] });
    writeFileSync(path.join(tmp, `${item.name}.txt`), r.text); out[item.name] = { kekka, kazu };
    console.log(`${kekka === "ok" ? "○" : "×"} ${item.name}  ${kazu}件  ${r.byou}秒${wake ? `  ${wake}` : ""}`);
    if (kekka !== "ok") console.log(r.text.trimEnd().split("\n").slice(-12).map((l) => `     ${l.slice(0, 300)}`).join("\n"));
  };
  const lanes = async (items, n) => { const rest = [...items]; await Promise.all(Array.from({ length: n }, async () => { while (rest.length) await one(rest.shift()); })); };
  await lanes(list.filter((k) => !k.heavy), 4);
  await lanes(list.filter((k) => k.heavy && !k.alone), 2);
  await lanes(list.filter((k) => k.alone), 1);

  const files = ["scripts", "tests"].flatMap((d) => readdirSync(d, { recursive: true }).map((f) => `${d}/${f}`)), { tarinai, nai } = more(files);
  for (const f of tarinai) console.log(`× 一覧に入っていない検査: ${f}(scripts/kensa-list.mjs に足す)`);
  for (const f of nai) console.log(`× 一覧にあるのに、ファイルが無い: ${f}`);
  const bad = Object.entries(out).filter(([, r]) => r.kekka !== "ok").map(([n]) => n), fuan = tarinai.length + nai.length;
  console.log(`\n${bad.length || fuan ? "×" : "○"} 検査 ${list.length - bad.length} / ${list.length} 本が合格、動いた数の合計 ${Object.values(out).reduce((n, r) => n + r.kazu, 0)}件${bad.length ? `。不合格: ${bad.join(" ")}` : ""}${only.length ? "(選んだものだけ)" : ""}\n出力の全文: ${tmp}`);
  if (kaku) {
/* 合格した検査の数だけを書く。不合格のものは、前の控えのまま(無ければ、無いまま)。控えができても、不合格は不合格として出る */
    writeFileSync(HIKAE, `${JSON.stringify(Object.fromEntries(KENSA.map((k) => [k.name, out[k.name]?.kekka === "ok" ? out[k.name].kazu : hikae[k.name]]).filter(([, n]) => n)), null, 2)}\n`);
    console.log(`控えを書いた: ${HIKAE}${bad.length ? "(不合格の分は書いていない)" : ""}`);
  }
  process.exitCode = bad.length || fuan ? 1 : 0;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
