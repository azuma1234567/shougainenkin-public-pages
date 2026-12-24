"use client";

import { useState, type ReactNode } from "react";

/* 状況を選ぶボタンと、その中身(休職・診断書・病院が合わないとき)。
   選んでいない中身も HTML に入れておき、hidden で隠す。はじめは1つ目を開く(設計のとおり)。
   - after  : 中身を、ボタンの節の次に並べる
   - titled : 中身を、見出しつきの節に入れる
   - inside : 中身を、ボタンと同じ節に入れる */
export default function Choice({ id, heading, options, mode, panelsTitle }: {
  id: string;
  heading: string;
  options: { label: string; panel: ReactNode }[];
  mode: "after" | "titled" | "inside";
  panelsTitle?: string;
}) {
  const [picked, setPicked] = useState(0);
  const panels = options.map((option, i) => (
    <div key={option.label} className={`ts-panel ts-open${mode === "inside" ? " is-in" : ""}`} hidden={picked !== i}>{option.panel}</div>
  ));
  return (
    <>
      <section className="ts-sec" aria-labelledby={id}>
        <h2 id={id} className="ts-h2-plain">{heading}</h2>
        <div className="ts-choices">
          {options.map((option, i) => (
            <button key={option.label} type="button" className="ts-choice" aria-pressed={picked === i} onClick={() => setPicked(i)}>{option.label}</button>
          ))}
        </div>
        {mode === "inside" ? panels : null}
      </section>
      {mode === "after" ? panels : null}
      {mode === "titled" ? <section className="ts-sec" aria-labelledby={`${id}-out`}><h2 id={`${id}-out`}>{panelsTitle}</h2>{panels}</section> : null}
    </>
  );
}
