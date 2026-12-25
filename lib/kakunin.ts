/* 運営者の確認用。アドレスに ?tanomu=kakunin を付けて開いたときだけ、送ったイベントを画面の下に並べる(components/Kakunin.tsx)。
   一度付けて開いたら、サイトの中を移っても(印刷のページなど)、読みこみ直すまで続く。ふだんは、何も覚えない。 */
export type SentEvent = { at: string; name: string; params: Record<string, string | number> };

const listeners = new Set<() => void>();
let sent: readonly SentEvent[] = [];
let on = false;

export const isKakunin = () => (on ||= typeof window !== "undefined" && new URLSearchParams(window.location.search).get("tanomu") === "kakunin");
export const sentEvents = {
  subscribe: (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
  get: () => sent,
};

export function recordSent(name: string, params: Record<string, string | number>) {
  if (!isKakunin()) return;
  sent = [...sent, { at: new Date().toLocaleTimeString("ja-JP"), name, params }];
  listeners.forEach((listener) => listener());
}
