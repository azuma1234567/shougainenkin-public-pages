"use client";

/* 自己肯定感チェック(ローゼンバーグ自尊感情尺度)の結果。2026-12-23 に作り直し。
   形と文は、アプリ(kokoro-care 版 1.0.4)の結果の画面(design/1.0.4/RseResult.html)に合わせている。
   出すもの  : 点数とメーター(3つの帯)、段の札、低めのときの知らせ(赤い箱)、点の内わけ、質問票の説明。
   出さないもの: 前回との差、記録、結果の画像のシェア(サイトには無い)。
   答えは、このページの中だけで計算する。どこにも送らない・残さない。
   計算は lib/check.ts、文は data/check/texts.ts。 */
import Link from "next/link";
import type { CSSProperties } from "react";
import { EndBox, Shield, rise } from "@/components/kz/Parts";
import CheckShare from "@/components/tools/CheckShare";
import { RSE_MAX } from "@/data/check/questions";
import { FOLD, HUB, PAGES, RESULT, RSE_RESULT } from "@/data/check/texts";
import { RSE_HIGH_MIN, RSE_LOW_MAX, RSE_MEAN, rseLevel, rseParts, rsePartsNote, rseTotal } from "@/lib/check";
import { KIZUKI_PATH } from "@/lib/kizuki/app";

const KIND = "jikokouteikan" as const;

/* メーター。数字は、アプリの下書き(design/1.0.4/RseResult.html の <svg>)のまま:
   中心(171,160)、半径128、帯の太さ30、針は (171,53) まで、中心の丸は半径11。
   帯は3つ(境目は 10.5 と 19.5。すきまあり)。15点の外側に、短いたて線(大学生の平均)。 */
const CX = 171;
const CY = 160;
const R = 128;
const GAP = 0.18;
const BANDS = [
  { from: 0, to: RSE_LOW_MAX + 0.5 - GAP, color: "#EC8A3C" },
  { from: RSE_LOW_MAX + 0.5 + GAP, to: RSE_HIGH_MIN - 0.5 - GAP, color: "#CBD870" },
  { from: RSE_HIGH_MIN - 0.5 + GAP, to: RSE_MAX, color: "#8CC79A" },
];
const point = (score: number, r: number) => {
  const a = Math.PI * (1 - score / RSE_MAX);
  return `${(CX + r * Math.cos(a)).toFixed(1)} ${(CY - r * Math.sin(a)).toFixed(1)}`;
};

function Meter({ total, level }: { total: number; level: string }) {
  const deg = (Math.min(RSE_MAX, Math.max(0, total)) / RSE_MAX) * 180;
  return (
    <div className="ck-rse-meter">
      <svg viewBox="0 -22 342 218" role="img" aria-label={RSE_RESULT.meterLabel.replace("{点数}", String(total)).replace("{段}", level)}>
        {BANDS.map((band, i) => (
          <path key={band.color} className="ck-meter-band" d={`M${point(band.from, R)} A${R} ${R} 0 0 1 ${point(band.to, R)}`} fill="none" stroke={band.color} strokeWidth="30" pathLength="1" style={{ "--i": i } as CSSProperties} />
        ))}
        <g aria-hidden="true">
          <text x="61.5" y="97.7" className="ck-rse-band-name">{RSE_RESULT.levels.low}</text>
          <text x="202.8" y="40" className="ck-rse-band-name">{RSE_RESULT.levels.mid}</text>
          <text x="280.5" y="97.7" className="ck-rse-band-name">{RSE_RESULT.levels.high}</text>
          <text x="124.7" y="73.1" className="ck-rse-edge">{RSE_LOW_MAX + 1}</text>
          <text x="217.3" y="73.1" className="ck-rse-edge">{RSE_HIGH_MIN}</text>
          <text x={CX - R} y="186" className="ck-rse-end">0</text>
          <text x={CX + R} y="186" className="ck-rse-end">{RSE_MAX}</text>
        </g>
        <path d={`M${point(RSE_MEAN, R + 19)} L${point(RSE_MEAN, R + 27)}`} stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" />
        <g className="ck-rse-needle" style={{ "--to": `${(deg - 90).toFixed(1)}deg` } as CSSProperties}>
          <path d="M164 160 L171 53 L178 160 Z" fill="var(--ink)" />
        </g>
        <circle cx={CX} cy={CY} r="11" fill="var(--ink)" />
      </svg>
    </div>
  );
}

