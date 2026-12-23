"use client";

/* 自己肯定感チェック(ローゼンバーグ自尊感情尺度)の結果。2026-12-23。
   形は、アプリ(kokoro-care 版 1.0.4)の結果の画面(design/1.0.4/RseResult.html)に合わせている。
   出すもの  : 点数とメーター、「この点が表すこと」、「そう思う」以上と答えた文、小さな図、質問票の説明。
   出さないもの: 高い・低いの区分、5段階、赤い表示、平均との比較(この質問票に、目安の点は無い)。
   行き先は分けない。下に、無料の相談と、アプリへの案内を置く。
   計算は lib/check.ts、文は data/check/texts.ts。 */
import Link from "next/link";
import type { CSSProperties } from "react";
import { EndBox, Shield, rise } from "@/components/kz/Parts";
import CheckShare from "@/components/tools/CheckShare";
import { RSE_ITEMS, RSE_MAX } from "@/data/check/questions";
import { FOLD, HUB, PAGES, RESULT, RSE_RESULT } from "@/data/check/texts";
import { rseAgreed, rseTotal } from "@/lib/check";
import { KIZUKI_PATH } from "@/lib/kizuki/app";

const KIND = "jikokouteikan" as const;

/* メーター(半円と針)。形は、うつ・不安の結果(components/tools/CheckMeter.tsx)と同じ: 中心(160,160)、半径 130、帯の太さ 34、同じ針、同じ中心の丸、同じ動き。
   色は5つに分けず、左のうすい色から右の緑へ、なだらかに変える(赤は使わない)。目安の点線も、目安の字も無い。
   アプリ(kokoro-care 版 1.0.4 の design/1.0.4/RseResult.html)と同じ色。 */
const ARC = ["#EFE3D8", "#CFE0B4", "#8CC79A"];
const CX = 160;
const CY = 160;
const R = 130;
const point = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return `${(CX - r * Math.cos(a)).toFixed(1)} ${(CY - r * Math.sin(a)).toFixed(1)}`;
};

function Meter({ total }: { total: number }) {
  const deg = (Math.min(RSE_MAX, Math.max(0, total)) / RSE_MAX) * 180;
  return (
    <div className="ck-meter">
      <svg width="280" height="154" viewBox="0 0 320 176" role="img" aria-label={RSE_RESULT.meterLabel.replace("{点数}", String(total))}>
        <defs>
          <linearGradient id="ck-rse-arc" gradientUnits="userSpaceOnUse" x1={CX - R} y1="0" x2={CX + R} y2="0">
            <stop offset="0" stopColor={ARC[0]} />
            <stop offset=".5" stopColor={ARC[1]} />
            <stop offset="1" stopColor={ARC[2]} />
          </linearGradient>
        </defs>
        <path className="ck-meter-band" d={`M ${point(0, R)} A ${R} ${R} 0 0 1 ${point(180, R)}`} fill="none" stroke="url(#ck-rse-arc)" strokeWidth="34" pathLength="1" style={{ "--i": 0 } as CSSProperties} />
        <path className="ck-meter-needle" d={`M ${CX} ${CY} L ${point(deg, 103)}`} stroke="var(--ink)" strokeWidth="6" strokeLinecap="round" style={{ "--from": `${(-deg).toFixed(1)}deg` } as CSSProperties} />
        <circle cx={CX} cy={CY} r="11" fill="var(--ink)" />
      </svg>
      <div className="ck-meter-ends" aria-hidden="true">
        <span>0</span>
        <span>{RSE_MAX}</span>
      </div>
    </div>
  );
}

export default function RseResult({ answers, onAgain }: { answers: (number | undefined)[]; onAgain: () => void }) {
  const values = answers.map((a) => a ?? 0);
  const total = rseTotal(values);
  const agreed = rseAgreed(values);
  const about = PAGES[KIND].resultAbout;
  const card = rise(1, true);

  return (
    <div className="ck-result ck-rse">
      <section>
        <div className="kz-box ck-result-top">
          <p className="ck-kicker">{RESULT.kicker[KIND]}</p>
          <h1 tabIndex={-1} {...rise(0, true)}>{RESULT.title[KIND]}</h1>
          <div className={`kz-card ck-score-card ${card.className}`} style={card.style}>
            <p className="ck-score-label">{RESULT.yourScore}</p>
            <Meter total={total} />
            <p className="ck-score">
              <b>{total}</b>
              <span className="ck-score-unit"> {RESULT.point}</span>
              <span className="ck-score-range">　{RESULT.range[KIND]}</span>
            </p>
            <div className="ck-step-ends" aria-hidden="true">
              <span>{RSE_RESULT.less}</span>
              <span>{RSE_RESULT.more}</span>
            </div>
            <p className="ck-rse-meaning">{RSE_RESULT.meaning}</p>
            <p className="kz-note ck-score-note">{RSE_RESULT.noGuide}</p>
          </div>
        </div>
      </section>

      <section className="kz-band">
        <div className="kz-box ck-show">
          <h2 {...rise(0, true)}>{RSE_RESULT.meansTitle}</h2>
          <div className={`ck-rse-means ${rise(1, true).className}`} style={rise(1, true).style}>
            {[RSE_RESULT.high, RSE_RESULT.low].map((side, i) => (
              <div key={side.title} className={`ck-rse-side${i === 0 ? " is-high" : ""}`}>
                <b>{side.title}</b>
                <ul>{side.lines.map((line) => <li key={line}>{line}</li>)}</ul>
              </div>
            ))}
          </div>

          {agreed.length > 0 ? (
            <div className={`kz-card ck-data ${rise(2, true).className}`} style={rise(2, true).style}>
              <h3>{RSE_RESULT.agreedTitle}</h3>
              <ul className="ck-list">{agreed.map((i) => <li key={i}>{RSE_ITEMS[i]}</li>)}</ul>
            </div>
          ) : null}

          {/* 小さな図。矢印1本だけ。研究はたくさんの人をまとめて見た傾向で、ひとりひとりのことは言わない */}
          <figure className={`kz-card ck-rse-figure ${rise(3, true).className}`} style={rise(3, true).style}>
            <div className="ck-rse-flow">
              <span>{RSE_RESULT.figureFrom}</span>
              <svg width="40" height="18" viewBox="0 0 40 18" aria-hidden="true">
                <path d="M2 9 H34 M27 3 L35 9 L27 15" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>{RSE_RESULT.figureTo}</span>
            </div>
            <figcaption>{RSE_RESULT.figureSource}</figcaption>
          </figure>

          <div className={`ck-actions ck-noprint ${rise(4, true).className}`} style={rise(4, true).style}>
            <CheckShare
              kind={KIND}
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
              <Link className="ck-noprint" href="/check#trust">{HUB.trustLink} →</Link>
            </div>
          </div>
          <ul className="kz-note ck-rse-notes">
            {RSE_RESULT.notes.map((note) => <li key={note}>{note}</li>)}
            <li>{RESULT.disclaimer}</li>
          </ul>
          <p className="ck-back ck-noprint"><Link href="/check">{FOLD.back}</Link></p>
          <p className="ck-again ck-noprint">
            <button type="button" onClick={onAgain}>{RESULT.again}</button>
          </p>
        </div>
      </section>
    </div>
  );
}
