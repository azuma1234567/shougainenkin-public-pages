/* 計測のイベントを、components/Analytics.tsx の「貯めてから送る」仕組みに渡す。
   gtag.js は表示のあとに読むので、読み終わる前に window.gtag を直接呼ぶと、そのイベントは捨てられる。
   画面が出てすぐのイベントも落とさないよう、ここを通す。計測を止めている人・本番の住所でないときは、送られない。 */
export type EventParams = Record<string, string | number>;
type Sender = (name: string, params: EventParams) => void;

let sender: Sender | null = null;
/* Analytics の準備より先に起きたイベント */
const waiting: [string, EventParams][] = [];

export function setAnalyticsSender(next: Sender | null) {
  sender = next;
  if (sender) for (const [name, params] of waiting.splice(0)) sender(name, params);
}

export function sendAnalyticsEvent(name: string, params: EventParams) {
  if (sender) sender(name, params);
  else if (waiting.length < 50) waiting.push([name, params]);
}
