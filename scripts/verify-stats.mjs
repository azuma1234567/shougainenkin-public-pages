import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const read = (name) => JSON.parse(readFileSync(join(root, "data/stats", name), "utf8"));
const r02 = read("gyoumu-toukei-r02.json");
const r03 = read("gyoumu-toukei-r03.json");
const r04 = read("gyoumu-toukei-r04.json");
const r05 = read("gyoumu-toukei-r05.json");
const r06 = read("gyoumu-toukei-r06.json");
const r07 = read("gyoumu-toukei-r07.json");
const nintei = read("nintei-chousa-r06.json");
const tenken = read("tenken.json");
const sources = read("sources.json");
const origin = process.argv[2];

const failures = [];
let checked = 0; // 実際にくらべた数。scripts/kensa.mjs が、減っていないかを見る
const expect = (label, actual, expected) => {
  checked += 1;
  if (actual !== expected) failures.push({ label, expected, actual });
};

const newTotal = r06["決定区分別件数"]["新規裁定・合計"];
const renewalTotal = r06["決定区分別件数"]["再認定・合計"];
expect("新規裁定 合計", newTotal["計"].value, 146225);
expect("新規裁定 非該当", newTotal["非該当"].value, 18982);
expect("新規裁定 非該当率", newTotal["非該当"].pct, 13.0);
expect("再認定 合計", renewalTotal["計"].value, 304456);
expect("精神障害・知的障害の診断書", r06["診断書種類別件数・新規裁定"]["精神障害・知的障害"]["決定"].value, 99386);

/* 令和7年度(令和8年9月公表)。/・/suuji・/dougu/koushin はこちらを描く */
const newR07 = r07["決定区分別件数"]["新規裁定・合計"];
const renewalR07 = r07["決定区分別件数"]["再認定・合計"];
expect("R07 新規裁定 合計", newR07["計"].value, 144107);
expect("R07 新規裁定 内訳の合計", ["1級", "2級", "3級", "障害手当金", "非該当"].reduce((sum, key) => sum + newR07[key].value, 0), 144107);
expect("R07 非該当率", newR07["非該当"].pct, 10.6);
expect("R07 再認定 合計", renewalR07["計"].value, 208177);
expect("R07 再認定 内訳の合計", ["継続", "増額改定", "減額改定", "支給停止"].reduce((sum, key) => sum + renewalR07[key].value, 0), 208177);
expect("R07 継続率", renewalR07["継続"].pct, 96.5);
expect("R07 支給停止率", renewalR07["支給停止"].pct, 1.0);
expect("R07 支給件数(診断書種類別の合計)", Object.values(r07["診断書種類別件数・新規裁定"]).reduce((sum, row) => sum + row["支給"].value, 0), 132568);

/* 更新の結果(精神)と、更新までの年数(2026-12-26 に原文から足した)。
   /nayami/koushin と /columns/koushin-kakuninhodo の表・文は原稿なので、この JSON と1つずつ見くらべる */
{
  const mental = r07["診断書種類別件数・再認定"]["精神障害・知的障害"];
  expect("R07 再認定 精神 決定数", mental["計"].value, 165429);
  for (const [name, row] of Object.entries(r07["診断書種類別件数・再認定"])) expect(`R07 再認定 ${name} 内訳の合計`, ["継続", "増額改定", "減額改定", "支給停止"].reduce((sum, key) => sum + row[key].value, 0), row["計"].value);
  const years = r07["更新期間別支給件数"], spans = ["1年", "2年", "3年", "4年", "5年", "永久固定"];
  expect("R07 更新期間 新規 計", years["新規裁定・合計"]["計"].value, 132176);
  expect("R07 更新期間 再認定 計", years["再認定・合計"]["計"].value, 210632);
  const pct = (value) => `${value.toFixed(1)}%`;
  for (const [name, row] of Object.entries(years)) for (const span of spans) expect(`R07 更新期間 ${name} ${span} の割合`, (row[span].value / row["計"].value * 100).toFixed(1), row[span].pct.toFixed(1));
  for (const [name, row] of Object.entries(years)) expect(`R07 更新期間 ${name} 内訳の合計`, spans.reduce((sum, span) => sum + row[span].value, 0), row["計"].value);
  const column = readFileSync(join(root, "docs/columns-rewrite-2026-09-03/articles/koushin-kakuninhodo.md"), "utf8");
  const lines = [
    ...spans.map((span) => `| ${span === "永久固定" ? "更新なし（永久固定）" : span} | ${pct(years["新規裁定・合計"][span].pct)} | ${pct(years["再認定・合計"][span].pct)} |`),
    ...[["そのまま続いた", "継続"], ["等級が上がった", "増額改定"], ["等級が下がった", "減額改定"], ["支給が止まった", "支給停止"]].map(([label, key]) => `| ${label} | ${pct(renewalR07[key].pct)} | ${pct(mental[key].pct)} |`),
    `| 審査を受けた件数 | ${renewalR07["計"].value.toLocaleString("ja-JP")}件 | ${mental["計"].value.toLocaleString("ja-JP")}件 |`,
    `令和7年度に更新の審査を受けた人では、${pct(years["再認定・合計"]["永久固定"].pct)}でした`,
  ];
  for (const line of lines) if (!column.includes(line)) failures.push({ label: "コラム「更新」の数字", expected: line, actual: "missing" });
  const hub = JSON.parse(readFileSync(join(root, "data/hubs/nayami-koushin.json"), "utf8")).source;
  for (const text of [`${pct(renewalR07["継続"].pct)}は同じ等級のまま続いています`, `支給が止まったのは${pct(renewalR07["支給停止"].pct)}でした`, `全体で${pct(renewalR07["支給停止"].pct)}でした`, `のうち${mental["支給停止"].value}件で、${pct(mental["支給停止"].pct)}です`]) if (!hub.includes(text)) failures.push({ label: "/nayami/koushin の数字", expected: text, actual: "missing" });
}

