/* アクセス解析(components/Analytics.tsx)を動かしてよい住所かどうか。
   本番(www が付く場合も)だけ。Vercel のプレビュー(*.vercel.app)やローカルで開いた分を GA4 の数字に混ぜない。 */
import { SITE_URL } from "@/lib/constants";

const PRODUCTION_HOSTNAME = new URL(SITE_URL).hostname;

export function isProductionHostname(hostname: string): boolean {
  return hostname === PRODUCTION_HOSTNAME || hostname === `www.${PRODUCTION_HOSTNAME}`;
}
