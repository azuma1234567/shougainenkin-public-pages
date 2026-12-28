// 申立書の道具の AI: 送る中身・送る前の止め・足された言葉の見つけ方(2026-12-28)。答えは架空。
import assert from "node:assert/strict";
import test from "node:test";
await import("../scripts/lib/ts-alias.mjs");
const { hasPrivateNumber, payloadOf, tomeru, withoutHint } = await import("../lib/moushitatesho-ai.ts");
const { tashitaKotoba } = await import("../lib/moushitatesho-tashita.ts");
const { douiOf, VERSION, AI_ON } = await import("../data/moushitatesho/ai-doui.ts");
const w = (more = {}) => ({ id: "a", from: "2019-04", to: "2021-03", jushin: true, kikan: "みほんクリニック", text: "用紙の文", work: null, kotae: { shoujouKotoba: { erabi: [], hitokoto: "眠れなかった" } }, ...more });

test("送る中身は、この期間の答えと、病院・年月・受診・傷病名だけ", () => {
  const p = payloadOf({ byoumei: "うつ病", seikyuusha: { name: "見本 花子", address: "東京都見本区", tel: "090-0000-1111" } }, w());
  assert.deepEqual(Object.keys(p).sort(), ["byouin", "byoumei", "doui", "from", "jushin", "text", "to"]);
  assert.equal(p.text, "症状：眠れなかった。"); assert.doesNotMatch(JSON.stringify(p), /花子|見本区|090|用紙の文/);
  assert.equal(payloadOf({ byoumei: "" }, w({ jushin: false })).byouin, "", "受診していない期間は、病院の名前を送らない");
  assert.equal(payloadOf({ byoumei: "" }, w({ to: "" })).to, "現在"); assert.equal(payloadOf({ byoumei: "" }, w({ to: "", toFumei: true })).to, "");
});
test("電話番号・年金番号らしい数字は止め、日付や金額や量は止めない", () => {
  for (const t of ["090-1234-5678", "０９０ １２３４ ５６７８", "03(1234)5678", "1234-567890", "090ー1234ー5678", "123456789012"]) assert.ok(hasPrivateNumber(`答え ${t} です`), t);
  for (const t of ["2019年4月から2021年3月", "月に3日、週に4日", "1日6時間、月8万5,000円", "2020/06/15", "5mgを2錠、10mgを1錠", "2019-04"]) assert.ok(!hasPrivateNumber(t), t);
  assert.equal(tomeru(payloadOf({ byoumei: "" }, w({ kikan: "03-1234-5678" }))), "bangou"); assert.equal(tomeru(payloadOf({ byoumei: "" }, w())), null);
});
test("足された言葉: 答えに無い症状・数字・人・治療・期間・程度・わけを見つける。言いかえは見つけない", () => {
  const has = (bun, word) => assert.ok(tashitaKotoba(bun, w(), "うつ病").some((f) => f.word.includes(word) && bun.slice(f.at).startsWith(f.word)), `${bun} → ${word}`);
  has("眠れませんでした。食欲もありませんでした。", "食欲"); has("週に3回、眠れませんでした。", "3"); has("母に助けられ、眠れませんでした。", "母"); has("睡眠薬を飲みました。", "薬");
  has("毎日眠れませんでした。", "毎日"); has("眠れなかったため、つらい状態でした。", "ため"); has("みなみ病院で、眠れないと話しました。", "みなみ病院");
  assert.deepEqual(tashitaKotoba("眠れませんでした。", w(), "うつ病"), []); assert.deepEqual(tashitaKotoba("みほんクリニックに通院していました。2019年4月ごろは、眠れませんでした。", w(), "うつ病"), []);
});
test("助けた人: 書き足しに助けの名前が無くても、選んだ助けが1つなら、その人に色を付けない。ほかの人・ほかの助けには付ける", () => {
  const t = (erabi, hitokoto) => w({ kotae: { tasuke: { erabi, hitokoto, dare: ["家族"] } } }), hito = (bun, x) => tashitaKotoba(bun, x, "うつ病").filter((f) => f.shurui === "人").map((f) => f.word);
  const one = t(["食事のしたく"], "母が週に3回、作ってくれた。");
  assert.deepEqual(hito("食事のしたくは、母が週に3回、作ってくれました。", one), []);
  assert.deepEqual(hito("食事のしたくは、姉が週に3回、作ってくれました。", one), ["姉"]);
  assert.deepEqual(hito("食事のしたくは、母がしてくれました。", t(["食事のしたく"], "通院は母が付き添ってくれた。")), ["母"], "ほかの助けの話");
  assert.deepEqual(hito("掃除は、母がしてくれました。", t(["食事のしたく", "掃除や洗濯"], "母が作ってくれた。")), ["母"], "助けが2つなら、どちらの話か分からない");
});
test("頼み方の印が文に写ったら、取り除く", () => assert.equal(withoutHint("掃除をしてもらいました（だれがしたかは書かれていない）。"), "掃除をしてもらいました。"));
test("送り先の書き方は2通り。版が分かれていて、OpenAI の版に Claude の名前が出ない", () => {
  assert.notEqual(VERSION.claude, VERSION.openai); assert.match(JSON.stringify(douiOf("claude")), /Anthropic/); assert.doesNotMatch(JSON.stringify(douiOf("openai")), /Anthropic|Claude/); assert.match(JSON.stringify(douiOf("openai")), /OpenAI/);
  assert.equal(AI_ON, false, "Turnstile の鍵が無いときは、ボタンを出さない");
});
