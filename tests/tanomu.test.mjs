// 「部分的に社労士に頼む」のカードの、決まりとデータの検査。
//   npm run test:tanomu
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { BAMEN, BAMEN_IDS, BUN, MURYOU_SAKI, NASHI_KIJI, NAYAMI_KIJI, SHURUI_IDS, TANOMU_KIJI, YAKUSOKU } from "../data/tanomu.ts";
import { KAKAKU_IDS, OKIBA_IDS, TANOMU_SAKI } from "../data/tanomu-saki.ts";
import { gyouFor, junOf, muryouHref, oldestMonth, sakiFor, sakiHref, shitaFor, shuffled } from "../lib/tanomu.ts";
import { canShowMore, dismissedRecently } from "../lib/shita-card.ts";
import { cameFromCard, withFrom } from "../lib/nayami-from.ts";
import { nayamiCardData } from "../lib/nayami-iriguchi.ts";
import { COLUMNS } from "../lib/columns.ts";

const UTM = "utm_source=shougainenkin-note&utm_medium=referral&utm_campaign=tanomu";
const slugs = COLUMNS.map((c) => c.slug);
/* 全部を「出す」にしたデータ。出すかどうかを変えても、決まりの検査は変わらない */
const ALL = TANOMU_SAKI.map((s) => ({ ...s, dasu: true }));

test("割り当て: 全部のコラムが1か所にだけ書いてあり、無いスラッグは無い", () => {
  const written = [...Object.values(TANOMU_KIJI).flat(), ...NAYAMI_KIJI, ...NASHI_KIJI];
  assert.equal(new Set(written).size, written.length, "同じコラムが2か所にある");
  for (const slug of written) assert.ok(slugs.includes(slug), `無いスラッグ: ${slug}`);
  assert.deepEqual(slugs.filter((slug) => !written.includes(slug)), [], "どこにも書いていないコラム(カードは出ない)");
  assert.deepEqual(Object.keys(TANOMU_KIJI), [...BAMEN_IDS]);
  assert.deepEqual(shitaFor("shinsei-kikan"), { dasu: "nayami" });
  assert.deepEqual(shitaFor("shinsa-shikumi-nintei-i"), { dasu: "nashi" });
  assert.deepEqual(shitaFor("fushikyu-85ken"), { dasu: "tanomu", bamen: "fushikyu" });
  assert.deepEqual(shitaFor("nai-kiji"), { dasu: "nashi" });
  for (const slug of NAYAMI_KIJI) assert.ok(nayamiCardData(slug), `悩みのカードの中身が無い: ${slug}`);
});

test("カードの行: 順番は 相談 → 見てもらう → 任せる。数は hajime と shindansho が2、ほかは3", () => {
  for (const bamen of BAMEN_IDS) {
    const rows = gyouFor(bamen);
    assert.equal(rows.length, ["hajime", "shindansho"].includes(bamen) ? 2 : 3, bamen);
    assert.deepEqual(rows.map((r) => r.shurui), SHURUI_IDS.filter((s) => BAMEN[bamen].gyou[s]));
    assert.ok(BAMEN[bamen].midashi.endsWith("。") && rows.every((r) => r.text.endsWith("。")), bamen);
  }
});

