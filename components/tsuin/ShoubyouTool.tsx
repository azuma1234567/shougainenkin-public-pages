"use client";

import { useState } from "react";
import { NO_NENKIN_DATE, shoubyou, today } from "@/lib/tsuin-dates";

/* 傷病手当金の目安(設計: docs/design/tsuin/4-shoubyou.dc.html)。文と式は設計のまま。
   - 日付と月給は、はじめ空。支給がはじまった日を入れるまでは、結果の箱に設計の1文だけを出す
   - 入力は、この端末の中だけで計算する。送信も保存もしない。計測もしない */
export default function ShoubyouTool() {
  const [start, setStart] = useState("");
  const [pay, setPay] = useState("");
  const [first, setFirst] = useState("");
  const result = shoubyou(start, pay, first, today());

  return (
    <>
      <section className="ts-card ts-form" aria-labelledby="in">
        <h2 id="in" className="ts-h2-plain">あなたの場合を入れてください</h2>
        <div className="ts-field">
          <label htmlFor="start">支給がはじまった日</label>
          <input id="start" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
          <p>続けて3日休んだあとの、4日目です。</p>
        </div>
        <div className="ts-field">
          <label htmlFor="pay">月給のおおよそ（税や保険料を引く前）</label>
          <div>
            <input id="pay" type="number" inputMode="decimal" min="0" step="1" value={pay} onChange={(e) => setPay(e.target.value)} />
            <span>万円</span>
          </div>
        </div>
        <p className="ts-hint">入力はこの端末の中だけで計算します。送信も保存もしません。</p>
      </section>
      <div aria-live="polite">
        <section className="ts-result" aria-labelledby="out">
          <h2 id="out">結果（目安）</h2>
          {result ? (
          <>
            <div className="ts-result-until">
              <p>休み続けた場合、受け取れるのは</p>
              <p className="ts-sf">{result.endLabel} まで</p>
              <p>{result.remain}</p>
            </div>
            <div className="ts-result-bar">
              <div className="ts-track">
                <div className="ts-track-fill" style={{ width: result.fill }} />
                {result.nenkin?.onLine ? <span className="ts-track-mark" aria-hidden="true" style={{ left: result.nenkin.left }} /> : null}
              </div>
              <div className="ts-result-ends"><span>{result.startLabel}</span><span>{result.endLabel}</span></div>
              <p className="ts-hint">濃い部分が今日まで。黒い線は、障害年金を申請できる目安です。</p>
            </div>
            <div className="ts-result-two">
              <div><p>1日あたり</p><p className="ts-sf">約{result.daily}円</p></div>
              <div><p>30日休んだ月</p><p className="ts-sf">約{result.monthly}円</p></div>
            </div>
            <div className="ts-result-nenkin">
              <p>障害年金は、いつから申請できる？</p>
              <div className="ts-field">
                <label htmlFor="first" className="is-note">はじめて受診した日を入れると出ます</label>
                <input id="first" type="date" value={first} onChange={(e) => setFirst(e.target.value)} />
              </div>
              {result.nenkin ? (
                <div className="ts-result-nenkin-out">
                  {result.nenkin.label ? <p className="ts-sf">{result.nenkin.label} ごろから</p> : null}
                  <p>{result.nenkin.note}</p>
                  {result.nenkin.label ? null : <p>{NO_NENKIN_DATE}</p>}
                </div>
              ) : null}
            </div>
          </>
          ) : <p className="ts-result-empty">支給がはじまった日を入れると、ここに目安が出ます。</p>}
        </section>
      </div>
    </>
  );
}
