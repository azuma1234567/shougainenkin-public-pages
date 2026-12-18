"use client";

/* 枠・カード・見出し(.kz-rise)を、画面に入ったときに1回だけ動かす。
   動きそのものは CSS(components/kz/kz.css の kz-up)。ここは、入ったことをブラウザの標準の機能
   (IntersectionObserver)で知って、印(.is-in)を付けるだけ。ライブラリは使わない。
   - 開いたときにもう見えている部品には、印を付けない(見えているものを一度消さない)。いちばん上の部品は、
     はじめから .kz-now が付いていて、CSS だけで動く。
   - .kz-now でも、開いたときに画面の外にあったものは、印を付けなおして、画面に入ったときに動かす。
   - 「視差効果を減らす」のとき、JavaScript が動かないときは、何もしない(はじめから全部見えている)。
   within: あとから出てくる所(チェックの質問・結果)だけを見るときの、その所の名前(CSS のセレクタ) */
import { useEffect } from "react";

export default function Motion({ within = "" }: { within?: string }) {
  useEffect(() => {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let first = true;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) {
          if (first) entry.target.classList.remove("kz-now");
          continue;
        }
        if (!first) entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      }
      first = false;
    });
    for (const el of document.querySelectorAll(`${within} .kz-rise:not(.is-in)`)) observer.observe(el);
    return () => observer.disconnect();
  }, [within]);
  return null;
}
