/* App Store へのリンクのクリックを GA4 に送るときの、イベント名とアプリの ID(components/Analytics.tsx)。
   アプリは、リンクの URL の中の ID(…/id6845470737)で見分ける。
   ふつうのリンクでもキャンペーンリンク(?pt=…&ct=…&mt=8)でも同じ結果になる。 */
import { KIZUKI_APP } from "@/lib/kizuki/app";

const APP_STORE_HOSTNAME = "apps.apple.com";

export type AppStoreClick = { eventName: "app_store_click" | "kokoro_app_store_click"; appId: string | null };

/** 押した場所(place)。リンクに data-place があればその値、無ければページの住所のはじめの1つ(/app → app、/columns/… → columns、/ → top)。
    /dougu/moushitatesho の値は tool_top(入口の枠)と tool_bottom(下の枠)。一覧は docs/moushitatesho-keisoku.md */
export type AppStorePlace = "tool_top" | "tool_bottom";
const PLACE_VALUE = /^[a-z][a-z0-9_-]{0,39}$/;
export function appStorePlace(pathname: string, marked?: string): string {
  if (marked && PLACE_VALUE.test(marked)) return marked;
  const first = pathname.split("/")[1] ?? "";
  return first === "" ? "top" : PLACE_VALUE.test(first) ? first : "other";
}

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