test("先のデータ: id が重ならず、値が決まったもので、アドレスと日付の形が正しい", () => {
  assert.equal(new Set(TANOMU_SAKI.map((s) => s.id)).size, TANOMU_SAKI.length);
  for (const s of TANOMU_SAKI) {
    assert.match(s.id, /^[a-z0-9]+(-[a-z0-9]+)*$/, s.id);
    for (const key of ["name", "setsumei", "ryoukin"]) assert.ok(s[key].trim() && s[key] === s[key].trim(), `${s.id} ${key}`);
    assert.ok(SHURUI_IDS.includes(s.shurui) && OKIBA_IDS.includes(s.okiba) && KAKAKU_IDS.includes(s.kakaku), s.id);
    if (s.bamen !== "all") {
      assert.ok(s.bamen.length > 0 && s.bamen.every((b) => BAMEN_IDS.includes(b)), s.id);
      assert.equal(new Set(s.bamen).size, s.bamen.length, s.id);
      for (const b of s.bamen) assert.ok(BAMEN[b].gyou[s.shurui], `${s.id}: 場面 ${b} に、${s.shurui} の行が無い`);
    }
    const url = new URL(s.url);
    assert.ok(["http:", "https:"].includes(url.protocol) && url.hostname.includes("."), s.id);
    assert.ok(!/\s/.test(s.url) && !s.url.includes("utm_"), s.id);
    assert.equal(url.hostname === "coconala.com", s.okiba === "coconala", `${s.id}: 置き場とアドレスが合わない`);
    assert.match(s.kakunin, /^\d{4}-\d{2}-\d{2}$/, s.id);
    assert.equal(new Date(s.kakunin).toISOString().slice(0, 10), s.kakunin, `${s.id}: 無い日付`);
    assert.equal(typeof s.dasu, "boolean");
  }
});

test("料金の帯が、料金の文のいちばん安い額と合っている(「＋税」は1割を足す)", () => {
  for (const s of TANOMU_SAKI) {
    const yen = Math.min(...[...s.ryoukin.matchAll(/\d[\d,]*/g)].map((m) => Number(m[0].replaceAll(",", "")))) * (s.ryoukin.includes("＋税") ? 1.1 : 1);
    assert.equal(s.kakaku, yen <= 5000 ? "a" : yen <= 30000 ? "b" : "c", `${s.id} ${yen}`);
  }
});

test("場面と種類で、先をしぼる: 決めた数。無い組み合わせは0(システム開発中)", () => {
  const want = { soudan: Object.fromEntries(BAMEN_IDS.map((b) => [b, 6])), miru: { shoshinbi: 1, moushitate: 3, teishutsu: 3 }, makaseru: { moushitate: 7 } };
  for (const bamen of BAMEN_IDS) for (const { shurui } of gyouFor(bamen)) assert.equal(sakiFor(bamen, shurui, ALL).length, want[shurui][bamen] ?? 0, `${bamen} ${shurui}`);
});

test("dasu を false にすると、その先だけ消える。最後の1つを消すと0(システム開発中)", () => {
  const off = (id) => ALL.map((s) => ({ ...s, dasu: s.id !== id }));
  assert.deepEqual(sakiFor("koushin", "soudan", off("coco-massan-soudan")).map((s) => s.id), sakiFor("koushin", "soudan", ALL).map((s) => s.id).filter((id) => id !== "coco-massan-soudan"));
  assert.equal(sakiFor("shoshinbi", "miru", ALL).length, 1);
  assert.equal(sakiFor("shoshinbi", "miru", off("farrier-miru")).length, 0);
});

test("入れかえ: 中身は同じで、順番だけ変わる。もとの並びは変えない。かたよらない", () => {
  const list = sakiFor("moushitate", "makaseru", ALL), before = JSON.stringify(list), seen = new Set();
  for (let i = 0; i < 200; i += 1) {
    const mixed = shuffled(list);
    assert.deepEqual(mixed.map((s) => s.id).sort(), list.map((s) => s.id).sort());
    seen.add(mixed.map((s) => s.id).join());
  }
  assert.ok(seen.size > 50);
  assert.equal(JSON.stringify(list), before);
  const first = {};
  for (let i = 0; i < 6000; i += 1) { const x = shuffled(["a", "b", "c"])[0]; first[x] = (first[x] ?? 0) + 1; }
  for (const x of ["a", "b", "c"]) assert.ok(Math.abs(first[x] - 2000) < 250, `${x} ${first[x]}`);
  assert.deepEqual(shuffled([]), []);
});

test("jun: 一覧の中で何番目か。1から", () => {
  const list = shuffled(sakiFor("koushin", "soudan", ALL));
  list.forEach((s, i) => assert.equal(junOf(list, s.id), i + 1));
});

