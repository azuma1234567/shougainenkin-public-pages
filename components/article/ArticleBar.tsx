"use client";

/* 記事の下に貼りつく帯「目次／上へ戻る」(design/site-2026-12/ArticleFull.html)。
   目次: 折りたたんだ目次を開いて、そこへ動く。上へ戻る: いちばん上へ動く。
   履歴は増やさない。素の <a href="#…"> のまま動かすと、「戻る」で画面が前の記事のまま残るため(components/ArticleToc.tsx の説明)。
   JavaScript が動かないときは、ふつうのページ内リンクとして動く(目次は閉じたまま)。 */
import type { MouseEvent } from "react";

const go = (id: "toc" | "top") => (event: MouseEvent) => {
  event.preventDefault();
  if (id === "top") {
    window.scrollTo({ top: 0, behavior: "instant" });
    return;
  }
  const toc = document.getElementById("toc") as HTMLDetailsElement | null;
  if (!toc) return;
  toc.open = true;
  toc.scrollIntoView({ block: "start", behavior: "instant" });
  toc.querySelector("summary")?.focus({ preventScroll: true });
};

export default function ArticleBar() {
  return (
    <nav className="ar-bar" aria-label="この記事の中を動く" data-yougo-skip="">
      <div>
        <a className="ar-bar-link" href="#toc" onClick={go("toc")}>目次</a>
        <a className="ar-bar-link" href="#top" onClick={go("top")}>上へ戻る</a>
      </div>
    </nav>
  );
}
