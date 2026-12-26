"use client";
import { useLayoutEffect, useRef } from "react";

/* 書いた分だけ縦にのびる欄。長い文の下書きも、はじめから全部見える */
export default function AutoText({ value, onChange, className = "", placeholder, rows = 1, id, label }: { value: string; onChange: (v: string) => void; className?: string; placeholder?: string; rows?: number; id?: string; label?: string }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || CSS.supports("field-sizing", "content")) return;   // できるブラウザでは CSS だけで伸びる
    el.style.height = "auto";
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [value]);
  return <textarea ref={ref} id={id} aria-label={label} className={className} rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />;
}
