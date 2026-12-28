"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { headerKind } from "@/components/SiteHeader";

/* 足の説明とリンク。頭と同じ分け方で2種類ある。文は運営者が決めたもの。
   - こころチェックの足: 見出しと運営者の紹介、運営者情報(/about)へのリンク(2026-12-19)
   - 障害年金の足: 見出しと説明は出さない。リンクだけ。1つ目は広告掲載について(/ads)(2026-12-28)
   森田療法(/morita)も障害年金の足。
   どちらの足かは、リンクのまとまりの data-footer(kokoro / nenkin)で見分ける。画面の文字では見分けない。
   リンクのまとまりには、読み上げのための名前(aria-label)を付ける。画面には出ない。 */
const FOOTERS = {
  kokoro: {
    about: { title: "当サイトについて", text: "あずまたいすけが運営しています。医療機関や社労士事務所ではありません。" },
    first: { href: "/about", label: "運営者情報" },
  },
  nenkin: {
    about: null,
    first: { href: "/ads", label: "広告掲載について" },
  },
} as const;

export default function FooterAbout() {
  const kind = headerKind(usePathname() ?? "/");
  const { about, first } = FOOTERS[kind];
  return (
    <>
      {about ? (
        <div className="footer-about">
          <p className="footer-about-title">{about.title}</p>
          <p className="footer-about-text">{about.text}</p>
        </div>
      ) : null}
      <nav className="footer-links" aria-label="フッターメニュー" data-footer={kind}>
        <Link href={first.href}>{first.label}</Link>
        <Link href="/support">お問い合わせ</Link>
        <Link href="/terms">規約とプライバシー</Link>
      </nav>
    </>
  );
}
