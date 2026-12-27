// 結果の下の「シェアする」の文と、選ぶ所を出す決まりの検査(lib/check-share.ts・lib/check.ts の canShareResult・lib/check-track.ts)。
//   npm run test:check-share
// 画面の検査は scripts/verify-check-share.mjs。文は、運営者の指示(2026-12-27)をここに書きうつして、くらべる。
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { afterEach, test } from "node:test";
const { bandOf, canShareResult, rseLevel } = await import("../lib/check.ts");
const { shareHref, shareText, shareUrl } = await import("../lib/check-share.ts");
const { trackCheckShare } = await import("../lib/check-track.ts");
const { MEASURES, STRESS_METER } = await import("../data/check/questions.ts");
const { MAP, PAGES, RSE_RESULT, SHARE } = await import("../data/check/texts.ts");

const HEAD = { stress: "こころのストレスチェックをやってみた。", utsu: "うつの症状のチェックをやってみた。", fuan: "不安の症状のチェックをやってみた。", jikokouteikan: "自己肯定感チェックをやってみた。" };
const TAIL = { stress: "無料・登録なしで、2〜4分。", utsu: "無料・登録なしで、約2分。", fuan: "無料・登録なしで、約1分。", jikokouteikan: "無料・登録なしで、約1分。" };
const BANDS = { stress: ["低い", "中くらい", "高い"], utsu: ["ごく軽い", "軽い", "中くらい", "やや重い", "重い"], fuan: ["ごく軽い", "軽い", "中くらい", "重い"], jikokouteikan: ["低め", "平均的", "高め"] };
const KINDS = Object.keys(HEAD);

test("区分の名前は、結果の画面に出しているものと同じ", () => {
  assert.deepEqual(STRESS_METER.bands.map((b) => b.name), BANDS.stress);
  for (const kind of ["utsu", "fuan"]) assert.deepEqual(MEASURES[kind].bands.map((b) => b.name), BANDS[kind]);
  assert.deepEqual(Object.values(RSE_RESULT.levels), BANDS.jikokouteikan);
});

test("結果を入れないときの文", () => {
  for (const kind of KINDS) assert.equal(shareText(kind, null), HEAD[kind] + TAIL[kind]);
});

test("結果を入れるときの文(4つのチェックの、すべての区分)", () => {
  for (const kind of KINDS) for (const band of BANDS[kind]) assert.equal(shareText(kind, band), `${HEAD[kind]}結果は「${band}」だった。${TAIL[kind]}`);
});

test("文の中の数字は、かかる時間だけ(点数は入らない)", () => {
  for (const kind of KINDS) for (const band of [null, ...BANDS[kind]]) assert.deepEqual(shareText(kind, band).match(/\d+/g), TAIL[kind].match(/\d+/g));
});

test("うつ・不安のいちばん重い区分では、選ぶ所を出さない(すべての点数)", () => {
  for (const kind of ["utsu", "fuan"]) for (let total = 0; total <= MEASURES[kind].max; total++) assert.equal(canShareResult(kind, { total, q9: 0 }), bandOf(MEASURES[kind].bands, total).name !== "重い", `${kind} ${total}点`);
});

test("うつの9問目に0以外で答えたら、点数にかかわらず出さない。答えずに進んだときは、点数だけで決まる", () => {
  for (let total = 1; total <= 27; total++) for (const q9 of [1, 2, 3]) assert.equal(canShareResult("utsu", { total, q9 }), false);
  assert.equal(canShareResult("utsu", { total: 12, q9: undefined }), true);
  assert.equal(canShareResult("utsu", { total: 20, q9: undefined }), false);
});

test("ストレスと自己肯定感は、どの点数でも出す", () => {
  for (let total = STRESS_METER.min; total <= STRESS_METER.max; total++) assert.equal(canShareResult("stress", { total }), true);
  for (let total = 0; total <= 30; total++) { assert.equal(canShareResult("jikokouteikan", { total }), true); assert.ok(BANDS.jikokouteikan.includes(RSE_RESULT.levels[rseLevel(total)])); }
});

test("リンクと utm は前と同じ。X と LINE に渡る文は、画面の文と一字一句同じ", () => {
  for (const kind of KINDS) {
    const url = shareUrl(kind);
    assert.equal(url, `https://shougainenkin-note.net/check/${kind}?utm_source=share&utm_medium=social`);
    for (const band of [null, ...BANDS[kind]]) {
      const text = shareText(kind, band);
      const x = new URL(shareHref("x", text, url)), line = new URL(shareHref("line", text, url));
      assert.equal(x.origin + x.pathname, "https://x.com/intent/post");
      assert.equal(line.origin + line.pathname, "https://social-plugins.line.me/lineit/share");
      for (const u of [x, line]) { assert.equal(u.searchParams.get("text"), text); assert.equal(u.searchParams.get("url"), url); }
    }
  }
});

afterEach(() => { delete globalThis.window; });
test("計測に入れるのは、チェックの名前・方法・yes か no だけ", () => {
  const sent = [];
  globalThis.window = { gtag: (...args) => sent.push(args) };
  trackCheckShare("utsu", "x", true);
  trackCheckShare("fuan", "native", false);
  assert.deepEqual(sent, [
    ["event", "check_share", { check_kind: "utsu", method: "x", with_result: "yes" }],
    ["event", "check_share", { check_kind: "fuan", method: "native", with_result: "no" }],
  ]);
});

test("ストレスチェックの時間は「2〜4分」。/check/stress の中の2つの表記だけ、前のまま", () => {
  assert.equal(PAGES.stress.time, "23問・2〜4分");
  assert.equal(MAP.steps[0].time, "2〜4分");
  assert.equal(MAP.sheets.stress.sub, "月1回・2〜4分");
  for (const file of ["app/page.tsx", "app/kizuki/page.tsx"]) assert.doesNotMatch(readFileSync(file, "utf8"), /約[34]分/, file);
  assert.equal((readFileSync("data/check/texts.ts", "utf8").match(/約4分/g) ?? []).length, 1);
  assert.match(SHARE.note, /このページのリンクと上の文だけです。点数や答えは入りません。$/);
});
