"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { trackNayamiClick, trackNayamiHokaClick } from "@/lib/nayami-track";

/* 「悩みの入口」のリンク1つ。押したことを数え、同じページの節へ行くときは、行き先にキーボードの位置も移す。
   なめらかに動くかどうかは app/globals.css の scroll-behavior が決める(動きを減らす設定の人には、すぐ移る)。
   素の <a href="#…"> ではなく next/link を使う(理由は components/ArticleToc.tsx)。 */
export default function NayamiLink({ slug, nayamiId, href, className, children }: {
  slug: string; nayamiId?: string; href: string; className: string; children: ReactNode;
}) {
  const onClick = () => {
    if (nayamiId) trackNayamiClick(slug, nayamiId, href); else trackNayamiHokaClick(slug, href);
    if (!href.startsWith("#")) return;
    const target = document.getElementById(href.slice(1));
    if (!target) return;
    /* 行き先が折りたたみの中なら、先に開く(閉じたままだと、そこまで動けない) */
    for (let el: HTMLElement | null = target; el; el = el.parentElement) if (el instanceof HTMLDetailsElement) el.open = true;
    const focusOn = target instanceof HTMLDetailsElement ? target.querySelector<HTMLElement>("summary") ?? target : target;
    if (focusOn.tabIndex < 0 && !focusOn.hasAttribute("tabindex")) focusOn.setAttribute("tabindex", "-1");
    /* 画面の移動は next/link に任せ、そのあとでキーボードの位置だけ移す(preventScroll で、動きを止めない) */
    window.setTimeout(() => focusOn.focus({ preventScroll: true }), 0);
  };
  return <Link className={className} href={href} onClick={onClick}>{children}</Link>;
}
