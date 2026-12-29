// 検査の一覧(2026-12-28)。scripts/kensa.mjs が、これを全部流す。
// 新しい検査のファイルを作ったら、ここに足す。足し忘れると、kensa.mjs が不合格にする。
//   run    node に渡すもの。{origin} は、手元のサーバーの住所
//   heavy  ブラウザを使う(同時に2本まで)。ほかは同時に4本まで
//   alone  自分でサーバーを立てる・同じファイルを書く(1本ずつ)
//   env    足す環境変数。{origin} と {port} が使える
const alias = ["--import", "./scripts/lib/ts-alias.mjs"];
const s = (name, file, more = {}) => ({ name, run: [...(more.alias === false ? [] : alias), `scripts/${file}`, ...(more.args ?? [])], ...more });
const o = { args: ["{origin}"] };

export const KENSA = [
  { name: "tests", run: [...alias, "--test", "{tests}"] },
  s("yougo", "verify-yougo.mjs", { env: { VERIFY_ORIGIN: "{origin}" } }),
  s("hub-content", "verify-hub-content.mjs"),
  s("amounts-rule", "verify-amounts-rule.mjs"),
  s("early-pension", "verify-early-pension-amounts.mjs"),
  s("kingaku", "verify-kingaku.mjs"),
  s("mitate", "verify-mitate/verify.mjs"),
  s("shorui", "verify-shorui/verify.mjs"),
  s("madoguchi-parse", "madoguchi/parse.test.mjs"),
  s("madoguchi", "verify-madoguchi/verify.mjs"),
  s("disease-batch3", "verify-disease-batch3.mjs", { env: { VERIFY_ORIGIN: "{origin}" } }),
  s("erabu-batch2", "verify-erabu-batch2.mjs"),
  s("joukyou-okane-batch2", "verify-joukyou-okane-batch2.mjs"),
  s("morita-saigen", "import-morita.mjs", { args: ["--check"] }),
  s("gokai", "verify-gokai.mjs", { env: { VERIFY_ORIGIN: "{origin}" } }),
  s("tasuke-sync", "check-tasuke-sync.mjs", { ichi: "文は、印と同じです。" }),
  s("sitemap-dates", "check-sitemap-dates.mjs"),
  s("stats", "verify-stats.mjs", { ...o, json: "checked" }),
  s("hub-map", "verify-hub-map.mjs", { ...o, json: "checkedInternalTargets" }),
  s("disease-hubs", "verify-disease-hubs.mjs", { ...o, json: "checked" }),
  s("aio", "verify-aio.mjs", o),
  s("columns", "verify-columns.mjs", { ...o, heavy: true }),
  s("fonts", "verify-fonts.mjs", { ...o, heavy: true }),
  s("site-graph", "verify-site-graph.mjs", { ...o, heavy: true }),
  s("app-store-click", "verify-app-store-click.mjs", { ...o, heavy: true }),
  s("check-share", "verify-check-share.mjs", { ...o, heavy: true }),
  s("jukyuugo", "verify-jukyuugo.mjs", { heavy: true, env: { BASE: "{origin}" } }),
  s("iriguchi", "verify-iriguchi.mjs", { ...o, heavy: true }),
  s("tasuke", "verify-tasuke.mjs", { ...o, heavy: true }),
  s("shitsumon", "verify-shitsumon.mjs", { ...o, heavy: true }),
  s("tanomu", "verify-tanomu.mjs", { ...o, heavy: true }),
  s("motion", "verify-motion.mjs", { ...o, heavy: true }),
  s("naibu", "verify-naibu.mjs", { ...o, heavy: true, alone: true }),
  s("kaigai", "verify-kaigai.mjs", { ...o, heavy: true, alone: true }),
  s("mitate-print", "verify-mitate/print.mjs", { heavy: true, alone: true }),
  s("shorui-print", "verify-shorui/print.mjs", { heavy: true, alone: true }),
  s("madoguchi-print", "verify-madoguchi/print.mjs", { heavy: true, alone: true }),
  s("moushitatesho-layout", "verify-moushitatesho-layout.mjs", { heavy: true, alone: true }),
  s("moushitatesho", "verify-moushitatesho/verify.mjs", { heavy: true, alone: true }),
  s("moushitatesho-overlay", "verify-moushitatesho/overlay.mjs", { heavy: true, alone: true }),
  s("gamen-live", "verify-moushitatesho/gamen/live.cjs", { heavy: true, args: ["{origin}", "{tmp}/live"] }),
  s("gamen-mihon", "verify-moushitatesho/gamen/mihon.cjs", { heavy: true, args: ["{origin}", "{tmp}/mihon"] }),
  s("moushitate-ai", "verify-moushitate-ai.mjs", { heavy: true, args: ["{origin}"] }), /* NEXT_PUBLIC_TURNSTILE_SITE_KEY を付けて組み立てたものに流す */
  s("prelaunch", "prelaunch-check.mjs", { heavy: true, alone: true, args: ["{origin}", "kensa-tmp.md"] }),
];

/** 流さないもの。わけを書く */
export const NOZOKU = {
  "scripts/check-saiketsu-urls.mjs": "外の裁決のページを何十件も開くので、裁決を足したときだけ手で流す(npm run check:saiketsu-urls)",
  "scripts/check-tanomu-links.mjs": "広告のリンクを調べる。月に1回、手で流す決まり(npm run check:tanomu-links)",
  "scripts/verify-gokai-bodies.mjs": "検査の部品。verify-gokai の中で呼ばれて動く(1本で流しても、何も動かない)",
  "scripts/verify-moushitatesho/fixtures.mjs": "検査ではなく、検査が使う見本",
  "scripts/verify-moushitatesho/samples.mjs": "検査ではなく、検査が使う見本",
  "scripts/verify-moushitatesho/gamen/run.cjs": "live と mihon を1本ずつ手で流すための入口。中身は gamen-live・gamen-mihon で流している",
  "scripts/verify-naibu/machi.mjs": "検査ではなく、verify-naibu が使う部品",
};
