/* 申立書の道具(/dougu/moushitatesho と、印刷のページ)の計測。イベントの名前と値は、ここの型だけで決める(一覧は docs/moushitatesho-keisoku.md)。
   送るのは、どの入口が出たか・どのボタンを押したか・手順の何番目まで進んだか・保存や印刷をしたか、だけ。
   **入力した中身(文・氏名・傷病名・日付・期間の数・書けた量)は、どのイベントにも入れない。**
   計測を止めている人・本番の住所でないときは、送られない(components/Analytics.tsx)。 */
import { sendAnalyticsEvent } from "@/lib/analytics-send";
import type { Basho } from "@/data/moushitatesho/tasuke";
import type { Kakikata } from "@/data/moushitatesho/types";
import type { Kata } from "@/lib/iriguchi";
import { recordSent } from "@/lib/kakunin";

type YesNo = "true" | "false";
export const yesNo = (value: boolean): YesNo => (value ? "true" : "false");
/* 手順の番号。画面の上の「1 / 5」と同じ(lib/moushitatesho-periods.ts の STAGES) */
export type StepNumber = 1 | 2 | 3 | 4 | 5;

export type MoushitateEvents = {
  /* 入口が出た。ページを開いて、はじめの画面が出たときに1回 */
  tool_iriguchi_view: { kata: Kata };
  /* iPhone の形で「このままブラウザで書く」を押した */
  tool_browser_start: object;
  /* Android の形で「このページのリンクをコピーする」を押した */
  tool_link_copy: object;
  /* 書きはじめた。tsuzuki は「続きから」、mihon は「見本で試す」 */
  moushitate_start: { mihon: YesNo; tsuzuki: YesNo };
  /* その手順の画面が、はじめて出た */
  moushitate_step: { step: StepNumber; mihon: YesNo };
  /* 途中の保存。chudan は「中断する」(その場で残してから離れる)、file は下書きをファイルに書き出した */
  moushitate_save: { shurui: "chudan" | "file"; step: StepNumber };
  /* 印刷。page は印刷のページを開いた、pdf は PDF ができた(iPhone・iPad だけ) */
  moushitate_insatsu: { shurui: "page" | "pdf" };
  /* 書くときの助け(2026-12-26)。どの所を開いたか・押したか、だけ。入力した中身・選んだ番号・回数は、送らない。見本では送らない */
  moushitate_tasuke_open: { basho: Basho };
  /* 期間ごとに書く(3 / 5)で、どちらの書き方の画面を使ったか。1回ずつ */
  moushitate_kakikata: { erabi: Kakikata };
  /* AI(2026-12-28)。同意の画面で押したボタン・送った結果・できた文の画面で押したボタン。答えも、できた文も、送らない。見本では数えない */
  moushitate_ai_doui: { erabi: "doui" | "tsukawanai" };
  moushitate_ai_tsunagu: { kekka: "seikou" | "shippai" | "jougen" };
  moushitate_ai_kakunin: { erabi: "atteiru" | "mouichido" | "naosu" };
  /* 「この文を入れる」(true)・「入れない」(false)。期間は「合っている（用紙に入れる）」 */
  moushitate_bun: { basho: Basho; ireta: YesNo };
  /* 「この番号にする」。どの番号かは送らない */
  moushitate_bango: { basho: Basho };
  /* 見比べる画面で進んだ */
  moushitate_mikurabe: { shurui: "insatsu" | "ato" };
};
export type MoushitateEventName = keyof MoushitateEvents;

export function trackMoushitate<Name extends MoushitateEventName>(name: Name, params: MoushitateEvents[Name]) {
  const all = { ...params } as Record<string, string | number>;
  sendAnalyticsEvent(name, all);
  recordSent(name, all);
}

/* 同じ手順は1回だけ。「戻る」で行き来しても、印刷のページから戻っても、二重に送らない(読みこみ直したら、また1回)。
   見本と、自分の分は、別に数える */
const seen = new Set<string>();
export function trackStep(step: StepNumber, mihon: boolean) {
  const key = `${step}-${mihon}`;
  if (seen.has(key)) return;
  seen.add(key);
  trackMoushitate("moushitate_step", { step, mihon: yesNo(mihon) });
}
/* 書き方も、開いてから1回ずつ(期間ごとには数えない。期間の数が分かってしまうため)。見本では呼ばない */
export function trackKakikata(erabi: Kakikata) {
  if (seen.has(erabi)) return;
  seen.add(erabi);
  trackMoushitate("moushitate_kakikata", { erabi });
}
