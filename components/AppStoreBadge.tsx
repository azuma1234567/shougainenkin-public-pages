import Image from "next/image";
import { SITE_NAME } from "@/lib/constants";

export default function AppStoreBadge({ href, appName = SITE_NAME }: { href: string; appName?: string }) {
  return (
    <a
      className="app-store-badge-link"
      href={href}
      target="_blank"
      rel="noopener noreferrer external"
      aria-label={`App Storeから${appName}をダウンロード（新しいタブで開きます）`}
    >
      <Image
        className="app-store-badge-image"
        src="/app-store-badge.png"
        alt="App Storeからダウンロード"
        width={800}
        height={237}
        sizes="(max-width: 480px) 260px, 280px"
      />
    </a>
  );
}
