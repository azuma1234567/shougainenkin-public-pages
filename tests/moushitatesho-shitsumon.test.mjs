// 質問形式の画面(2026-12-28)。答えを文にする型・病院から期間を作る決まり・前の下書きがそのまま開くこと
import assert from "node:assert/strict";
import test from "node:test";
import { SAMPLES } from "../scripts/verify-moushitatesho/samples.mjs";
import { emptyState, newWaku } from "../data/moushitatesho/types.ts";
import * as S from "../data/moushitatesho/shitsumon.ts";
import * as B from "../lib/moushitatesho-byouin.ts";
import { isOver5Years, printChecks, splitPeriod } from "../lib/moushitatesho-periods.ts";
import { normalize } from "../lib/moushitatesho-storage.ts";

const NOW = "2026-12", w = (o) => ({ ...newWaku(), ...o });
const k = (erabi = [], hitokoto = "", more = {}) => ({ erabi, hitokoto, ...more });
const months = (list) => list.map((x) => [x.from, x.to, x.jushin]);

test("問いと選択肢の数。どの選択肢にも、文の型がある", () => {
  assert.deepEqual(S.toiOf(true).map((t) => [t.id, t.options.length, t.max]), [["tsuuin", 5, 600], ["chiryou", 5, 600], ["shoujouKotoba", 0, 200], ["shigoto", 6, 600], ["ie", 6, 600], ["komatta", 0, 200], ["tasuke", 7, 600]]);
  assert.deepEqual(S.toiOf(false).map((t) => [t.id, t.options.length]), [["riyuu", 6], ["shoujou", 3], ["kurashi", 6], ["komatta", 0]]);
  for (const jushin of [true, false]) for (const t of S.toiOf(jushin)) for (const o of t.options) assert.match(t.bun([o], []), /^[^。]+。$/, `${t.id} ${o}`);
});

test("答えを文にする: 選んだ順ではなく、問いと選択肢の順。書いた言葉は、そのまま", () => {
  const src = w({ kotae: {
    tsuuin: k(["2週間に1回くらい"]), chiryou: k(["入院していた", "カウンセリングを受けていた", "薬を飲んでいた"], "薬は3回変わった"), shoujouKotoba: k([], "朝まで眠れない日が続いた。"),
    shigoto: k(["休職していた"], "半年休んだ"), ie: k(["横になっていることが多かった", "お風呂に入れない日があった", "食事をとれない日があった"]),
    komatta: k([], "つらかった", { motto: "電話に出られなかった" }), tasuke: k(["買い物", "声かけや見守り"], "", { dare: ["友人・知人", "家族"] }),
  }, tashi: "母と暮らしていた\n夜は眠れなかった！" });
  assert.equal(S.bunOf(src), "通院は、2週間に1回くらいだった。薬を飲み、カウンセリングを受けていた。入院していた。薬は3回変わった。朝まで眠れない日が続いた。仕事は、休職していた。半年休んだ。家では、横になっていることが多く、食事をとれない日、お風呂に入れない日があった。つらかった。電話に出られなかった。家族と、友人・知人に、買い物、声かけや見守りで助けてもらった。母と暮らしていた。夜は眠れなかった！");
  const no = w({ jushin: false, kotae: { riyuu: k(["病気だと思っていなかった", "落ち着いていたので行かなかった"]), shoujou: k(["つらい日がほとんどだった"]), kurashi: k(["行っていなかった"]), tsuuin: k(["週に1回くらい"]) } });
  assert.equal(S.bunOf(no), "病気だと思っていなかったこと、落ち着いていたことから、病院には行かなかった。つらい日がほとんどだった。仕事や学校には、行っていなかった。", "行っていない期間では、通院の答えが残っていても使わない");
  assert.equal(S.bunOf(w({ jushin: false, kotae: { riyuu: k(["行く気力や体力がなかった"]) } })), "行く気力や体力がなかったため、病院には行かなかった。");
});