const mentalAverage = Math.round([r05, r06, r07].reduce((sum, year) => (
  sum + year["診断書種類別件数・新規裁定"]["精神障害・知的障害"]["決定"].value
), 0) / 3);
expect("精神障害・知的障害 令和5〜7年度平均", mentalAverage, 99133);

const newSample = nintei["新規裁定・抽出1000件"]["合計"];
expect("抽出 新規合計", newSample["計"].value, 1000);
expect("抽出 新規非該当", newSample["非該当"].value, 130);
expect("抽出 新規非該当率", newSample["非該当"].pct, 13.0);
expect("抽出 1級", newSample["1級"].value, 109);
expect("抽出 2級", newSample["2級"].value, 539);
expect("抽出 3級", newSample["3級"].value, 221);

const types = nintei["診断書種類別・新規裁定"];
expect("抽出 精神", types["精神障害"]["件数"].value, 703);
expect("抽出 外部", types["外部障害"]["件数"].value, 194);
expect("抽出 内部", types["内部障害"]["件数"].value, 131);
expect("精神 非該当率", types["精神障害"]["非該当"].pct, 12.1);
expect("外部 非該当率", types["外部障害"]["非該当"].pct, 10.8);
expect("内部 非該当率", types["内部障害"]["非該当"].pct, 20.6);
expect("精神 不支給の目安下位合計", nintei["精神障害・不支給事案"]["上記2区分の合計"]["割合"].value, 75.3);
/* 別添1 の非該当率の推移。令和2〜6年度は業務統計の JSON と一致すること(令和元年度は報告書だけ) */
const trend = nintei["非該当率の推移(報告書 別添1)"];
expect("推移 令和元年度", trend["令和元年度"].pct, 12.4);
for (const [label, year] of [["令和2年度", r02], ["令和3年度", r03], ["令和4年度", r04], ["令和5年度", r05], ["令和6年度", r06]]) {
  expect(`推移 ${label}(業務統計と一致)`, trend[label].pct, year["決定区分別件数"]["新規裁定・合計"]["非該当"].pct);
}

const renewalSample = nintei["再認定・抽出10000件"]["合計"];
expect("抽出 再認定合計", renewalSample["計"].value, 10000);
expect("抽出 継続", renewalSample["継続"].value, 9681);
expect("抽出 継続率", renewalSample["継続"].pct, 96.8);
expect("抽出 増額", renewalSample["増額改定"].value, 139);
expect("抽出 増額率", renewalSample["増額改定"].pct, 1.4);
expect("抽出 減額", renewalSample["減額改定"].value, 75);
expect("抽出 減額率", renewalSample["減額改定"].pct, 0.8);
expect("抽出 停止", renewalSample["支給停止"].value, 105);
expect("抽出 停止率", renewalSample["支給停止"].pct, 1.0);

expect("点検 不支給事案", tenken["不支給事案"]["令和8年3月31日現在"]["点検済"].value, 14841);
expect("点検 支給へ変更", tenken["不支給事案"]["令和8年3月31日現在"]["支給へ変更"].value, 444);
expect("点検 支給事案", tenken["支給事案"]["令和8年11月30日現在"]["点検済"].value, 23478);
expect("点検 上位等級へ変更", tenken["支給事案"]["令和8年11月30日現在"]["上位等級へ変更"].value, 0);

expect("訂正反映", sources.sources.gyoumuToukeiR06.correction, "訂正反映: あり(令和7年10月31日)");
for (const [name, expected] of Object.entries({
  "精神障害・知的障害": 87697,
  "呼吸器疾患": 636,
  "循環器疾患": 3990,
  "腎疾患・肝疾患・糖尿病": 6953,
  "血液・造血器・その他": 4451,
  "眼": 2837,
  "聴覚等": 2859,
  "肢体": 21425
})) {
  expect(`訂正後支給件数 ${name}`, r06["診断書種類別件数・新規裁定"][name]["支給"].value, expected);
}

const nonApplicableNote = sources.sources.gyoumuToukeiR06.notes.join("\n");
if (!nonApplicableNote.includes("障害の程度以外の理由も含む")) {
  failures.push({ label: "非該当の定義注記", expected: "障害の程度以外の理由も含む", actual: nonApplicableNote });
}

