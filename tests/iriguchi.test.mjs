// 申立書の道具の入口の出し分けと、計測の検査(lib/iriguchi.ts・lib/moushitatesho-early.ts・lib/moushitatesho-track.ts・lib/copy-text.ts)。
//   npm run test:iriguchi
// 画面の検査は scripts/verify-iriguchi.mjs。
import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import vm from "node:vm";
const { KATA_JS, kataOf } = await import("../lib/iriguchi.ts");
const { fillSlot, MARK_START, nameButton } = await import("../lib/moushitatesho-early.ts");
const { copyText } = await import("../lib/copy-text.ts");
const { appStorePlace } = await import("../lib/app-store-click.ts");

const IOS = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)";
const ANDROID = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0";
const MAC = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.5 Safari/605.1.15";
const CASES = {
  iphone: [
    ["iPhone の Safari", { userAgent: `${IOS} Version/18.5 Mobile/15E148 Safari/604.1`, platform: "iPhone", maxTouchPoints: 5 }],
    ["iPhone の Chrome", { userAgent: `${IOS} CriOS/140.0.0.0 Mobile/15E148 Safari/604.1` }],
    ["iPhone の Google アプリ", { userAgent: `${IOS} GSA/380.0 Mobile/15E148 Safari/604.1` }],
    ["iPhone の LINE", { userAgent: `${IOS} Mobile/15E148 Safari Line/15.0.0` }],
    ["iPad(前の名乗り)", { userAgent: "Mozilla/5.0 (iPad; CPU OS 12_5 like Mac OS X) AppleWebKit/605.1.15 Version/12.1 Mobile/15E148 Safari/604.1" }],
    ["iPad(Mac を名乗る)", { userAgent: MAC, platform: "MacIntel", maxTouchPoints: 5 }],
  ],
  android: [
    ["Android の Chrome", { userAgent: `${ANDROID} Mobile Safari/537.36`, platform: "Linux armv81", maxTouchPoints: 5 }],
    ["Android のタブレット", { userAgent: `${ANDROID} Safari/537.36` }],
    ["Android の Samsung のブラウザ", { userAgent: "Mozilla/5.0 (Linux; Android 14; SAMSUNG SM-S921Q) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/28.0 Chrome/130.0.0.0 Mobile Safari/537.36" }],
    ["Android の Firefox", { userAgent: "Mozilla/5.0 (Android 14; Mobile; rv:140.0) Gecko/140.0 Firefox/140.0" }],
    ["Cubot のスマホ(名前に bot が入る)", { userAgent: "Mozilla/5.0 (Linux; Android 11; CUBOT NOTE 20) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36" }],
  ],
  hoka: [
    ["Windows", { userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36", platform: "Win32", maxTouchPoints: 0 }],
    ["Windows(画面にさわれる)", { userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36", platform: "Win32", maxTouchPoints: 10 }],
    ["Mac", { userAgent: MAC, platform: "MacIntel", maxTouchPoints: 0 }],
    ["Chromebook", { userAgent: "Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36" }],
    ["Windows Phone(両方を名乗る)", { userAgent: "Mozilla/5.0 (Windows Phone 10.0; Android 6.0.1; Microsoft; Lumia 950) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/52.0 Mobile Safari/537.36 Edge/15.15063" }],
    ["名乗りが空", { userAgent: "" }],
    ["名乗りが無い", {}],
    ["Google のスマホ用の巡回", { userAgent: "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)" }],
    ["Google のパソコン用の巡回", { userAgent: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Googlebot/2.1; +http://www.google.com/bot.html) Chrome/140.0.0.0 Safari/537.36" }],
    ["Google の検査ツール", { userAgent: "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36 (compatible; Google-InspectionTool/1.0;)" }],
    ["Google のほかの巡回", { userAgent: "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36 (compatible; GoogleOther)" }],
    ["AdSense の巡回", { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 14_7_1 like Mac OS X) AppleWebKit/605.1.15 (compatible; Mediapartners-Google/2.1; +http://www.google.com/bot.html)" }],
    ["Bing の巡回", { userAgent: "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Mobile Safari/537.36 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)" }],
    ["Apple の巡回", { userAgent: `${IOS} Version/17.4 Mobile/15E148 Safari/604.1 (Applebot/0.1; +http://www.apple.com/go/applebot)` }],
    ["Yahoo の巡回", { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 13_3 like Mac OS X) (compatible; Yahoo! Slurp; http://help.yahoo.com/help/us/ysearch/slurp)" }],
    ["Facebook の下見", { userAgent: "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)" }],
  ],
};

test("端末の見分け: 部品の側と、画面を描く前のスクリプトが、同じ正しい答えになる", () => {
  for (const [kata, list] of Object.entries(CASES)) for (const [name, navigator] of list) {
    assert.equal(kataOf(navigator), kata, `${name}(部品)`);
    assert.equal(vm.runInNewContext(KATA_JS, { navigator }), kata, `${name}(スクリプト)`);
  }
  assert.equal(kataOf(undefined), "hoka");
});

test("描く前のスクリプト: 形が合うときだけ動き、いつもの形(パソコン・巡回)では何もしない", () => {
  const run = (code, kata) => {
    const button = { textContent: "はじめる", classList: { list: [], add(x) { this.list.push(x); } } };
    const slot = { innerHTML: "" };
    const attributes = kata ? { "data-kata": kata } : {};
    const mt = { getAttribute: (n) => attributes[n] ?? null, setAttribute: (n, v) => { attributes[n] = v; } };
    vm.runInNewContext(code, { document: { currentScript: { closest: () => mt, previousElementSibling: slot, parentNode: { querySelector: () => button } } }, navigator: { userAgent: CASES[kata ?? "hoka"][0][1].userAgent }, localStorage: { getItem: () => null }, sessionStorage: { getItem: () => null } });
    return { slot: slot.innerHTML, text: button.textContent, classes: button.classList.list, attributes };
  };
  const html = '<p class="a">「あ」\'\\ </p><script>x</script>';
  assert.equal(run(fillSlot("iphone", html), "iphone").slot, html);
  assert.equal(run(fillSlot("iphone", html), "android").slot, "");
  assert.equal(run(fillSlot("iphone", html)).slot, "");
  assert.ok(!fillSlot("iphone", html).includes("<"), "スクリプトの中に < が残ると、HTML が途中で切れる");
  assert.deepEqual([run(nameButton("iphone", "書く", true), "iphone")].map((r) => [r.text, r.classes])[0], ["書く", ["kz-button-outline"]]);
  assert.equal(run(nameButton("iphone", "書く", true), "android").text, "はじめる");
  assert.deepEqual(["iphone", "android", undefined].map((k) => run(nameButton(null, "見本"), k).text), ["見本", "見本", "はじめる"]);
  for (const kata of ["iphone", "android"]) assert.equal(run(MARK_START, kata).attributes["data-kata"], kata);
  assert.deepEqual(run(MARK_START).attributes, {});
});

/* ---- 計測。module の中に「もう送った」を覚えるので、毎回あたらしく読む ---- */
let n = 0;
async function track() {
  const { setAnalyticsSender } = await import("../lib/analytics-send.ts");
  const sent = [];
  setAnalyticsSender((name, params) => sent.push([name, params]));
  return { ...(await import(`../lib/moushitatesho-track.ts?${(n += 1)}`)), sent };
}

test("計測: 名前と値が決まったとおりで、同じ手順は1回だけ。見本と自分の分は別", async () => {
  const { trackMoushitate, trackStep, yesNo, sent } = await track();
  trackMoushitate("tool_iriguchi_view", { kata: "android" });
  trackMoushitate("tool_link_copy", {});
  trackMoushitate("moushitate_start", { mihon: yesNo(false), tsuzuki: yesNo(true) });
  for (const step of [1, 2, 3, 2, 1, 2, 3, 4, 5, 4, 5]) trackStep(step, false);
  trackStep(1, true); trackStep(1, true);
  trackMoushitate("moushitate_save", { shurui: "chudan", step: 3 });
  trackMoushitate("moushitate_insatsu", { shurui: "pdf" });
  trackMoushitate("moushitate_tasuke_open", { basho: "nyuyoku" });
  trackMoushitate("moushitate_bun", { basho: "nyuyoku", ireta: yesNo(true) });
  trackMoushitate("moushitate_bango", { basho: "nyuyoku" });
  trackMoushitate("moushitate_mikurabe", { shurui: "ato" });
  assert.deepEqual(sent, [
    ["tool_iriguchi_view", { kata: "android" }],
    ["tool_link_copy", {}],
    ["moushitate_start", { mihon: "false", tsuzuki: "true" }],
    ...[1, 2, 3, 4, 5].map((step) => ["moushitate_step", { step, mihon: "false" }]),
    ["moushitate_step", { step: 1, mihon: "true" }],
    ["moushitate_save", { shurui: "chudan", step: 3 }],
    ["moushitate_insatsu", { shurui: "pdf" }],
    ["moushitate_tasuke_open", { basho: "nyuyoku" }],
    ["moushitate_bun", { basho: "nyuyoku", ireta: "true" }],
    ["moushitate_bango", { basho: "nyuyoku" }],
    ["moushitate_mikurabe", { shurui: "ato" }],
  ]);
});

test("app_store_click の place: リンクの印が先、無ければページの住所のはじめの1つ", () => {
  assert.equal(appStorePlace("/dougu/moushitatesho", "tool_top"), "tool_top");
  assert.equal(appStorePlace("/dougu/moushitatesho", "tool_bottom"), "tool_bottom");
  for (const [path, want] of [["/", "top"], ["/app", "app"], ["/about", "about"], ["/columns/shinsei-kikan", "columns"], ["/shinsei", "shinsei"], ["/shinsei/", "shinsei"], ["/kizuki", "kizuki"], ["/%E3%81%82", "other"]]) assert.equal(appStorePlace(path), want, path);
  assert.equal(appStorePlace("/app", "へんな 印"), "app");
});

/* ---- リンクのコピー ---- */
const saved = { document: globalThis.document, navigator: Object.getOwnPropertyDescriptor(globalThis, "navigator"), HTMLElement: globalThis.HTMLElement };
afterEach(() => { globalThis.document = saved.document; globalThis.HTMLElement = saved.HTMLElement; if (saved.navigator) Object.defineProperty(globalThis, "navigator", saved.navigator); });
function browserWith({ clipboard, exec }) {
  Object.defineProperty(globalThis, "navigator", { configurable: true, value: { clipboard } });
  globalThis.HTMLElement = class { focus() { this.focused = true; } };
  const before = new globalThis.HTMLElement(), log = { removed: 0 };
  globalThis.document = {
    activeElement: before, body: { append() {} },
    createElement: () => ({ style: {}, select() { log.selected = this.value; }, remove() { log.removed += 1; } }),
    execCommand: (name) => { if (exec instanceof Error) throw exec; log.command = name; return exec; },
  };
  return { before, log };
}
test("コピー: 新しいやり方 → だめなら古いやり方 → それもだめなら false。後始末をする", async () => {
  const copied = [];
  browserWith({ clipboard: { writeText: async (t) => { copied.push(t); } } });
  assert.equal(await copyText("あ"), true); assert.deepEqual(copied, ["あ"]);
  let b = browserWith({ clipboard: { writeText: async () => { throw new Error("断られた"); } }, exec: true });
  assert.equal(await copyText("い"), true); assert.deepEqual([b.log, b.before.focused], [{ removed: 1, selected: "い", command: "copy" }, true]);
  b = browserWith({ clipboard: undefined, exec: false });
  assert.equal(await copyText("う"), false); assert.equal(b.log.removed, 1);
  b = browserWith({ clipboard: undefined, exec: new Error("無い") });
  assert.equal(await copyText("え"), false); assert.equal(b.log.removed, 1);
});
