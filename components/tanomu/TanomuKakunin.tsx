"use client";
import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { sentEvents } from "@/lib/tanomu-track";

/* 運営者の確認用。アドレスに ?tanomu=kakunin を付けて開いたときだけ、送ったイベントを画面の下に並べる。
   ふだんは、この部品のファイルも読みこまない(TanomuCard の lazy)。 */
const NONE: ReturnType<typeof sentEvents.get> = [];
export default function TanomuKakunin() {
  const events = useSyncExternalStore(sentEvents.subscribe, sentEvents.get, () => NONE);
  useEffect(() => { document.documentElement.setAttribute("data-tanomu-kakunin", ""); return () => document.documentElement.removeAttribute("data-tanomu-kakunin"); }, []);
  return createPortal(
    <div className="tanomu-kakunin" role="log" aria-label="送ったイベント（確認用）" tabIndex={0}>
      <p>送ったイベント（確認用）{events.length}件</p>
      <ol>{events.map((event, index) => <li key={index}>{event.at} {event.name} {JSON.stringify(event.params)}</li>)}</ol>
    </div>,
    document.body,
  );
}
