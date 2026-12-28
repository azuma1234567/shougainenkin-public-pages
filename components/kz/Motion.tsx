"use client";

/* 枠・カード・見出し(.kz-rise)を、画面に入ったときに1回だけ動かす。
   動きそのものは CSS(components/kz/kz.css の kz-up)。ここは、入ったことをブラウザの標準の機能
   (IntersectionObserver)で知って、印(.is-in)を付けるだけ。ライブラリは使わない。
   - 開いたときにもう見えている部品には、印を付けない(見えているものを一度消さない)。いちばん上の部品は、
     はじめから .kz-now が付いていて、CSS だけで動く。
   - .kz-now でも、開いたときに画面の外にあったものは、印を付けなおして、画面に入ったときに動かす。
   - 「視差効果を減らす」のとき、JavaScript が動かないときは、何もしない(はじめから全部見えている)。
   within: あとから出てくる所(チェックの質問・結果)だけを見るときの、その所の名前(CSS のセレクタ)
   atokara: 画面が出たあとに足される部品(申立書の道具の、下に続く問い)も見る。はじめからあった部品と、同じ動きになる
   also: 原稿から作られる部品(記事の本文の見出し・枠・表)のように、.kz-rise を書いておけない所の名前。入ったときに付ける */
import { useEffect } from "react";

export default function Motion({ within = "", also = "", atokara = false }: { within?: string; also?: string; atokara?: boolean }) {
  useEffect(() => {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const met = new WeakSet<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        const first = !met.has(entry.target);
        met.add(entry.target);
        if (!entry.isIntersecting) {
          if (first) entry.target.classList.remove("kz-now");
          continue;
        }
        if (!first) entry.target.classList.add("kz-rise", "is-in");
        observer.unobserve(entry.target);
      }
    });
    for (const el of document.querySelectorAll(`${within} .kz-rise:not(.is-in)${also ? `, ${also}` : ""}`)) observer.observe(el);
    const root = atokara && within ? document.querySelector(within) : null;
    const added = root && new MutationObserver((list) => {
      for (const { addedNodes } of list) for (const node of addedNodes) {
        if (!(node instanceof Element)) continue;
        for (const el of [node, ...node.querySelectorAll(".kz-rise")]) if (el.matches(".kz-rise:not(.is-in)")) observer.observe(el);
      }
    });
    if (root) added?.observe(root, { childList: true, subtree: true });
    return () => { observer.disconnect(); added?.disconnect(); };
  }, [within, also, atokara]);
  return null;
}
