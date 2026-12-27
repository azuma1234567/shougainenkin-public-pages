/* セルフチェック(/check)の計測。送るのは「どのチェックか」「どの方法でシェアしたか」「文に結果を入れたか(yes / no)」だけ。
   点数・区切り・答えは、どのイベントにも入れない。
   window.gtag が無ければ(計測を止めている人・本番の住所でないとき)何もしない。 */
import type { CheckKind } from "@/lib/check";

export type ShareMethod = "native" | "x" | "line" | "copy";

function send(name: string, params: Record<string, string>) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  window.gtag("event", name, params);
}

/* 「結果を見る」を押して、結果が出たとき。どのチェックかだけを送る */
export const trackCheckComplete = (kind: CheckKind) => send("check_complete", { check_kind: kind });

/* 結果の下の「シェアする」。native は端末のシェアの画面。withResult は、結果を入れるほうを選んだか(どの区分かは送らない) */
export const trackCheckShare = (kind: CheckKind, method: ShareMethod, withResult: boolean) =>
  send("check_share", { check_kind: kind, method, with_result: withResult ? "yes" : "no" });

/* /check と /kizuki をつなぐリンク。リンクに data-check-link を付けると、押したときに
   components/Analytics.tsx が check_link_click { link } を送る。送るのは、どのリンクかだけ。
   サイトの中の移動では、どのページから来たかを GA4 に送っていない(最初のページだけ)ので、page_view からは分からない。 */
export type CheckLink = "kizuki_top" | "kizuki_bottom" | `check_result_${CheckKind}` | "check_hub";