test("答えの全部の組み合わせで、選んでいないことが文に出ない・選んだことが抜けない", () => {
  /* 文に出てよい言葉の目印。選択肢ごとに1つ */
  const mark = {
    薬を飲んでいた: "薬", カウンセリングを受けていた: "カウンセリング", デイケアや訪問看護を使っていた: "デイケア", 入院していた: "入院", 診察だけだった: "診察だけ",
    いつもどおり過ごせていた: "いつもどおり", 横になっていることが多かった: "横になって", 食事をとれない日があった: "食事をとれない", お風呂に入れない日があった: "お風呂", 掃除や洗濯ができない日があった: "掃除や洗濯ができない", 外に出られない日があった: "外に出られない",
    助けは受けていなかった: "受けていなかった", 食事のしたく: "食事のしたく", 掃除や洗濯: "掃除や洗濯", 買い物: "買い物", 通院のつきそい: "つきそい", お金や手続きのこと: "お金や手続き", 声かけや見守り: "見守り",
    病気だと思っていなかった: "病気だと", 行く気力や体力がなかった: "気力", お金や時間がなかった: "お金や時間", 治療が合わないと感じていた: "合わない", 落ち着いていたので行かなかった: "落ち着いていた", 行く病院が見つからなかった: "見つからなかった",
  };
  let count = 0;
  for (const jushin of [true, false]) for (const t of S.toiOf(jushin).filter((x) => x.many)) for (let bit = 1; bit < 2 ** t.options.length; bit += 1) {
    let kotae = S.NO_KOTAE;
    t.options.forEach((o, i) => { if (bit & (1 << i)) kotae = S.erabu(t, kotae, o); });
    const text = S.bunOf(w({ jushin, kotae: { [t.id]: kotae } })); count += 1;
    for (const o of t.options) assert.equal(text.includes(mark[o]), kotae.erabi.includes(o), `${t.id} ${kotae.erabi}: ${text}`);
    if (kotae.erabi.some((x) => t.alone?.includes(x))) assert.equal(kotae.erabi.length, 1);
    for (const heavy of ["まったく", "全く", "ひどく", "重い", "必ず", "毎日", "常に", "家族", "母"]) assert.ok(!text.includes(heavy), text);
  }
  assert.ok(count > 200, String(count));
});

test("「わからない・とばす」は、文に入らない。書いた言葉は消えず、選び直すと戻る", () => {
  const t = S.toiOf(true)[0], a = S.tobasu(k(["月に1回くらい"], "書いた言葉"));
  assert.deepEqual([a.erabi, a.hitokoto, a.tobasu], [[], "書いた言葉", true]);
  assert.equal(S.bunOf(w({ kotae: { tsuuin: a } })), ""); assert.equal(S.hasKotae(w({ kotae: { tsuuin: a } })), false);
  assert.equal(S.bunOf(w({ kotae: { tsuuin: S.erabu(t, a, "週に1回くらい") } })), "通院は、週に1回くらいだった。書いた言葉。");
});

test("だれに: 助けを選んだときだけ聞く。外したら、文にも出ない", () => {
  const t = S.toiOf(true).at(-1);
  assert.deepEqual([S.askDare(t, k()), S.askDare(t, k(["助けは受けていなかった"])), S.askDare(t, k(["買い物"]))], [false, false, true]);
  assert.equal(S.bunOf(w({ kotae: { tasuke: k(["助けは受けていなかった"], "", { dare: ["家族"] }) } })), "まわりの人の助けは、受けていなかった。");
  assert.equal(S.bunOf(w({ kotae: { tasuke: k(["買い物"]) } })), "買い物で助けてもらった。");
});

test("前の画面で書いた下書き(v3)が、1字も変わらずに開く。新しい画面の決まりを通しても、文も月も変わらない", () => {
  for (const [name, s] of Object.entries(SAMPLES)) {
    const open = normalize(JSON.parse(JSON.stringify(s)));
    assert.equal(open.version, 3); assert.deepEqual(open, s, name);
    assert.deepEqual(B.totonoeru(open.waku), s.waku, `${name}: 並びも中身も同じ`);
    const mae = B.findMae(open.waku), cards = B.cardsOf(open.waku, mae);
    assert.deepEqual(cards.flatMap((c) => c.items.map((x) => x.id)), s.waku.map((x) => x.id), `${name}: どの期間も、カードにある`);
  }
  const old = normalize({ ...SAMPLES.typical, waku: [w({ from: "2019-04", to: "2020-01", jushin: false, text: "行けなかった" }), ...SAMPLES.typical.waku] });
  assert.equal(B.findMae(old.waku), old.waku[0].id, "最初の病院より前の「行かなかった」期間は、いちばん上の問いの「あった」になる");
});

