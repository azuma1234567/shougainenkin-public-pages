"use client";

/* 折りたたみ(details)そのものや、その中へのリンク(#…)で来たときに、そこを開いてから、その場所へ送る。
   リンクを押したとき・住所に # が付いて開いたとき・前のページへもどったときの、どれでも動く。 */
import { useLayoutEffect } from "react";

export function reveal(hash: string): { target: HTMLElement | null; opened: boolean } {
  const target = hash.length > 1 ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
  let opened = false;
  for (let el = target?.closest("details") ?? null; el; el = el.parentElement?.closest("details") ?? null) {
    if (!el.open) { el.open = true; opened = true; }
  }
  return { target, opened };
}

/* 押したのが、このページの中の # へのリンクなら、その # を返す。新しいタブで開くときは返さない */
export function samePageHash(event: MouseEvent): string | null {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return null;
  const link = (event.target as Element | null)?.closest?.("a[href*='#']") as HTMLAnchorElement | null;
  return link && link.pathname === location.pathname ? link.hash : null;
}

export default function HashOpen() {
  useLayoutEffect(() => {
    const sync = () => {
      const { target, opened } = reveal(location.hash);
      if (opened) target?.scrollIntoView();
    };
    const click = (event: MouseEvent) => { const hash = samePageHash(event); if (hash) reveal(hash); };
    sync();
    document.addEventListener("click", click, true);
    window.addEventListener("hashchange", sync);
    return () => {
      document.removeEventListener("click", click, true);
      window.removeEventListener("hashchange", sync);
    };
  }, []);
  return null;
}
