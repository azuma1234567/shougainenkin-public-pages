"use client";

import { useState } from "react";
import Link from "next/link";
import { parseDate, seidoLine, seidoTiming, today, type Timing } from "@/lib/tsuin-dates";
import { Down } from "./Parts";

/* 4つの制度の一覧と、「自分の場合は」の日付(設計: docs/design/tsuin/5-seido.dc.html)。文は設計のまま。
   - 一覧は、押したものだけ開く(閉じている中身も HTML に入っている)。はじめは1つ目
   - 日付ははじめ空。入れると、手帳と障害年金の札と、線の上の日付が変わる。入力は送信も保存もしない */

type Row = [string, string];
type Card = { title: string; name: string; text: string; rows: Row[]; link?: { href: string; label: string } };

const CARDS: Card[] = [
  {
    title: "通院の医療費が、3割から1割に", name: "自立支援医療",
    text: "心の病気で通院を続ける人の、診察や薬の負担を軽くする制度です。たとえば窓口で1,500円払っている人は、500円ほどになります。所得に応じて、月ごとの上限もあります。病院のほうからは案内されないことも多いので、自分から「使えますか」と聞いてください。",
    rows: [["だれが", "心の病気で、通院を続ける必要がある人"], ["どこで", "住んでいる市区町村の窓口"], ["いるもの", "申請書、医師の診断書、健康保険の分かるもの"], ["注意", "決めた病院と薬局でだけ使えます。1年ごとに更新します。"]],
  },
  {
    title: "休んでいる間、給料のおよそ3分の2が出る", name: "傷病手当金",
    text: "病気やけがで働けず、給料が出ない間の生活を支えるお金です。続けて3日休んだあとの4日目から、通算1年6か月まで受け取れます。",
    rows: [["だれが", "会社の健康保険に入っている人。国民健康保険には、原則ありません"], ["どこで", "加入している健康保険（会社を通すのが一般的）"], ["いるもの", "申請書。本人・会社・医師がそれぞれ書く欄があります"]],
    link: { href: "/dougu/shoubyou", label: "いつまで・いくらを計算する" },
  },
  {
    title: "税金が軽くなり、運賃や利用料の割引がある", name: "精神障害者保健福祉手帳",
    text: "心の病気で、生活に長く支障がある人が持てる手帳です。重さによって1級から3級まであります。持つかどうかは、自分で決められます。",
    rows: [["だれが", "心の病気で、生活や仕事に長く支障がある人"], ["どこで", "住んでいる市区町村の窓口"], ["いるもの", "申請書、医師の診断書、写真"], ["いつから", "はじめての受診から6か月たってから"]],
  },
  {
    title: "働けない状態が続くとき、年金を受け取れる", name: "障害年金",
    text: "病気やけがで、生活や仕事に大きな支障が続く人のための年金です。高齢の人だけでなく、現役の世代も対象です。",
    rows: [["だれが", "保険料の条件を満たし、一定の重さの状態が続く人"], ["どこで", "年金事務所、または市区町村の年金の窓口"], ["いるもの", "年金用の診断書、申立書など。用意に時間がかかります"], ["いつから", "はじめての受診から1年6か月たってから"]],
    link: { href: "/shougainenkin", label: "申請の流れを見る" },
  },
];

export default function SeidoTool() {
  const [open, setOpen] = useState(0);
  const [value, setValue] = useState("");
  const first = parseDate(value);
  const now = today();
  const timings: Timing[] = [
    { chip: "いまから", ready: true },
    { chip: "休んだとき", ready: true },
    seidoTiming(first, 6, "受診から6か月", now),
    seidoTiming(first, 18, "受診から1年6か月", now),
  ];
  const line = seidoLine(first, now);

  return (
    <>
      <section className="ts-sec" aria-labelledby="list">
        <h2 id="list">申請できる順に、4つ</h2>
        <ol className="ts-seido">
          {CARDS.map((card, i) => (
            <li key={card.name} className={open === i ? "is-on" : undefined}>
              <button type="button" className="ts-seido-button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
                <span><b>{card.title}</b><small>{card.name}</small></span>
                <span className={`ts-chip ${timings[i].ready ? "is-yes" : "is-wait"}`}>{timings[i].chip}</span>
                <Down />
              </button>
              <div className="ts-seido-body ts-open" hidden={open !== i}>
                <p>{card.text}</p>
                <dl>{card.rows.map(([term, text]) => <div key={term}><dt>{term}</dt><dd>{text}</dd></div>)}</dl>
                {card.link ? <Link className="ts-button-line" href={card.link.href}>{card.link.label}</Link> : null}
              </div>
            </li>
          ))}
        </ol>
      </section>
      <section className="ts-sec" aria-labelledby="when">
        <h2 id="when">自分の場合は</h2>
        <div className="ts-card ts-form is-20">
          <div className="ts-field">
            <label htmlFor="first">はじめて受診した日</label>
            <input id="first" type="date" value={value} onChange={(e) => setValue(e.target.value)} />
            <p>いまの病気で、最初に病院にかかった日です。入れると、手帳と障害年金を申請できる日が出ます。</p>
          </div>
          <div className="ts-when" aria-live="polite">
            <div className="ts-track is-dots">
              <div className="ts-track-fill" style={{ width: line.fill }} />
              <span className="ts-track-dot" style={{ left: "0%" }} />
              <span className="ts-track-dot" style={{ left: "33.33%" }} />
              <span className="ts-track-dot" style={{ left: "100%" }} />
            </div>
            <div className="ts-when-labels">
              <div><span>すぐ</span><br /><strong>自立支援医療</strong><br /><strong>傷病手当金</strong></div>
              <div><span>6か月後</span><br /><strong>手帳</strong><br />{line.d6}</div>
              <div><span>1年6か月後</span><br /><strong>障害年金</strong><br />{line.d18}</div>
            </div>
            <p className="ts-hint">{line.line}</p>
            {line.note ? <p className="ts-hint">障害年金は、{line.note}</p> : null}
          </div>
        </div>
      </section>
    </>
  );
}
