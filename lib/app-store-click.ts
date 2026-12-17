/* App Store へのリンクのクリックを GA4 に送るときの、イベント名とアプリの ID(components/Analytics.tsx)。
   アプリは、リンクの URL の中の ID(…/id6845470737)で見分ける。
   ふつうのリンクでもキャンペーンリンク(?pt=…&ct=…&mt=8)でも同じ結果になる。 */
import { KIZUKI_APP } from "@/lib/kizuki/app";

const APP_STORE_HOSTNAME = "apps.apple.com";

export type AppStoreClick = { eventName: "app_store_click" | "kokoro_app_store_click"; appId: string | null };

/** App Store へのリンクでなければ null。 */
export function appStoreClick(href: string): AppStoreClick | null {
  let url: URL;
  try {
    url = new URL(href);
  } catch {
    return null;
  }
  if (url.hostname !== APP_STORE_HOSTNAME) return null;
  const appId = /\/id(\d+)(?:\/|$)/.exec(url.pathname)?.[1] ?? null;
  return { eventName: appId === KIZUKI_APP.id ? "kokoro_app_store_click" : "app_store_click", appId };
}
