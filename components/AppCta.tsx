import { appStoreLink } from "@/lib/constants";
import AppStoreBadge from "@/components/AppStoreBadge";

// 記事に挿入する共通の「アプリ紹介」CTA。
// ct には記事slugを渡す(App Storeキャンペーンリンクの計測用)。
export default function AppCta({ ct }: { ct: string }) {
  return (
    <aside className="app-cta">
      <p className="app-cta-title">申立書を、アプリで最後まで</p>
      <p>
        質問に答えていくと、病歴・就労状況等申立書ができあがります。年金事務所の様式のまま印刷できます。
      </p>
      <p>
        <AppStoreBadge href={appStoreLink(ct)} />
      </p>
    </aside>
  );
}
