"use client";

/* /check の「質問票の信頼性」へ飛んできたとき、折りたたみを開いて見せる(2026-12-27)。
   #trust-utsu など → その1つ。#trust → 4つとも。
   折りたたみは <details> なので、JavaScript が動かなくても、押せば開く。ここは、飛んできたときに開くだけ。
   - ほかのページから: 出たときに、住所の # を見る
   - ページの中の札(CheckBadges)から: 押したときに開く。Next のリンクは hashchange を出さないので、クリックを見る */
import { useLayoutEffect } from "react";

const TARGET = /^#trust(-[a-z]+)?$/;

function openFor(hash: string): Element | null {
  if (!TARGET.test(hash)) return null;
  const target = document.getElementById(hash.slice(1));
  if (!target) return null;
  const own = target.closest("details");
  for (const fold of own ? [own] : target.querySelectorAll("details")) fold.open = true;
  return target;
}

export default function TrustOpen() {
  useLayoutEffect(() => {
    const land = () => openFor(window.location.hash)?.scrollIntoView();
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href]") : null;
      if (link && link.pathname === window.location.pathname) openFor(link.hash);
    };
    land();
    window.addEventListener("hashchange", land);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("hashchange", land);
      document.removeEventListener("click", onClick, true);
    };
  }, []);
  return null;
}