export default function RseResult({ answers, onAgain }: { answers: (number | undefined)[]; onAgain: () => void }) {
  const values = answers.map((a) => a ?? 0);
  const total = rseTotal(values);
  const level = rseLevel(total);
  const levelName = RSE_RESULT.levels[level];
  const parts = rseParts(values);
  const about = PAGES[KIND].resultAbout;
  const card = rise(1, true);

  return (
    <div className="ck-result ck-rse mv">
      <section>
        <div className="kz-box ck-result-top">
          <p className="ck-kicker">{RESULT.kicker[KIND]}</p>
          <h1 tabIndex={-1} {...rise(0, true)}>{RESULT.title[KIND]}</h1>
          <div className={`kz-card ck-score-card ${card.className}`} style={card.style}>
            <p className="ck-score-label">{RESULT.yourScore}</p>
            <Meter total={total} level={levelName} />
            <p className="ck-score">
              <b>{total}</b>
              <span className="ck-score-unit"> {RESULT.point}</span>
              <span className="ck-score-range">　{RESULT.range[KIND]}</span>
            </p>
            <p className="ck-rse-chip-row"><span className={`ck-rse-chip is-${level}`}>{levelName}</span></p>
            <p className="ck-rse-compare">
              {RSE_RESULT.compare[0]}
              <br />
              {RSE_RESULT.compare[1].replace("{段}", levelName)}
            </p>
            <p className="ck-rse-mark"><i aria-hidden="true" />{RSE_RESULT.meanMark}</p>
          </div>

          {level === "low" ? (
            <div className={`ck-rse-alert ${rise(2, true).className}`} style={rise(2, true).style} role="alert">
              <h2 className="kz-h2-plain">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 3l10 18H2z" />
                  <path d="M12 10v5M12 18v.5" />
                </svg>
                {RSE_RESULT.low.title}
              </h2>
              <p>{RSE_RESULT.low.research}</p>
              <p><b>{RSE_RESULT.low.measure}</b></p>
              <div className="ck-rse-alert-buttons ck-noprint">
                <Link className="ck-rse-alert-main" href={PAGES.utsu.path}>{RSE_RESULT.low.measureButton}</Link>
                <Link className="ck-rse-alert-sub" href="/soudan">{RSE_RESULT.low.consult}</Link>
              </div>
              <p className="ck-doubt ck-noprint"><Link href="/soudan">{RESULT.doubtLink}</Link></p>
            </div>
          ) : null}
        </div>
      </section>

      <section className="kz-band">
        <div className="kz-box ck-show">
          <h2 {...rise(0, true)}>{RSE_RESULT.partsTitle}</h2>
          <div className={`kz-card ck-rse-parts ${rise(1, true).className}`} style={rise(1, true).style}>
            {([[RSE_RESULT.accept, parts.accept], [RSE_RESULT.noBlame, parts.noBlame]] as const).map(([label, score]) => (
              <div key={label} className="ck-rse-part">
                <p><b>{label}</b><span><b>{score}</b> / {RSE_RESULT.partsMax}点</span></p>
                <div className="ck-rse-bar" aria-hidden="true"><i style={{ width: `${(score / RSE_RESULT.partsMax) * 100}%` }} /></div>
              </div>
            ))}
            <p className="ck-rse-parts-note">{RSE_RESULT.partsNote[rsePartsNote(parts)]}</p>
          </div>

          <div className={`ck-actions ck-noprint ${rise(2, true).className}`} style={rise(2, true).style}>
            <CheckShare
              kind={KIND}
              band={levelName}
              before={
                <button type="button" className="kz-button kz-button-outline" onClick={() => window.print()}>
                  {RESULT.print}
                </button>
              }
            />
            <p className="kz-note">{RESULT.printNote}</p>
          </div>
        </div>
      </section>

      <section>
        <div className="kz-box ck-after">
          <div className="ck-boxes ck-noprint">
            <EndBox title={RESULT.nextUnderTitle} text={RSE_RESULT.consultText} href="/soudan#soudan" go={HUB.nextButton} now />
            <EndBox title={RSE_RESULT.appTitle} text={RSE_RESULT.appText} href={KIZUKI_PATH} go={RSE_RESULT.appGo} checkLink={`check_result_${KIND}`} i={1} now />
          </div>
          <div className={`kz-trust ck-about ${rise(2, true).className}`} style={rise(2, true).style}>
            <Shield />
            <div>
              <b>{about.title}</b>
              <br />
              {about.text}
              <br />
              {about.source}
              <br />
              <Link className="ck-noprint" href="/check#trust">{HUB.trustLink} →</Link>
            </div>
          </div>
          <p className="kz-note ck-rse-notes">{RESULT.disclaimer}</p>
          <p className="ck-back ck-noprint"><Link href="/check">{FOLD.back}</Link></p>
          <p className="ck-again ck-noprint">
            <button type="button" onClick={onAgain}>{RESULT.again}</button>
          </p>
        </div>
      </section>
    </div>
  );
}
