/* 質問票の、信頼の札(緑の小さな札。盾の印つき)。2026-12-23。
   見た目は、アプリのホーム(kokoro-care の design/1.0.4/Home.html)の札と同じ: 地 #EAF4F1、字 #0F5F5B、11px の太字。
   押すと、/check の「質問票の信頼性」の、その質問票の所(#trust-<kind>)へ飛ぶ。文は data/check/texts.ts の BADGES。 */
import Link from "next/link";
import { BADGES } from "@/data/check/texts";
import type { CheckKind } from "@/lib/check";

export default function CheckBadges({ kind }: { kind: CheckKind }) {
  return (
    <span className="ck-badges">
      {BADGES[kind].map((text) => (
        <Link key={text} href={`/check#trust-${kind}`} className="ck-badge">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6z" />
            <path d="M9 12l2.2 2.2L15 10.5" />
          </svg>
          {text}
        </Link>
      ))}
    </span>
  );
}
