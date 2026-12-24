"use client";

import { useState } from "react";
import Link from "next/link";
import { Right } from "./Parts";

export type Stage = { feel: string; title: string; links: { href: string; title: string; note: string }[] };

/* 入口の5つの段階。押した段階のリンクだけを見せる(ほかの段階のリンクも HTML には入っている)。
   はじめは3つ目(通いはじめ)を開く(設計のとおり)。 */
export default function Stages({ stages }: { stages: Stage[] }) {
  const [picked, setPicked] = useState(2);
  return (
    <ol>
      {stages.map((stage, i) => (
        <li key={stage.title} className={`ts-stage${picked === i ? " is-on" : ""}`}>
          <div className="ts-stage-mark" aria-hidden="true">
            <span className="ts-sf ts-stage-n">{i + 1}</span>
            {i < stages.length - 1 ? <span className="ts-stage-line" /> : null}
          </div>
          <div className="ts-stage-body">
            <button type="button" className="ts-stage-button" aria-expanded={picked === i} onClick={() => setPicked(i)}>
              <span className="ts-stage-feel">{stage.feel}</span>
              <span className="ts-sf ts-stage-title">{stage.title}</span>
            </button>
            <ul className="ts-links ts-open" hidden={picked !== i}>
              {stage.links.map((link) => (
                <li key={link.title}>
                  <Link href={link.href}><span><b>{link.title}</b><small>{link.note}</small></span><Right /></Link>
                </li>
              ))}
            </ul>
          </div>
        </li>
      ))}
    </ol>
  );
}
