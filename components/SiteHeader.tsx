"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NENKIN_PATH, NENKIN_TOOLS_HREF, TSUIN_NAME } from "@/lib/entrance";

/* サイトの頭は2種類(2026-12-18 サイト刷新。design/site-2026-12/ の下書きと Flow.html)。
   - 「こころチェック」の頭: トップ、/check とその下、相談・受診(/soudan)、通院ガイド(/tsuin とその下、/dougu/shoubyou)、/kizuki、運営者情報・お問い合わせ・規約など
   - 「障害年金申請サポート」の頭: 障害年金のページ全部(コラム・ツール・病気別など)と /app
   どちらにも「SOS、辛くて今すぐ相談する」を置き、連絡先の一覧(/soudan#sos)へつなぐ。
   スマホの幅では、どのページも2段(1段目: サイト名と SOS、2段目: メニュー)。ハンバーガーメニューにはしない。
   広い画面では、スマホを先に作った1列のページ(下の NARROW_PATHS)は2段のまま、ほかのページは1段。 */

export type HeaderKind = "kokoro" | "nenkin";

/* こころチェックの頭を出すページ。ここに無いページは、すべて障害年金の頭 */
/* 通院ガイドの傷病手当金ツール(/dougu/shoubyou)は、/dougu の下だが通院ガイドの1枚なので、こころチェックの頭 */
const KOKORO_PATHS = ["/check", "/soudan", "/tsuin", "/dougu/shoubyou", "/kizuki", "/about", "/support", "/privacy", "/terms", "/tokushoho", "/ads", "/quality"];

/* 中身が1列・最大幅 720 のページ。広い画面でも、頭は2段・最大幅 720 のまま */
const NARROW_PATHS = ["/", "/soudan", "/check", "/check/stress", "/check/utsu", "/check/fuan", "/about", "/kizuki", NENKIN_PATH];
/* 記事のページ(コラム・病気別などのハブ・よくある誤解・森田療法)も同じ。components/article/ArticleParts.tsx の型 */
const ARTICLE_PATH = /^\/(?:(?:columns|byoki|nayami|joukyou|okane|erabu|jukyuugo|gokai)\/[^/]+|morita(?:\/.*)?)$/;
/* 通院ガイドの11枚と傷病手当金ツールも、1列・最大幅 720 */
const TSUIN_PAGE = /^\/(?:tsuin(?:\/[^/]+)?|dougu\/shoubyou)$/;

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
      { href: "/tsuin", label: TSUIN_NAME, match: ["/tsuin", "/dougu/shoubyou"] },
      { href: "/kizuki", label: "アプリ", match: ["/kizuki"] },
    ],
  },
  nenkin: {
    name: "障害年金申請サポート",
    /* 障害年金の頭のサイト名は、障害年金の入口へつなぐ(トップへはつながない) */
    home: NENKIN_PATH,
    items: [
      { href: "/shinsei", label: "申請の流れ", match: ["/shinsei"] },
      { href: NENKIN_TOOLS_HREF, label: "無料のツール", match: ["/dougu"] },
      { href: "/columns", label: "コラム", match: ["/columns"] },
      { href: "/app", label: "アプリ", match: ["/app"] },
    ],
  },
} as const;

export default function SiteHeader() {
  const pathname = usePathname() ?? "/";
  const kind = headerKind(pathname);
  const header = HEADERS[kind];
  const narrow = NARROW_PATHS.includes(pathname) || ARTICLE_PATH.test(pathname) || TSUIN_PAGE.test(pathname);
  /* せまい幅では「SOS、辛くて」と「今すぐ相談する」の間で折り返す */
  const sos = (
    <Link className="site-sos" href={SOS_HREF}>
      <span>
        <span className="site-sos-part"><b>SOS</b>、辛くて</span>
        <span className="site-sos-part">今すぐ相談する</span>
      </span>
    </Link>
  );
  return (
    <header className={`site-header site-header-${kind}${narrow ? " is-narrow" : ""}`}>
      <div className="site-header-inner">
        <Link href={header.home} className="site-title">
          {header.name}
        </Link>
        {/* 見える順とキーボードで進む順をそろえる: 2段の頭では SOS が先、1段の頭では SOS がいちばん右 */}
        {narrow ? sos : null}
        <nav className="site-nav" aria-label="サイト内メニュー">
          {header.items.map((item) => {
            const current = item.match.some((p) => pathname === p || pathname.startsWith(`${p}/`));
            return (
              <Link key={item.href} href={item.href} aria-current={current ? "page" : undefined}>
                {item.label}
              </Link>
            );
          })}
        </nav>
        {narrow ? null : sos}
      </div>
    </header>
  );
}