test("足した項目も、書き出し → 読み込みで変わらない", () => {
  const s = { ...emptyState(), mae: true, kakikata: "jibun", shiori: { step: 3, period: 1 }, waku: [w({ from: "2020-01", toFumei: true, kotae: { ie: k(["いつもどおり過ごせていた"]) }, tashi: "あ", kouho: { bun: "い", dekita: "う", mae: "え" }, maeno: "お" })] };
  assert.deepEqual(normalize(JSON.parse(JSON.stringify(s))), s);
});

test("病院のあいだが1か月より長くあくときだけ聞く", () => {
  const two = (to, from) => [w({ from: "2019-01", to, kikan: "A" }), w({ from, to: "", kikan: "B" })];
  assert.deepEqual(B.akiOf(two("2019-12", "2020-01"), NOW), []);
  assert.deepEqual(B.akiOf(two("2019-12", "2020-02"), NOW), [], "ちょうど1か月は聞かない");
  assert.deepEqual(B.akiOf(two("2019-12", "2020-03"), NOW).map((a) => [a.from, a.to]), [["2020-01", "2020-02"]]);
  assert.deepEqual(B.akiOf([w({ from: "2019-01", toFumei: true }), w({ from: "2022-01", to: "" })], NOW), [], "終わりの月が空なら、分からないので聞かない");
  assert.deepEqual(B.akiOf([w({ from: "2019-01", to: "2025-12" }), w({ from: "2020-01", to: "2020-03" }), w({ from: "2026-01", to: "" })], NOW), [], "重なっている病院の、長いほうで見る");
  assert.deepEqual(B.akiOf([w({ from: "2019-01", to: "2023-09" })], NOW).map((a) => [a.from, a.to, a.next]), [["2023-10", "", null]], "最後の病院から、いままで");
  assert.deepEqual(B.akiOf([w({ from: "2019-01", to: "2026-11" })], NOW), []);
  assert.deepEqual(B.akiOf([w({ from: "2019-01", to: "2023-09" }), B.newByouin()], NOW), [], "月がまだ空の病院があれば、最後のすき間は聞かない");
  assert.deepEqual(B.akiOf([w({ from: "2019-01", to: "2023-09" }), w({ from: "0002-01", to: "" })], NOW), [], "年を打っている途中では、聞かない");
});

test("すき間を埋めた期間は、病院の月を直すと、合わせて動く。病院が重なれば消える。書いてあれば残る", () => {
  let list = [w({ id: "a", from: "2019-01", to: "2019-12", kikan: "A" }), w({ id: "b", from: "2020-06", to: "", kikan: "B" })];
  list = B.umeru(list, B.akiOf(list, NOW)[0]);
  assert.deepEqual(months(list), [["2019-01", "2019-12", true], ["2020-01", "2020-05", false], ["2020-06", "", true]]);
  const card = (l, id) => B.cardsOf(l, null).find((c) => c.key === id);
  assert.deepEqual(months(B.editCard(list, card(list, "b"), { from: "2020-09" }))[1], ["2020-01", "2020-08", false]);
  assert.deepEqual(months(B.editCard(list, card(list, "a"), { to: "2020-02" }))[1], ["2020-03", "2020-05", false]);
  assert.deepEqual(months(B.editCard(list, card(list, "b"), { from: "0002-09" }))[1], ["2020-01", "2020-05", false], "打っている途中では動かない");
  assert.equal(B.editCard(list, card(list, "b"), { from: "2020-01" }).length, 2);
  const kaita = list.map((x) => (x.jushin ? x : { ...x, kotae: { riyuu: k(["病気だと思っていなかった"]) } }));
  assert.equal(B.editCard(kaita, card(kaita, "b"), { from: "2020-01" }).length, 3);
});

