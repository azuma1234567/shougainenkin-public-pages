// App Store へのリンクが、アプリごとに正しいイベント名と app_id になること(lib/app-store-click.ts)。
// 実際のページのリンクを押して送られる中身は scripts/verify-app-store-click.mjs が見る。
import assert from "node:assert/strict";
import { test } from "node:test";
const { appStoreClick } = await import("../lib/app-store-click.ts");
const { KIZUKI_APP } = await import("../lib/kizuki/app.ts");
const { APP_STORE_URL } = await import("../lib/constants.ts");

const KOKORO = { eventName: "kokoro_app_store_click", appId: "6845470737" };
const NENKIN = { eventName: "app_store_click", appId: "6790402509" };

test("新しいアプリ: どの形の URL でも kokoro_app_store_click", () => {
  for (const url of [
    "https://apps.apple.com/jp/app/id6845470737?pt=129162943&ct=site_kizuki&mt=8",
    "https://apps.apple.com/app/apple-store/id6845470737?pt=129162943&ct=site_kizuki&mt=8",
    "https://apps.apple.com/jp/app/apple-store/id6845470737?pt=129162943&ct=site_kizuki&mt=8",
    "https://apps.apple.com/jp/app/id6845470737",
    "https://apps.apple.com/jp/app/%E6%B0%97%E3%81%A5%E3%81%8D/id6845470737?uo=4",
  ]) assert.deepEqual(appStoreClick(url), KOKORO, url);
});

test("紹介ページの定数は、渡されたキャンペーンリンクそのもの", () => {
  assert.equal(KIZUKI_APP.storeUrl, "https://apps.apple.com/jp/app/id6845470737?pt=129162943&ct=site_kizuki&mt=8");
  assert.deepEqual(appStoreClick(KIZUKI_APP.storeUrl), KOKORO);
});

test("セルフチェックの結果の下のリンクは、印だけちがう(ct=site_check)。送るイベントは同じ", () => {
  assert.equal(KIZUKI_APP.checkStoreUrl, "https://apps.apple.com/jp/app/id6845470737?pt=129162943&ct=site_check&mt=8");
  assert.deepEqual(appStoreClick(KIZUKI_APP.checkStoreUrl), KOKORO);
});

test("障害年金申請サポート: 今まで通り app_store_click", () => {
  for (const url of [APP_STORE_URL, "https://apps.apple.com/jp/app/id6790402509", "https://apps.apple.com/app/apple-store/id6790402509?pt=1&ct=x&mt=8"]) {
    assert.deepEqual(appStoreClick(url), NENKIN, url);
  }
});

test("ID が無い App Store のリンクは app_store_click(app_id なし)、App Store 以外は送らない", () => {
  assert.deepEqual(appStoreClick("https://apps.apple.com/jp/charts/iphone"), { eventName: "app_store_click", appId: null });
  /* ID の一部が同じ・クエリにだけ ID がある、は新しいアプリではない */
  assert.deepEqual(appStoreClick("https://apps.apple.com/jp/app/id68454707370"), { eventName: "app_store_click", appId: "68454707370" });
  assert.deepEqual(appStoreClick("https://apps.apple.com/jp/app/id6790402509?ct=6845470737"), NENKIN);
  assert.equal(appStoreClick("https://example.com/app/id6845470737"), null);
  assert.equal(appStoreClick("/kizuki"), null);
});
