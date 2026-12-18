"use client";

/* 下のほうの枠・カード・見出し(.kz-rise)を、画面に入ったときに1回だけ動かす。
   動きそのものは CSS(components/kz/kz.css の kz-up)。ここは、入ったことをブラウザの標準の機能
   (IntersectionObserver)で知って、印(.is-in)を付けるだけ。ライブラリは使わない。
   - 開いたときにもう見えている部品は、動かさない(見えているものを一度消さない)。
   - 「視差効果を減らす」のとき、JavaScript が動かないときは、何もしない(はじめから全部見えている)。 */
import { useEffect } from "react";

export default function Motion() {
  useEffect(() => {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let first = true;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (!first) entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      }
      first = false;
    });
    for (const el of document.querySelectorAll(".kz-rise:not(.kz-now):not(.is-in)")) observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return null;
}
