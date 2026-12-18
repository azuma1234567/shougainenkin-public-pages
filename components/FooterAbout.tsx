"use client";

import { usePathname } from "next/navigation";
import { headerKind } from "@/components/SiteHeader";

/* 足の「当サイトについて」。頭と同じ分け方で2種類(言葉は design/site-2026-12/ の下書きのまま)。
   - こころチェックのページ: Top・Check・Soudan・Result の下書き
   - 障害年金のページ: Nenkin の下書き */
const ABOUT = {
  kokoro: { title: "当サイトについて", text: "あずまたいすけがサイトを運営してます。医療機関や社労士事務所ではありません。" },
  nenkin: { title: "このサイトについて", text: "当事者のあずまたいすけが、ひとりで運営しています。医療機関や社労士事務所ではありません。" },
} as const;

export default function FooterAbout() {
  const about = ABOUT[headerKind(usePathname() ?? "/")];
  return (
    <div className="footer-about">
      <p className="footer-about-title">{about.title}</p>
      <p className="footer-about-text">{about.text}</p>
    </div>
  );
}
