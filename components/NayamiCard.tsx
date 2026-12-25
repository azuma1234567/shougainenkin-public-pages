"use client";

import Link from "next/link";
import { useRef } from "react";
import { withFrom } from "@/lib/nayami-from";
import { nayamiTrack } from "@/lib/nayami-track";
import type { NayamiCardData } from "@/lib/nayami-iriguchi";
import { useShitaCard } from "@/components/useShitaCard";
import "./nayami-iriguchi.css";

/* 「悩みの入口」のカード。出す時期・×・余白などの土台は components/useShitaCard.ts(社労士に頼むカードと同じ)。
   悩みを押すと消えて、別のページへ移る。 */
export default function NayamiCard({ slug, chiten, kobetsu, items, hoka }: NayamiCardData & { slug: string }) {
  const track = nayamiTrack(slug, chiten, kobetsu);
  const card = useRef<HTMLElement>(null);
  const { shown, hide, dismiss: close } = useShitaCard(card, { dismissKey: "nayami-card-dismissed", onShow: track.show });
  const dismiss = () => { track.dismiss(); close(); };

  /* 悩み・「どれでもない方」を押したとき。数えて、カードを消す。行き先は別のページ(dest は、目印を付ける前の住所) */
  const go = (dest: string, nayamiId?: string) => () => {
    if (nayamiId) track.click(nayamiId, dest); else track.hoka(dest);
    hide();
  };

  return (
    <aside ref={card} className="nayami-card" aria-labelledby="nayami-title" hidden={!shown} data-yougo-skip=""
      /* Esc で閉じるのは、キーボードの位置がカードの中にあるときだけ(ページのほかの場所の Esc では、何も起きない) */
      onKeyDown={(event) => { if (event.key === "Escape") dismiss(); }}>
      <div className="nayami-head">
        <p className="ts-sf nayami-title" id="nayami-title" role="heading" aria-level={2}>いま、こんなことで悩んでいませんか？</p>
        <button type="button" className="nayami-close" aria-label="とじる" onClick={dismiss}>
          {/* 印は、スマホは線、パソコンは文字(components/nayami-iriguchi.css) */}
          <span className="nayami-x-pc" aria-hidden="true">×</span>
          <svg className="nayami-x-sp" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14" /></svg>
        </button>
      </div>
      <ul className="nayami-list">
        {items.map((item) => (
          <li key={item.id}>
            <Link className="nayami-row" href={withFrom(item.href)} onClick={go(item.href, item.id)}>
              <span>{item.text}</span>
              <span aria-hidden="true">›</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="nayami-hoka"><Link href={withFrom(hoka.href)} onClick={go(hoka.href)}>どれでもない方は、{hoka.short}へ</Link></p>
    </aside>
  );
}
