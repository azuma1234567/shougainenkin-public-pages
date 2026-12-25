/* 「部分的に社労士に頼む」のカードの計測。イベントの名前と値は、ここの型だけで決める(一覧は docs/tanomu-unyou.md)。
   送るのは、どのコラム・どの場面で、どの頼み方・どの先が押されたか、だけ。個人に関わるものは送らない。
   計測を止めている人・本番の住所でないときは、送られない(components/Analytics.tsx)。 */
import type { Bamen, Shurui } from "@/data/tanomu";
import type { Kakaku, Okiba } from "@/data/tanomu-saki";
import { sendAnalyticsEvent } from "@/lib/analytics-send";

export type TanomuCommon = { page_slug: string; bamen: Bamen };
/* 1: はじめの画面(頼み方をえらぶ) / 2: えらんだあとの画面 */
export type Dan = 1 | 2;

export type TanomuEvents = {
  tanomu_card_show: object;
  tanomu_card_dismiss: { dan: Dan };
  tanomu_shurui_click: { shurui: Shurui; saki_ari: "true" | "false" };
  tanomu_back: { shurui: Shurui };
  tanomu_free_click: { dan: Dan; dest: string };
  tanomu_out_click: { saki: string; shurui: Shurui; okiba: Okiba; kakaku: Kakaku; jun: number };
};
export type TanomuEventName = keyof TanomuEvents;

/* 自分の確認用。アドレスに ?tanomu=kakunin を付けて開いたときだけ、送ったイベントを画面の下に並べる(components/tanomu/TanomuKakunin.tsx) */
export type SentEvent = { at: string; name: TanomuEventName; params: Record<string, string | number> };
const listeners = new Set<() => void>();
let sent: readonly SentEvent[] = [];
export const isKakunin = () => new URLSearchParams(window.location.search).get("tanomu") === "kakunin";
export const sentEvents = {
  subscribe: (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
  get: () => sent,
};

export function trackTanomu<Name extends TanomuEventName>(name: Name, common: TanomuCommon, params: TanomuEvents[Name]) {
  const all = { ...common, ...params } as Record<string, string | number>;
  sendAnalyticsEvent(name, all);
  if (listeners.size === 0 && !isKakunin()) return;
  sent = [...sent, { at: new Date().toLocaleTimeString("ja-JP"), name, params: all }];
  listeners.forEach((listener) => listener());
}
