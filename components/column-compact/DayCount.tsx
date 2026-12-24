"use client";

import { useState } from "react";

/* 書類を出した日を入れると、何日目かが出る(結果待ちのコラム)。
   日付は、はじめ空。入れる前は結果を出さない。入力は送信も保存もしない。
   計算と区切り(14日・60日・90日)はデザインのとおり。 */
const STAGES = [
  { until: 14, now: "いま起きていること（0〜14日）", nowText: "年金事務所で受付と、形式の確認。不足があれば、この時期に連絡が来ます。", doText: "控えを1か所にまとめます。電話に出られる時間帯を確かめておきます。" },
  { until: 60, now: "いま起きていること（15〜60日）", nowText: "障害年金センターで審査中。診断書・申立書・年金記録を突き合わせています。", doText: "問い合わせが来たら、控えを見て答えます。生活の記録を続けます。" },
  { until: 90, now: "いま起きていること（61〜90日）", nowText: "平均はこのあたり（68.9日）。決定と、年金証書の発送の時期です。", doText: "郵便受けを毎日見ます。長く家をあけるなら、年金事務所に伝えます。" },
  { until: Infinity, now: "いま起きていること（91日〜）", nowText: "残りの約5%。複数の認定医での判断や、医療機関への照会待ちなど。不支給のサインではありません。", doText: "下の専用ダイヤルで、審査中か、発送済みかを確かめてください。" },
];

export default function DayCount() {
  const [value, setValue] = useState("");
  const start = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : null;
  const valid = start && !Number.isNaN(start.getTime());
  let days = 0;
  let due = "";
  let pct = 0;
  if (valid && start) {
    days = Math.max(0, Math.floor((Date.now() - start.getTime()) / 86400000));
    const end = new Date(start);
    end.setMonth(end.getMonth() + 3);
    due = `${end.getMonth() + 1}月${end.getDate()}日`;
    pct = Math.min(100, Math.round((days / 120) * 100));
  }
  const stage = STAGES.findIndex((s) => days <= s.until);
  return (
    <section className="cc-days" aria-labelledby="nan">
      <h2 id="nan">いま、何日目ですか</h2>
      <label htmlFor="d">書類を出した日</label>
      <input id="d" type="date" value={value} onChange={(e) => setValue(e.target.value)} />
      {valid ? (
        <div className="ts-open cc-days-out">
          <p><span className="ts-sf">{days}</span><span> 日目</span><span>　3か月の目安は {due}</span></p>
          <div className="cc-days-track" aria-hidden="true"><span style={{ width: `${pct}%` }} /><span /></div>
          <div className="cc-days-ends" aria-hidden="true"><span>提出</span><span>3か月</span><span>4か月</span></div>
        </div>
      ) : null}
      {/* 4つの時期の文は、選ばれていなくても HTML に入れておく */}
      {STAGES.map((s, i) => (
        <div key={s.now} className="ts-open cc-days-stage" hidden={!valid || stage !== i}>
          <div><span>{s.now}</span><span>{s.nowText}</span></div>
          <div><span>あなたができること</span><span>{s.doText}</span></div>
        </div>
      ))}
      <p className="cc-days-note">入力した日付は、どこにも送信しません。</p>
    </section>
  );
}
