// 計測(GA4)は本番の住所でしか動かない(lib/analytics-host.ts)。手元のサーバーで計測コードを動かして確かめるために、
// 検査のブラウザの中でだけ、本番の住所を手元のサーバーへ向ける。本物のサイトには届かない。
// GA4 への送信は、いままで通り呼び出し側が止めること(blockAnalyticsRules と route の 204)。
const PRODUCTION_HOST = "shougainenkin-note.net";

const blockAnalyticsRules = ["*.google-analytics.com", "google-analytics.com", "*.analytics.google.com", "analytics.google.com"]
  .map((host) => `MAP ${host} 127.0.0.1`);

/** origin(例: http://localhost:3200)を本番の住所として開くための、住所と Chromium の起動引数。 */
export function asProductionSite(origin) {
  const { protocol, hostname, port } = new URL(origin);
  const isProduction = hostname === PRODUCTION_HOST || hostname === `www.${PRODUCTION_HOST}`;
  if (!isProduction && protocol !== "http:") throw new Error(`計測の検査は、手元の http のサーバーか本番でだけ動かせる: ${origin}`);
  const target = `${hostname === "localhost" ? "127.0.0.1" : hostname}:${port || 80}`;
  const siteRules = isProduction ? [] : [`MAP ${PRODUCTION_HOST} ${target}`, `MAP www.${PRODUCTION_HOST} ${target}`];
  return {
    origin: isProduction ? origin : `http://${PRODUCTION_HOST}`,
    wwwOrigin: isProduction ? null : `http://www.${PRODUCTION_HOST}`,
    args: [`--host-resolver-rules=${[...siteRules, ...blockAnalyticsRules].join(", ")}`],
  };
}
