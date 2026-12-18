/* 結果のメーター(半円と針)。形と動きは design/site-2026-12/ の Result・Result_low・Result_stress.html のとおり。
   色の帯・目安の点線・針の角度は、どれも点数から計算する。点数と区切りは data/check/questions.ts。
   「目安 ◯点」の字は、はばのせまい画面でいっしょに小さくなるように、絵の中に書く。 */
import type { CSSProperties } from "react";
import type { Band } from "@/data/check/questions";
import { RESULT } from "@/data/check/texts";

/* 中心(160,160)、半径 130、帯の太さ 34。左はしが 0度、右はしが 180度 */
const CX = 160;
const CY = 160;
const R = 130;
/* 帯と帯のすきま(点数で 0.12 点ずつ) */
const GAP = 0.12;

const at = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return { x: CX - r * Math.cos(a), y: CY - r * Math.sin(a) };
};
const xy = (deg: number, r: number) => {
  const p = at(deg, r);
  return `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
};

export default function CheckMeter({ bands, min, max, total, guide }: { bands: Band[]; min: number; max: number; total: number; guide: number }) {
  const deg = (score: number) => (Math.min(max, Math.max(min, score)) - min) * (180 / (max - min));
  /* 目安の線は、目安の点とその1つ下の点のまん中(うつなら 9点と10点の間) */
  const guideDeg = deg(guide - 0.5);
  const left = guideDeg < 90;
  const guideEnd = at(guideDeg, 153);
  const label = RESULT.meterLabel.replace("{下}", String(min)).replace("{上}", String(max)).replace("{点数}", String(total)).replace("{目安}", String(guide));
  return (
    <div className="ck-meter">
      <svg width="280" height="154" viewBox="0 0 320 176" role="img" aria-label={label}>
        {bands.map((b, i) => {
          const from = i === 0 ? 0 : deg(b.min - 0.5 + GAP);
          const to = i === bands.length - 1 ? 180 : deg(b.max + 0.5 - GAP);
          return <path key={b.name} className="ck-meter-band" d={`M ${xy(from, R)} A ${R} ${R} 0 0 1 ${xy(to, R)}`} fill="none" stroke={b.color} strokeWidth="34" pathLength="1" style={{ "--i": i } as CSSProperties} />;
        })}
        <path d={`M ${xy(guideDeg, 109)} L ${xy(guideDeg, 153)}`} stroke="var(--danger)" strokeWidth="3" strokeDasharray="5 4" />
        <text className="ck-meter-guide" x={guideEnd.x + (left ? -5.6 : 8.4)} y={Math.max(-12, at(guideDeg, 185).y + 5.3)} textAnchor={left ? "end" : "start"}>
          {RESULT.guide.replace("{点}", String(guide))}
        </text>
        <path className="ck-meter-needle" d={`M ${CX} ${CY} L ${xy(deg(total), 103)}`} stroke="var(--ink)" strokeWidth="6" strokeLinecap="round" style={{ "--from": `${(-deg(total)).toFixed(1)}deg` } as CSSProperties} />
        <circle cx={CX} cy={CY} r="11" fill="var(--ink)" />
      </svg>
      <div className="ck-meter-ends" aria-hidden="true">
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
}