test("病院に行く前の時期: 発病の月から、最初の病院の前の月まで。病院の月が空なら、終わりも空", () => {
  const first = [w({ from: "2020-02", to: "", kikan: "A" })];
  const { waku } = B.addMae(first, "2019-04-10");
  assert.deepEqual(months(waku), [["2019-04", "2020-01", false], ["2020-02", "", true]]);
  assert.deepEqual(months(B.addMae(first, "2021-01").waku)[0], ["", "2020-01", false], "発病が、最初の病院より後なら入れない");
  const none = B.addMae([B.newByouin()], "2019-04").waku;
  assert.deepEqual([none[0].from, none[0].to, none[0].toFumei], ["2019-04", "", true]); assert.equal(B.rangeName(none[0]), "2019年4月〜時期未入力");
  assert.deepEqual(months(B.editCard(none, B.cardsOf(none, B.findMae(none))[0], { from: "2020-02" }))[0], ["2019-04", "2020-01", false]);
});

test("月が空の期間は、置いた場所のまま。ほかは古い順", () => {
  const list = [w({ id: "c", from: "2022-01" }), w({ id: "x", from: "" }), w({ id: "a", from: "2019-01" })];
  assert.deepEqual(B.naraberu(list).map((x) => x.id), ["a", "x", "c"]);
});

test("分けた病院は、カード1枚。名前は両方に、月は両はしに入る。境目は一緒に動く", () => {
  const src = w({ id: "a", from: "2015-01", to: "2024-12", kikan: "A" }), two = splitPeriod(src, NOW);
  const [card] = B.cardsOf(two, null);
  assert.equal(card.items.length, 2);
  assert.deepEqual(B.editCard(two, card, { kikan: "B" }).map((x) => x.kikan), ["B", "B"]);
  assert.deepEqual(months(B.editCard(two, card, { from: "2014-01", to: "2025-01" })), [["2014-01", "2019-12", true], ["2020-01", "2025-01", true]]);
  assert.deepEqual(months(B.editMonth(two, two[1].id, { from: "2018-04" })), [["2015-01", "2018-03", true], ["2018-04", "2024-12", true]]);
  assert.deepEqual(months(B.editMonth(two, two[0].id, { to: "2017-03" })), [["2015-01", "2017-03", true], ["2017-04", "2024-12", true]]);
  assert.equal(splitPeriod(w({ from: "2015-01", toFumei: true }), NOW), null); assert.equal(isOver5Years({ from: "2015-01", to: "", toFumei: true }, NOW), false);
});

test("知らせ: 5年・逆の月・「現在」のままの病院・重なり", () => {
  const at = (list, i, h = "") => B.shiraseOf(list, i, h, NOW).map((x) => x.text.slice(0, 12));
  assert.deepEqual(at([w({ from: "2015-01", to: "2020-01" })], 0), ["5年をこえています。3〜"]);
  assert.deepEqual(at([w({ from: "2020-05", to: "2020-01" })], 0), ["終わりが、始まりより前に"]);
  assert.deepEqual(at([w({ from: "2023-01", to: "", kikan: "A病院" }), w({ from: "2025-01", to: "" })], 1), ["A病院が「現在」になって"]);
  assert.deepEqual(at([w({ from: "2023-01", to: "2025-03" }), w({ from: "2025-01", to: "" })], 1), ["前の期間と重なっています"]);
  assert.deepEqual(at([w({ from: "2023-01", to: "2025-01" })], 0, "2023-02-03"), ["発病より前から始まってい"]);
});

test("印刷の前の確認: 「合っている」を押していない文を知らせる", () => {
  const s = { ...emptyState(), waku: [w({ text: "あ" }), w({ kouho: { bun: "い", dekita: "い" } }), w({})] };
  const c = printChecks(s).find((x) => x.step === 3);
  assert.deepEqual([c.ok, c.period, c.text], [false, 1, "期間 3の文が、まだ空欄です。期間 2に、まだ用紙に入れていない文があります。"]);
});
