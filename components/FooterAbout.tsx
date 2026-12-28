"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { headerKind } from "@/components/SiteHeader";

/* 足のうち、頭と同じ分け方で2種類あるところ(説明と、1つ目のリンク)。文は運営者が決めたもの。
   - こころチェックの足: 運営者の紹介と、運営者情報(/about)へのリンク(2026-12-19)
   - 障害年金の足: 運営者の紹介は出さない。1つ目のリンクは広告掲載について(/ads)(2026-12-28)
   森田療法(/morita)も障害年金の足。 */
const FOOTERS = {
  kokoro: {
    title: "当サイトについて",
    text: "あずまたいすけが運営しています。医療機関や社労士事務所ではありません。",
    link: { href: "/about", label: "運営者情報" },
  },
  nenkin: {
    title: "このサイトについて",
    text: "公的機関・医療機関・社労士事務所ではありません。",
    link: { href: "/ads", label: "広告掲載について" },
  },
} as const;

const useFooter = () => FOOTERS[headerKind(usePathname() ?? "/")];

export default function FooterAbout() {
  const { title, text } = useFooter();
  return (
    <div className="footer-about">
      <p className="footer-about-title">{title}</p>
      <p className="footer-about-text">{text}</p>
    </div>
  );
}

/* 足のメニューの1つ目 */
export function FooterFirstLink() {
  const { link } = useFooter();
  return <Link href={link.href}>{link.label}</Link>;
}