test("印(utm)の付け方", () => {
  const j = (url) => sakiHref({ url, okiba: "jimusho" });
  assert.equal(j("https://a.jp/"), `https://a.jp/?${UTM}`);
  assert.equal(j("https://a.jp/b.html?x=1"), `https://a.jp/b.html?x=1&${UTM}`);
  assert.equal(j("https://a.jp/b#c"), `https://a.jp/b?${UTM}#c`);
  assert.equal(j("https://a.jp/b?x=1#c?d"), `https://a.jp/b?x=1&${UTM}#c?d`);
  assert.equal(j("https://a.jp/b?"), `https://a.jp/b?${UTM}`);
  assert.equal(sakiHref({ url: "https://coconala.com/services/1", okiba: "coconala" }), "https://coconala.com/services/1");
  for (const s of TANOMU_SAKI) assert.equal(sakiHref(s).split("utm_source").length - 1, s.okiba === "jimusho" ? 1 : 0, s.id);
});

test("注意書きの年月: 出している先の、いちばん古い「確かめた日」", () => {
  assert.equal(oldestMonth([{ kakunin: "2026-12-25", dasu: true }, { kakunin: "2026-09-03", dasu: true }]), "2026年9月");
  assert.equal(oldestMonth([{ kakunin: "2026-12-25", dasu: true }, { kakunin: "2026-09-03", dasu: false }]), "2026年12月");
  assert.ok(BUN.chuui("2026年9月").at(-1).startsWith("料金は2026年9月までに調べたものです。"));
});

test("無料で聞ける所の行き先: 開いている記事と同じなら、もう1つのほう", () => {
  for (const slug of MURYOU_SAKI) assert.ok(slugs.includes(slug));
  for (const slug of slugs) assert.notEqual(muryouHref(slug), `/columns/${slug}`);
  assert.equal(muryouHref("hatachi-mae"), "/columns/nenkin-jimusho-soudan");
  assert.equal(muryouHref("nenkin-jimusho-soudan"), "/columns/muryou-soudan-psw");
});

test("× の日付: 6日目は出ない・7日たてば出る・8日目は出る。こわれた値では止まらない", () => {
  const now = "2026-12-25", ago = (n) => new Date(Date.parse(now) - n * 86400000).toISOString().slice(0, 10);
  for (const [n, closed] of [[0, true], [1, true], [6, true], [7, false], [8, false]]) assert.equal(dismissedRecently(ago(n), now), closed, `${n}日`);
  for (const broken of [null, "", "きのう", "2026/12/24"]) assert.equal(dismissedRecently(broken, now), false);
});

test("訪問の中の回数: 3本目までは出る・4本目は出ない", () => {
  assert.deepEqual([0, 1, 2, 3, 4].map(canShowMore), [true, true, true, false, false]);
});

test("カードから来た人の目印", () => {
  assert.equal(withFrom("/columns/a#b"), "/columns/a?from=nayami#b");
  assert.equal(withFrom("/columns/a", "tanomu"), "/columns/a?from=tanomu");
  assert.deepEqual(["?from=nayami", "?x=1&from=tanomu", "?from=x", ""].map(cameFromCard), [true, true, false, false]);
});

/* カードの中と、約束のページとで、言っていることが食いちがわない(文は data/tanomu.ts の YAKUSOKU だけ) */
test("約束の文: カード・/about・/terms・/privacy が同じ文を読み、古い約束が残っていない", () => {
  const card = BUN.chuui("2026年9月").join("");
  assert.ok(card.includes(YAKUSOKU.okane) && card.includes(YAKUSOKU.shikaku()) && card.startsWith("一部だけの業務と料金を、公式のページに書いている先を載せています。"));
  for (const page of ["about", "terms", "privacy"]) {
    const source = readFileSync(new URL(`../app/${page}/page.tsx`, import.meta.url), "utf8");
    for (const key of ["okane", "shikaku", "aida"]) assert.ok(source.includes(`YAKUSOKU.${key}`), `${page}: ${key}`);
    assert.doesNotMatch(source, /推薦|選定しません|仲介|斡旋/, page);
  }
});
