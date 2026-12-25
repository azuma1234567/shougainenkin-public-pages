/* 「悩みの入口」(components/NayamiIriguchi.tsx・NayamiCard.tsx)の計測。作りは lib/check-track.ts と同じ。
   送るのは、どのコラムか・どの悩みか・行き先・出し方(ui)だけ。個人に関わるものは送らない。
   window.gtag が無ければ(計測を止めている人・本番の住所でないとき)何もしない。同意の扱いは components/Analytics.tsx のまま。 */
function send(name: string, params: Record<string, string>) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", name, params);
}

/* 出し方。いまは、下から出るカードだけ */
const UI = "card";

/* カードが自動で出たとき */
export const trackNayamiCardShow = (pageSlug: string) => send("nayami_card_show", { page_slug: pageSlug });

/* ×(または Esc)で閉じたとき */
export const trackNayamiCardDismiss = (pageSlug: string) => send("nayami_card_dismiss", { page_slug: pageSlug });

/* 悩みの行を押したとき。dest は、行き先のページの住所(節を指すときは「#…」つき。?from=nayami の目印は入れない) */
export const trackNayamiClick = (pageSlug: string, nayamiId: string, dest: string) => send("nayami_click", { page_slug: pageSlug, nayami_id: nayamiId, dest, ui: UI });

/* 「どれでもない方は、…へ」を押したとき */
export const trackNayamiHokaClick = (pageSlug: string, dest: string) => send("nayami_hoka_click", { page_slug: pageSlug, dest, ui: UI });
