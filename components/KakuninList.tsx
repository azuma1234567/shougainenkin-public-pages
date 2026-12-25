"use client";
import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { sentEvents } from "@/lib/kakunin";
import "./kakunin.css";

/* 運営者の確認用。送ったイベントを、送った順に画面の下に並べる(lib/kakunin.ts) */
const NONE: ReturnType<typeof sentEvents.get> = [];
export default function KakuninList() {
  const events = useSyncExternalStore(sentEvents.subscribe, sentEvents.get, () => NONE);
  useEffect(() => { document.documentElement.setAttribute("data-kakunin", ""); return () => document.documentElement.removeAttribute("data-kakunin"); }, []);
  return createPortal(
    <div className="kakunin" role="log" aria-label="送ったイベント（確認用）" tabIndex={0}>
      <p>送ったイベント（確認用）{events.length}件</p>
      <ol>{events.map((event, index) => <li key={index}>{event.at} {event.name} {JSON.stringify(event.params)}</li>)}</ol>
    </div>,
    document.body,
  );
}
