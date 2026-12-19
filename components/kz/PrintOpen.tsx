"use client";

/* 印刷のときは、折りたたみ(details)を全部開く。印刷が終わったら、開く前の形にもどす。
   折りたたみの中の文は、はじめから HTML に入っている。JavaScript が動かないときは、CSS(kz.css の @media print)が開く。 */
import { useEffect } from "react";

export default function PrintOpen() {
  useEffect(() => {
    let opened: HTMLDetailsElement[] = [];
    const open = () => {
      opened = [...document.querySelectorAll<HTMLDetailsElement>(".kz details:not([open])")];
      for (const el of opened) el.open = true;
    };
    const close = () => {
      for (const el of opened) el.open = false;
      opened = [];
    };
    window.addEventListener("beforeprint", open);
    window.addEventListener("afterprint", close);
    return () => {
      window.removeEventListener("beforeprint", open);
      window.removeEventListener("afterprint", close);
    };
  }, []);
  return null;
}
