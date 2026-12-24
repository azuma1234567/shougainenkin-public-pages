"use client";

import { useState, type ReactNode } from "react";

/* 選ぶと、その中身が出る部品。選んでいない中身も HTML に入れておき、hidden で隠す。はじめは1つ目を開く。
   ボタンの文と中身は、外から渡す(出す先、刷り方、7項目 などに使う)。cols はスマホの幅での列の数 */
export default function Pick({ label, options, cols = 2 }: {
  label?: string;
  options: { label: string; panel: ReactNode }[];
  cols?: 1 | 2 | 3;
}) {
  const [picked, setPicked] = useState(0);
  return (
    <>
      {label ? <p className="cc-pick-label">{label}</p> : null}
      <div className={`cc-picks is-${cols}`}>
        {options.map((option, i) => (
          <button key={option.label} type="button" className="ts-choice cc-pick" aria-pressed={picked === i} onClick={() => setPicked(i)}>{option.label}</button>
        ))}
      </div>
      {options.map((option, i) => <div key={option.label} className="ts-open cc-panel" hidden={picked !== i}>{option.panel}</div>)}
    </>
  );
}
