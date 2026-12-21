import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./platform.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import YougoAutoLinker from "@/components/YougoAutoLinker";
import {
  SITE_NAME,
  SITE_URL,
} from "@/lib/constants";
import { OG_IMAGE } from "@/lib/seo";
import { ADSENSE_CLIENT, ADSENSE_ENABLED } from "@/lib/ads";

/* 読みこむ書体は、見出しの Noto Serif JP だけ。サイトに出る文字だけの自前サブセット(public/fonts/。scripts/build-font-subset.mjs で生成。npm run build:fonts)。
   next/font/google は日本語の unicode-range 分割を 100 本以上読みに行き、LCP を数十秒にしていた(docs/perf-fonts-2026-09-15-instructions.md)。
   2026-12-18 サイト刷新(design/site-2026-12/README.md): 見出し(h1〜h3・頭のサイト名)は Noto Serif JP 700。
   本文は、重さをへらすため、端末の書体(app/design-tokens.css の --font-body)にした。
   charset に無い文字は font-family の後続(システムフォント)に落ちる。scripts/verify-fonts.mjs が見張る。 */

// 見出し用の明朝。700 だけを読み、h1 が LCP になるページが多いので preload する。
const notoSerifJP = localFont({
  src: [{ path: "../public/fonts/noto-serif-jp-700.woff2", weight: "700", style: "normal" }],
  display: "swap",
  preload: true,
  adjustFontFallback: false,
  variable: "--font-noto-serif",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "障害年金の疑問に、公的根拠と実例で答える｜障害年金申請サポート",
    template: `%s｜${SITE_NAME}`,
  },
  description:
    "障害年金がはじめての方へ。病気、申請の段階、いまの悩みから、公的資料の根拠と公開裁決例を使って自分に近い情報を探せます。",
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: "障害年金の疑問に、公的根拠と実例で答える｜障害年金申請サポート",
    description:
      "障害年金がはじめての方へ。病気、申請の段階、いまの悩みから、公的資料の根拠と公開裁決例を使って自分に近い情報を探せます。",
    url: "/",
    locale: "ja_JP",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    images: [OG_IMAGE],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={notoSerifJP.variable}>
      <body>
        {/* AdSense のサイト所有権の確認(meta)と、広告の読みこみ(script)。広告ユニットは置いていない
            (自動広告は AdSense の管理画面で入り切りする)。開示の文面は lib/ads.ts の
            ADSENSE_ENABLED と連動して /privacy 第6条・/terms・/about・
            フッターに出る。
            next/script は使わない。App Router の afterInteractive も
            beforeInteractive も、配信される HTML に script タグを出さず
            (前者は水和後に差し込み、後者は preload だけ)、審査の
            「コードが見つかりません」になる。素の <meta> と <script async> なら
            React が <head> に持ち上げ、HTML にそのまま出る。
            /kizuki/support・privacy・terms の3ページは、このわくを通さないので出ない
            (「広告を使いません」と約束しているため。lib/kizuki/page.ts)。 */}
        {ADSENSE_ENABLED && (
          <>
            <meta name="google-adsense-account" content={ADSENSE_CLIENT} />
            <script
              async
              src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
              crossOrigin="anonymous"
            />
          </>
        )}
        <SiteHeader />
        <main>{children}</main>
        <YougoAutoLinker />
        <SiteFooter />
      </body>
    </html>
  );
}
