"use client";

import { usePathname } from "next/navigation";
import { headerKind } from "@/components/SiteHeader";

/* 足の説明。文はサイトの全ページで同じ1つ(2026-12-19 に運営者が決めた文。「でありません」もこのまま)。
   見出しだけ、頭と同じ分け方で2種類。 */
const TEXT = "あずまたいすけが運営しています。医療機関や社労士事務所ではありません。";
const TITLES = { kokoro: "当サイトについて", nenkin: "このサイトについて" } as const;

export default function FooterAbout() {
  const title = TITLES[headerKind(usePathname() ?? "/")];
  return (
    <div className="footer-about">
      <p className="footer-about-title">{title}</p>
      <p className="footer-about-text">{TEXT}</p>
    </div>
  );
}
