/* 「部分的に社労士に頼む」のカードの計測。イベントの名前と値は、ここの型だけで決める(一覧は docs/tanomu-unyou.md)。
   送るのは、どのコラム・どの場面で、どの頼み方・どの先が押されたか、だけ。個人に関わるものは送らない。
   計測を止めている人・本番の住所でないときは、送られない(components/Analytics.tsx)。 */
import type { Bamen, Shurui } from "@/data/tanomu";
import type { Kakaku, Okiba } from "@/data/tanomu-saki";
import { sendAnalyticsEvent } from "@/lib/analytics-send";
import { recordSent } from "@/lib/kakunin";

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

export function trackTanomu<Name extends TanomuEventName>(name: Name, common: TanomuCommon, params: TanomuEvents[Name]) {
  const all = { ...common, ...params } as Record<string, string | number>;
  sendAnalyticsEvent(name, all);
  recordSent(name, all);
}
