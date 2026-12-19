"use client";

import { useEffect } from "react";
import { samePageHash } from "@/components/kz/HashOpen";

// /yougo#<slug> で着地したとき、該当の語を確実に画面上部へ持ってくる。
// 用語は押すと開く行なので、着地した語は開いてから送る(2026-12-19)。
// ハイライト自体は CSS の :target(platform.css の yougo-flash)が担う。
// 通常はブラウザが自動でスクロールするが、ハイドレーション後に位置が
// ずれることがあるため、念のため読み込み時とハッシュ変更時にそろえる。
export default function YougoAnchorLanding() {
  useEffect(() => {
    const find = (hash: string) => document.getElementById(decodeURIComponent(hash.slice(1)));
    const open = (hash: string) => {
      const row = hash.length > 1 ? find(hash)?.querySelector<HTMLDetailsElement>(":scope > details") : null;
      if (row) row.open = true;
    };
    const land = () => {
      if (window.location.hash.length < 2) return;
      const target = find(window.location.hash);
      open(window.location.hash);
      if (target?.classList.contains("yougo-term") || target?.classList.contains("yougo-group")) {
        target.scrollIntoView({ block: "start" });
      }
    };
    // 同じ # へのリンクをもう一度押したときは hashchange が起きないので、押したときにも開く
    const click = (event: MouseEvent) => { const hash = samePageHash(event); if (hash) open(hash); };
    const timer = window.setTimeout(land, 50);
    window.addEventListener("hashchange", land);
    document.addEventListener("click", click, true);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("hashchange", land);
      document.removeEventListener("click", click, true);
    };
  }, []);
  return null;
}
