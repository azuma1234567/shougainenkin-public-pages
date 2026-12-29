// 海外のボットを数えないための判定(lib/analytics-wait.ts)。
// 実際のページで送る・送らないは scripts/verify-kaigai.mjs が見る。
import assert from "node:assert/strict";
import { test } from "node:test";
const { waitsForInteraction, onFirstInteraction } = await import("../lib/analytics-wait.ts");

test("日本の時間帯では待たない", () => {
  assert.equal(waitsForInteraction(() => "Asia/Tokyo"), false);
});

test("日本でない時間帯では、最初の操作まで待つ", () => {
  for (const zone of ["America/Chicago", "Europe/London", "Asia/Seoul", "Asia/Shanghai", "UTC", "Etc/GMT-9"]) assert.equal(waitsForInteraction(() => zone), true, zone);
});

test("時間帯が取れない・空・エラーのときは待たない(今までどおり数える)", () => {
  for (const zone of [undefined, null, "", "  ", 0, {}, "Etc/Unknown"]) assert.equal(waitsForInteraction(() => zone), false, String(zone));
  assert.equal(waitsForInteraction(() => { throw new Error("使えない"); }), false);
});

test("何も渡さなければ、端末の時間帯を見る。Intl が壊れていても待たない", () => {
  const real = Intl.DateTimeFormat;
  try {
    for (const [zone, want] of [["Asia/Tokyo", false], ["America/Chicago", true]]) {
      Intl.DateTimeFormat = () => ({ resolvedOptions: () => ({ timeZone: zone }) });
      assert.equal(waitsForInteraction(), want, zone);
    }
    Intl.DateTimeFormat = undefined;
    assert.equal(waitsForInteraction(), false);
  } finally {
    Intl.DateTimeFormat = real;
  }
});

test("4つの操作のどれでも、最初の1回だけ呼ぶ", () => {
  for (const name of ["pointerdown", "touchstart", "keydown", "wheel"]) {
    const target = new EventTarget();
    let called = 0;
    onFirstInteraction(target, () => { called += 1; });
    for (const again of [name, name, "pointerdown", "keydown"]) target.dispatchEvent(new Event(again));
    assert.equal(called, 1, name);
  }
});

test("scroll など、触らなくても起きるものでは呼ばない", () => {
  const target = new EventTarget();
  let called = 0;
  onFirstInteraction(target, () => { called += 1; });
  for (const name of ["scroll", "resize", "load", "focus", "visibilitychange", "mousemove"]) target.dispatchEvent(new Event(name));
  assert.equal(called, 0);
});

test("待つのをやめたら、操作があっても呼ばない", () => {
  const target = new EventTarget();
  let called = 0;
  onFirstInteraction(target, () => { called += 1; })();
  target.dispatchEvent(new Event("pointerdown"));
  assert.equal(called, 0);
});
