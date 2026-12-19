"use client";

/* 申請の流れの、8つの段階の行。押した段階だけを、下に開く(はじめは1)。
   段階の中身は、全部はじめから HTML に入っている <details id="step-1"> 〜 <details id="step-8">(components/platform/ShinseiRestyled.tsx)。
   ここは、どれを開くかだけを決める。住所の #step-5 でも、「次へ」のボタンでも、つまずきの枠からでも、同じように開く。 */
import { useLayoutEffect, useState } from "react";
import { samePageHash } from "@/components/kz/HashOpen";
import { Chevron } from "@/components/kz/Parts";

const indexOf = (hash: string) => { const n = /^#step-([1-8])$/.exec(hash); return n ? Number(n[1]) - 1 : -1; };
const panel = (index: number) => document.getElementById(`step-${index + 1}`) as HTMLDetailsElement | null;

export default function StepPicker({ titles }: { titles: string[] }) {
  const [current, setCurrent] = useState(0);

  useLayoutEffect(() => {
    const show = (index: number) => {
      const changed = !panel(index)?.open;
      titles.forEach((_, i) => { const el = panel(i); if (el && el.open !== (i === index)) el.open = i === index; });
      setCurrent(index);
      return changed;
    };
    /* 住所に合わせる。# が無い所へもどったときは、1 を開く */
    const sync = () => {
      const index = indexOf(location.hash);
      if (index >= 0) { if (show(index)) panel(index)?.scrollIntoView(); }
      else if (!location.hash) show(0);
    };
    /* 行き先を先に開いておくと、ブラウザがそのままその場所へ送る */
    const click = (event: MouseEvent) => { const index = indexOf(samePageHash(event) ?? ""); if (index >= 0) show(index); };
    sync();
    document.addEventListener("click", click, true);
    window.addEventListener("hashchange", sync);
    return () => {
      document.removeEventListener("click", click, true);
      window.removeEventListener("hashchange", sync);
    };
  }, [titles]);

  return (
    <ol className="kz-stages ss-list" aria-label="申請の流れ 8つのステップ">
      {titles.map((title, i) => (
        <li key={title}>
          <a className="kz-stage" href={`#step-${i + 1}`} aria-current={i === current ? "step" : undefined}>
            <span className="kz-stage-n">{i + 1}</span>
            <span className="kz-stage-text">{title}</span>
            {i === current ? <span className="ss-open">ひらいています</span> : <Chevron />}
          </a>
        </li>
      ))}
    </ol>
  );
}
