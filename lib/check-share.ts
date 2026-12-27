/* 結果の下の「シェアする」で渡す、文とリンク(部品は components/tools/CheckShare.tsx、文は data/check/texts.ts の SHARE)。
   画面の「シェアされる文」も、端末のシェア・X・LINE に渡す文も、ここの shareText の1つだけを使う。 */
import { PAGES, SHARE } from "@/data/check/texts";
import type { CheckKind } from "@/lib/check";
import { SITE_URL } from "@/lib/constants";

export function shareUrl(kind: CheckKind): string {
  return `${SITE_URL}${PAGES[kind].path}?utm_source=share&utm_medium=social`;
}

/** シェアする文。band(結果の区分の名前)があるときだけ、文に入れる。点数の数字は受け取らない。 */
export function shareText(kind: CheckKind, band: string | null): string {
  return band === null ? SHARE.text[kind] : SHARE.textWithResult[kind].replace("{区分}", band);
}

export function shareHref(to: "x" | "line", text: string, url: string): string {
  const t = encodeURIComponent(text), u = encodeURIComponent(url);
  return to === "x" ? `https://x.com/intent/post?text=${t}&url=${u}` : `https://social-plugins.line.me/lineit/share?url=${u}&text=${t}`;
}