const years = [r02, r03, r04, r05, r06, r07].map((year) => year["年度"]);
expect("年次推移 年度数", years.length, 6);

/* トップの「次にやること」6枚と「ほかの人はどうだったか」(docs/top-2026-09-15-instructions.md §2-5)。
   精神の不支給事案 85件は区分の件数の合計(lib/stats.ts の MENTAL_NON_PAYMENT_CASES と同じ計算) */
const mentalCases = Object.values(nintei["精神障害・不支給事案"]).reduce((sum, row) => sum + (row["件数"]?.value ?? 0), 0);
expect("精神 不支給事案 件数", mentalCases, 85);
expect("再認定 支給停止率", renewalTotal["支給停止"].pct, 1.1);
/* meta description(9/13 に決めた文言。変えない)とコメントは検査から外し、描画に使う部分だけを見る */
const topSource = ["app/page.tsx", "app/shougainenkin/page.tsx"].map((file) => readFileSync(join(root, file), "utf8")).join("\n").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^const DESCRIPTION = .*$/gm, "");
for (const literal of ["146225", "146,225", "304456", "304,456", "144107", "144,107", "208177", "208,177", "13.0%", "10.6%", "1.1%", "1.0%", "85件"]) {
  if (topSource.includes(literal)) failures.push({ label: "トップの統計値ハードコード", expected: "data/statsから描画", actual: literal });
}

const pageSource = readFileSync(join(root, "app/suuji/page.tsx"), "utf8");
const forbiddenLiterals = [
  "144107", "144,107", "15211", "15,211", "208177", "208,177", "98917", "98,917",
  "146225", "146,225", "18982", "18,982", "304456", "304,456",
  "99386", "99,386", "95173", "95,173", "75.3", "9681", "9,681",
  "14841", "14,841", "12918", "12,918", "444件"
];
for (const literal of forbiddenLiterals) {
  if (pageSource.includes(literal)) failures.push({ label: "本文の統計値ハードコード", expected: "data/statsから描画", actual: literal });
}

if (origin) {
  const response = await fetch(`${origin.replace(/\/$/, "")}/suuji`);
  const html = await response.text();
  expect("/suuji status", response.status, 200);
  for (const marker of ["kz-numbers", "suuji-stat-grid", "suuji-bar-track", "suuji-stacked", "suuji-line-chart"]) {
    if (!html.includes(marker)) failures.push({ label: `グラフ ${marker}`, expected: "rendered", actual: "missing" });
  }
  /* 割合の棒10本(病気の種類3・非該当3・更新の結果4)。どの棒も、数字の入った説明(aria-label)が付き、長さは割合のまま(100% が右端)であること(2026-12-19) */
  const typesR07 = r07["診断書種類別・大分類・新規裁定"];
  const kinds = ["精神障害", "外部障害", "内部障害"];
  const bars = [
    ...kinds.map((name) => [name, typesR07[name]["件数"].pct]),
    ...kinds.map((name) => [name, typesR07[name]["非該当"].pct]),
    ["継続", 96.5], ["増額改定", renewalR07["増額改定"].pct], ["減額改定", renewalR07["減額改定"].pct], ["支給停止", 1.0],
  ];
  const drawn = [...html.matchAll(/<div class="suuji-bar-track"[^>]*aria-label="([^"]*)"[^>]*><span style="width:([\d.]+)%"/g)].map((m) => `${m[1]} 長さ${m[2]}`);
  const wanted = bars.map(([name, pct]) => `${name} ${pct.toFixed(1)}% 長さ${pct}`);
  expect("割合の棒(説明と長さ)", drawn.join(" / "), wanted.join(" / "));
  expect("割合の棒の本数", (html.match(/class="suuji-bar-track"/g) ?? []).length, bars.length);
  for (const text of ["144,107件", "89.4%", "98,917件", "208,177件", "75.3%", "14,841件", "444件", "23,478件"]) {
    if (!html.includes(text)) failures.push({ label: `本文表示 ${text}`, expected: "rendered from data", actual: "missing" });
  }
  if (html.includes("執筆メモ")) failures.push({ label: "執筆メモ", expected: "not rendered", actual: "rendered" });

  /* 2026-12-18 のサイト刷新で、トップはセルフチェックの入口になり、統計の数字は置かなくなった。数字は /suuji で確かめる(上の本文表示) */
  for (const text of ["10.6%", "1.0%"]) {
    if (!html.includes(text)) failures.push({ label: `本文表示 ${text}`, expected: "rendered from data", actual: "missing" });
  }
}

console.log(JSON.stringify({
  anchors: failures.length === 0 ? "ok" : "failed",
  checked,
  years,
  mentalAverage,
  correction: sources.sources.gyoumuToukeiR06.correction,
  nonApplicableDefinition: "障害の程度以外の理由も含む",
  hardcodedStatisticLiterals: failures.filter((item) => item.label === "本文の統計値ハードコード").length,
  failures
}, null, 2));

if (failures.length) process.exitCode = 1;
