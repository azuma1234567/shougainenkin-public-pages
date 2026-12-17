/* セルフチェック(/check)の計測。送るのは「どのチェックか」と「どの方法でシェアしたか」だけ。
   点数・区切り・答えは、どのイベントにも入れない。
   window.gtag が無ければ(計測を止めている人・本番の住所でないとき)何もしない。 */
import type { CheckKind } from "@/lib/check";

export type ShareMethod = "native" | "x" | "line" | "copy";

function send(name: string, params: Record<string, string>) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", name, params);
}

/* 結果の下の「シェアする」。native は端末のシェアの画面 */
export const trackCheckShare = (kind: CheckKind, method: ShareMethod) => send("check_share", { check_kind: kind, method });
