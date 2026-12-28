import Link from "next/link";
import Analytics from "@/components/Analytics";
import FooterAbout, { FooterFirstLink } from "@/components/FooterAbout";
import { HAS_ACTIVE_ADS } from "@/lib/ads";
import { SITE_NAME } from "@/lib/constants";

/* 足(フッター)。言葉は下書き(design/site-2026-12/)のとおり。2026-12-18 サイト刷新 */
export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <FooterAbout />
        <nav className="footer-links" aria-label="フッターメニュー">
          <FooterFirstLink />
          <Link href="/support">お問い合わせ</Link>
          <Link href="/terms">規約とプライバシー</Link>
        </nav>
        {/* 景表法のステマ規制対応。広告で運営していることを全ページの下部で常時開示する。
            導入前に「運営しています」と書くと先行記載になるので、lib/ads.ts の
            フラグで実態に合わせる(/terms 第3条・/about と同じ切り替え)。 */}
        <p className="footer-bottom">
          © 2026 {SITE_NAME}　{HAS_ACTIVE_ADS ? "当サイトは広告収入で運営しています。" : "当サイトは広告収入での運営を予定しています。"}
          広告・PRであるものにはその旨を表示します。
        </p>
        <Analytics />
      </div>
    </footer>
  );
}
