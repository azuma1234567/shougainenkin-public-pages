"use client";
/* 申立書の道具の、小さな部品(題・カード・入力欄・答えのボタン)。MoushitateshoTool.tsx から分けた(2026-12-28)。形は前のまま */
import { useEffect, useId, useState, type ReactNode } from "react";
import { rise } from "@/components/kz/Parts";

export function Title({ children }: { children: ReactNode }) {
  return <h2 className={`mt-title ${rise(0, true).className}`}>{children}</h2>;
}

export function Card({ children, i, className = "", lp }: { children: ReactNode; i: number; className?: string; lp?: string }) {
  const motion = rise(i, true);
  return <div className={`mt-card ${className} ${motion.className}`} style={motion.style} data-lp={lp}>{children}</div>;
}

export function Field({ label, note, children, lp }: { label: string; note?: string; children: ReactNode; lp?: string }) {
  return <label className="mt-field" data-lp={lp}><span className="mt-label">{label}{note && <small>{note}</small>}</span>{children}</label>;
}

export function Check({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return <label className="mt-check"><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} /><span>{children}</span></label>;
}

/* 答えのボタン(高さ56・選ぶと緑)。one は1列 */
export function Choices({ options, small, selected, choose, one = false, name, lp }: { options: readonly string[]; small?: readonly string[]; selected: number; choose: (i: number) => void; one?: boolean; name?: string; lp?: string }) {
  const auto = useId();
  return (
    <div className={one ? "mt-choices is-one" : "mt-choices"} data-lp={lp}>
      {options.map((x, i) => (
        <label key={x} className={selected === i ? "is-on" : undefined}>
          <input type="radio" name={name ?? auto} checked={selected === i} onChange={() => choose(i)} />
          <span className="mt-choice">{x}{small && <small>{small[i]}</small>}</span>
        </label>
      ))}
    </div>
  );
}

export function Question({ title, note, choices, small, selected, choose, i, one, name, lp, children }: { title: string; note?: string; choices: readonly string[]; small?: readonly string[]; selected: number; choose: (i: number) => void; i: number; one?: boolean; name?: string; lp?: string; children?: ReactNode }) {
  const motion = rise(i, true);
  return (
    <fieldset className={`mt-card mt-q ${motion.className}`} style={motion.style}>
      <legend>{title}{note && <small>{note}</small>}</legend>
      <Choices options={choices} small={small} selected={selected} choose={choose} one={one} name={name} lp={lp} />
      {children}
    </fieldset>
  );
}

/* 押してすぐに見える分を先に描き、下に続く分は、画面が出てから足す(2026-12-28。遅いスマホで、押したあとの待ちを短くするため)。
   足すのは下だけなので、見えている所は動かない。false のあいだは、まだ足していない */
export function useAtokara() {
  const [all, setAll] = useState(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const frame = requestAnimationFrame(() => { timer = setTimeout(() => setAll(true), 0); });
    /* 裏のタブでは requestAnimationFrame が動かない。そのときも、必ず足す */
    const spare = setTimeout(() => setAll(true), 300);
    return () => { cancelAnimationFrame(frame); clearTimeout(timer); clearTimeout(spare); };
  }, []);
  return all;
}
