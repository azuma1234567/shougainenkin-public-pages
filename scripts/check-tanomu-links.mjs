// 「部分的に社労士に頼む」のカードの先(data/tanomu-saki.ts)のアドレスが、開けるかを見る。手で動かす(docs/tanomu-unyou.md)。
//
//   npm run check:tanomu-links
//   npm run check:tanomu-links -- --hizuke          … 見たあとで、「確かめた日」(kakunin)を今日の日付に書きかえる
//   npm run check:tanomu-links -- --hizuke=id,id    … 名前を書いた先だけ書きかえる
//
// 日付を書きかえるのは、人が料金と受付を見おわってから。書きかえるのは、出している先のうち「開けた」もの。
// 「機械では確かめられない」と「要確認」の先は、人が見たうえで、名前(id)を書いたときだけ書きかえる。「開けない」先は書きかえない。
//
// 答えは、先ごとに3つのどれか。
//   開けた                   … ページが返ってきた。事務所のサイトは、名前と料金の数字がページにあるかも見て、無ければ「要確認」と書く
//   開けない                 … ページが無い(404 など)・サーバーにつながらない。data/tanomu-saki.ts の dasu を false にする
//   機械では確かめられない … 機械からの読みこみを断られた・時間切れ。人がブラウザで開いて確かめる
// ココナラの出品が「いま受け付けているか」は、機械では分からない。人が開いて確かめる。
// 「開けない」が、出している先(dasu: true)に1つでもあれば、終わりの番号は1。
// 1つのサイトに続けて何度も行かないよう、サイトごとに順番に、1秒あけて見る(同じアドレスは1回だけ)。
import { readFileSync, writeFileSync } from "node:fs";
import { TANOMU_SAKI } from "../data/tanomu-saki.ts";

const hizuke = process.argv.slice(2).find((arg) => arg === "--hizuke" || arg.startsWith("--hizuke="));
const only = hizuke?.includes("=") ? hizuke.slice("--hizuke=".length).split(",").filter(Boolean) : [];
const unknown = [...process.argv.slice(2).filter((arg) => arg !== hizuke), ...only.filter((id) => !TANOMU_SAKI.some((saki) => saki.id === id))];
if (unknown.length || (hizuke?.includes("=") && !only.length)) { console.error(`分からない書き方です: ${unknown.join(" ") || hizuke}`); process.exit(1); }

const UA = "Mozilla/5.0 (compatible; link-check/1.0)";
const REFUSED = new Set([401, 403, 405, 406, 408, 418, 425, 429, 503]);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function look(url, again = true) {
  try {
    const response = await fetch(url, { redirect: "follow", headers: { "User-Agent": UA, "Accept-Language": "ja" }, signal: AbortSignal.timeout(20000) });
    const bytes = new Uint8Array(await response.arrayBuffer());
    const head = new TextDecoder("latin1").decode(bytes.slice(0, 3000));
    const charset = /charset=["']?([\w-]+)/i.exec(`${response.headers.get("content-type")} ${head}`)?.[1] ?? "utf-8";
    let text = "";
    try { text = new TextDecoder(charset).decode(bytes); } catch { text = new TextDecoder().decode(bytes); }
    const note = response.url !== url ? `移った先: ${response.url}` : "";
    if (response.ok) return { result: "開けた", why: `${response.status}`, note, text };
    return { result: REFUSED.has(response.status) ? "機械では確かめられない" : "開けない", why: `${response.status}`, note };
  } catch (error) {
    if (again) { await sleep(3000); return look(url, false); }
    const code = error.cause?.code ?? error.name;
    return { result: code === "TimeoutError" || /TIMEOUT/.test(code) ? "機械では確かめられない" : "開けない", why: code, note: "" };
  }
}

/* 名前(かっこの前)と、料金のはじめの数字が、ページの文にあるか */
const plain = (text) => text.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>|&nbsp;|[\s,，]/g, "").replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));
function doubts(saki, text) {
  const page = plain(text), name = plain(saki.name.split("（")[0]), yen = saki.ryoukin.match(/\d[\d,]*/)[0].replaceAll(",", "");
  /* 「5.5万」「5万5千」の書き方も見る */
  const man = [`${Number(yen) / 10000}万`, Number(yen) % 1000 ? yen : `${Math.floor(Number(yen) / 10000) || ""}${Number(yen) >= 10000 ? "万" : ""}${(Number(yen) % 10000) / 1000 || ""}${Number(yen) % 10000 ? "千" : ""}`];
  return [page.includes(name) ? "" : "名前が見つからない", [yen, ...man].some((way) => page.includes(way)) ? "" : `料金の「${saki.ryoukin.match(/\d[\d,]*/)[0]}」が見つからない`].filter(Boolean);
}

const hosts = Map.groupBy([...new Set(TANOMU_SAKI.map((saki) => saki.url))], (url) => new URL(url).host);
const seen = new Map();
await Promise.all([...hosts.values()].map(async (urls) => {
  for (const [index, url] of urls.entries()) { if (index) await sleep(1000); seen.set(url, await look(url)); }
}));

let bad = 0;
const naosu = [], nokori = [];
for (const saki of TANOMU_SAKI) {
  const { result, why, note, text } = seen.get(saki.url);
  if (result === "開けない" && saki.dasu) bad += 1;
  const doubt = text ? doubts(saki, text) : [];
  if (hizuke && saki.dasu && (!only.length || only.includes(saki.id))) (result !== "開けない" && (only.length || (result === "開けた" && !doubt.length)) ? naosu : nokori).push(saki.id);
  const extra = [note, ...doubt.map((why) => `要確認: ${why}`), saki.dasu ? "" : "いまは出していない"].filter(Boolean);
  console.log(`${result}(${why})  ${saki.id}  ${saki.url}${extra.length ? `\n    ${extra.join(" / ")}` : ""}`);
}
const count = (result) => TANOMU_SAKI.filter((saki) => seen.get(saki.url).result === result).length;
console.log(`\n${TANOMU_SAKI.length}件: 開けた ${count("開けた")} / 開けない ${count("開けない")} / 機械では確かめられない ${count("機械では確かめられない")}`);
if (hizuke) {
  const file = new URL("../data/tanomu-saki.ts", import.meta.url);
  const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" });
  let source = readFileSync(file, "utf8");
  for (const id of naosu) {
    source = source.replace(new RegExp(`(id: "${id}",[\\s\\S]*?kakunin: ")\\d{4}-\\d{2}-\\d{2}"`), `$1${today}"`);
  }
  writeFileSync(file, source);
  console.log(`\n確かめた日を ${today} にした: ${naosu.length}件`);
  if (nokori.length) console.log(`日付をそのままにした: ${nokori.join(", ")}(人が見て、よければ --hizuke=名前 で書きかえる)`);
}
if (bad) { console.error(`出している先のうち ${bad}件が開けません。data/tanomu-saki.ts の dasu を false にしてください。`); process.exit(1); }
