/* 「悩みの入口」(components/NayamiCard.tsx)の計測。作りは lib/check-track.ts と同じ。
   送るのは、どのコラムか・どの地点か・どの悩みか・行き先・出し方(ui)だけ。個人に関わるものは送らない。
   window.gtag が無ければ(計測を止めている人・本番の住所でないとき)何もしない。同意の扱いは components/Analytics.tsx のまま。 */
function send(name: string, params: Record<string, string | boolean>) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", name, params);
}

/* 出し方。いまは、下から出るカードだけ */
const UI = "card";

/* すべてに、コラムのスラッグと地点の記号(a〜i)を付ける。個別の指定のコラムには kobetsu: true も付ける */
export function nayamiTrack(pageSlug: string, chiten: string, kobetsu: boolean) {
  const common = { page_slug: pageSlug, chiten, ...(kobetsu ? { kobetsu: true } : {}) };
  return {
    /* カードが自動で出たとき */
    show: () => send("nayami_card_show", common),
    /* ×(または Esc)で閉じたとき */
    dismiss: () => send("nayami_card_dismiss", common),
    /* 悩みの行を押したとき。dest は、行き先のページの住所(節を指すときは「#…」つき。?from=nayami の目印は入れない) */
    click: (nayamiId: string, dest: string) => send("nayami_click", { ...common, nayami_id: nayamiId, dest, ui: UI }),
    /* 「どれでもない方は、…へ」を押したとき */
    hoka: (dest: string) => send("nayami_hoka_click", { ...common, dest, ui: UI }),
  };
}
