"use client";

import { useEffect, useRef, useState } from "react";

/* 3列以上の表の上に出す「続きがある」の案内。表がはみ出しているときだけ見せる。
   サーバーで出した HTML ではスマホ幅なら出しておき(app/globals.css の .article-table-hint)、
   表が収まっていると分かったら data-fits を付けて隠す。スマホでは必ずはみ出すので、読み込み後に行がずれない。 */
export default function TableScrollHint() {
  const ref = useRef<HTMLParagraphElement>(null);
  const [fits, setFits] = useState(false);

  useEffect(() => {
    const wrap = ref.current?.nextElementSibling;
    const table = wrap?.querySelector("table");
    if (!wrap || !table) return;
    const observer = new ResizeObserver(() => setFits(wrap.scrollWidth <= wrap.clientWidth));
    observer.observe(wrap);
    observer.observe(table);
    return () => observer.disconnect();
  }, []);

  return (
    <p ref={ref} className="article-table-hint" data-fits={fits || undefined}>
      → 横にずらすと続きが見えます
    </p>
  );
}
