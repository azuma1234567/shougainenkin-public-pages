"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/* サイトの頭は2種類(2026-12-18 サイト刷新。design/site-2026-12/ の下書きと Flow.html)。
   - 「こころチェック」の頭: トップ、/check とその下、相談・受診(/soudan)、/kizuki、運営者情報・お問い合わせ・規約など
   - 「障害年金申請サポート」の頭: 障害年金のページ全部(コラム・ツール・病気別など)と /app
   どちらも右はしに「SOS、辛くて今すぐ相談する」を置き、連絡先の一覧(/soudan#sos)へつなぐ。 */

export type HeaderKind = "kokoro" | "nenkin";

/* こころチェックの頭を出すページ。ここに無いページは、すべて障害年金の頭 */
const KOKORO_PATHS = ["/check", "/soudan", "/kizuki", "/about", "/support", "/privacy", "/terms", "/tokushoho", "/ads", "/quality"];

export function headerKind(pathname: string): HeaderKind {
  if (pathname === "/") return "kokoro";
  return KOKORO_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`)) ? "kokoro" : "nenkin";
}

/* 連絡先の一覧(相談・受診のページの #sos)。今すぐ話せる場所と、18歳までの方の窓口 */
export const SOS_HREF = "/soudan#sos";

const HEADERS = {
  kokoro: {
    name: "こころチェック",
    home: "/",
    items: [
      { href: "/check", label: "セルフチェック", match: ["/check"] },
      { href: "/soudan", label: "相談・受診", match: ["/soudan"] },
      { href: "/kizuki", label: "アプリ", match: ["/kizuki"] },
    ],
  },
  nenkin: {
    name: "障害年金申請サポート",
    /* 障害年金の頭のサイト名は、障害年金の入口へつなぐ(トップへはつながない) */
    home: "/",
    items: [
      { href: "/shinsei", label: "申請の流れ", match: ["/shinsei"] },
      { href: "/#tools-heading", label: "無料のツール", match: ["/dougu"] },
      { href: "/columns", label: "コラム", match: ["/columns"] },
      { href: "/app", label: "アプリ", match: ["/app"] },
    ],
  },
} as const;

export default function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const kind = headerKind(pathname);
  const header = HEADERS[kind];
  const isTop = pathname === "/";
  return (
    <header className={`site-header site-header-${kind}${isTop ? " is-top" : ""}`}>
      <div className="site-header-inner">
        <Link href={header.home} className="site-title">
          {header.name}
        </Link>
        <nav className="site-nav" aria-label="サイト内メニュー">
          {header.items.map((item) => {
            const current = item.match.some((p) => pathname === p || pathname.startsWith(`${p}/`));
            return (
              <Link key={item.href} href={item.href} aria-current={current ? "page" : undefined}>
                {item.label}
              </Link>
            );
          })}
          <Link className="site-sos" href={SOS_HREF}>
            <b>SOS</b>、辛くて今すぐ相談する
          </Link>
        </nav>
      </div>
    </header>
  );
}
