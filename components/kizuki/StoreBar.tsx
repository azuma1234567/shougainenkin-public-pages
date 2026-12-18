"use client";

/* スマホの幅で、画面の下に貼りつく細い帯(アプリの名前と「App Storeで入手」)。design/site-2026-12/App.html
   いちばん上のボタンが画面の上へ消えたら出し、いちばん下のボタンが見えたら(そこから先も)消す。
   JavaScript が動かないときは出ない。広い画面では CSS で出さない(app/kizuki/kizuki.css)。
   ボタンの計測は、ほかの App Store のリンクと同じ(components/Analytics.tsx が、リンク先の ID で見分ける)。 */
import { useEffect, useState } from "react";

const FAR = "100000px";

export default function StoreBar({ topId, bottomId, href, lead, appName }: { topId: string; bottomId: string; href: string; lead: string; appName: string }) {
  const [topAhead, setTopAhead] = useState(true);
  const [bottomReached, setBottomReached] = useState(false);

  useEffect(() => {
    const top = document.getElementById(topId);
    const bottom = document.getElementById(bottomId);
    if (!top || !bottom || !("IntersectionObserver" in window)) return;
    /* 見る範囲を、下のボタンは上へ、上のボタンは下へ、うんと広げておく。一気に飛んだときも、どちら側にあるかが分かる */
    const watchTop = new IntersectionObserver(([entry]) => setTopAhead(entry.isIntersecting), { rootMargin: `0px 0px ${FAR} 0px` });
    const watchBottom = new IntersectionObserver(([entry]) => setBottomReached(entry.isIntersecting), { rootMargin: `${FAR} 0px 0px 0px` });
    watchTop.observe(top);
    watchBottom.observe(bottom);
    return () => { watchTop.disconnect(); watchBottom.disconnect(); };
  }, [topId, bottomId]);

  return (
    <div className="kp-bar" data-shown={!topAhead && !bottomReached ? "" : undefined}>
      <div className="kp-bar-inner">
        <p><b>{lead}</b>{appName}</p>
        <a href={href} target="_blank" rel="noopener noreferrer external" aria-label={`App Storeで「${appName}」を入手（新しいタブで開きます）`}>App Storeで入手</a>
      </div>
    </div>
  );
}
