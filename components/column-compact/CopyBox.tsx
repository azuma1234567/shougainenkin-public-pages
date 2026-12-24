"use client";

import { useRef, useState, type ReactNode } from "react";

/* 見本の文の箱。copy を渡すと「文をコピー」のボタンが付き、その文だけをコピーする(渡さなければボタンは出ない)。
   コピーは端末の中だけ。どこにも送らない。中身(children)は外から渡す(送付状、電話で言う文、添え状、メモの型 などに使う) */
export default function CopyBox({ title, copy, children }: { title: string; copy?: string; children: ReactNode }) {
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onCopy = async () => {
    if (!copy) return;
    try {
      await navigator.clipboard.writeText(copy);
    } catch {
      /* 古いブラウザや、許可の無い画面のための予備 */
      const area = document.createElement("textarea");
      area.value = copy;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setDone(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setDone(false), 2000);
  };
  return (
    <div className="cc-copy">
      <div className="cc-copy-head">
        <span>{title}</span>
        {copy ? <button type="button" onClick={onCopy}><span aria-live="polite">{done ? "コピーしました" : "文をコピー"}</span></button> : null}
      </div>
      <div className="cc-copy-body">{children}</div>
    </div>
  );
}
