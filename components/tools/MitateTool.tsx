"use client";
/* /dougu/mitate の、はじめの画面・質問・結果。画面は design/site-2026-12/ の MitateStart・Mitate・MitateResult.html(2026-12-19 段階E-2)。
   答えを選ぶと緑になり、「次へ」で進む。選ばずに「次へ」を押しても進める(答えなかった項目として数える)。
   計算は lib/mitate.ts、国の表は data/mitate.ts。どちらもここでは変えない。 */
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import Motion from "@/components/kz/Motion";
import { Chevron, Fold, rise, Tick } from "@/components/kz/Parts";
import { NextRows } from "@/components/tools/ToolPage";
import { placementCard, TOOLS, visiblePlacements, type Placement } from "@/data/dougu";
import { MITATE_ABILITY_ITEMS, MITATE_AVERAGE_BANDS, MITATE_DEGREE_CHOICES, MITATE_GRADE_TABLE, MITATE_GUIDE_AUTO, MITATE_SOURCE, type MitateAbilityValue, type MitateDegree, type MitateGuideItem, type MitateKind } from "@/data/mitate";
import { emptyMitateState, hasBias, isNearBoundary, mitateAverage, mitateBandLabel, mitateGuideHits, mitateGuideSet, mitateLookup, type MitateState } from "@/lib/mitate";
import { saveMitate } from "@/lib/mitate-storage";
import { stats } from "@/lib/stats";

const QUESTIONS = [
  ["食事は、自分で用意して食べられていますか", "適切な食事"],
  ["入浴や着替え、洗濯は、自分でできていますか", "身辺の清潔保持"],
  ["お金の管理と買い物は、自分でできていますか", "金銭管理と買い物"],
  ["通院と薬は、自分で続けられていますか", "通院と服薬"],
  ["人と話したり、用件を伝えたりできていますか", "他人との意思伝達及び対人関係"],
  ["危ないことを避けたり、困ったときに助けを求めたりできますか", "身辺の安全保持及び危機対応"],
  ["役所や銀行の手続き、近所づきあいなどはできていますか", "社会性"],
] as const;

const ABILITY_CHOICES: { value: MitateAbilityValue; plain: string; formal: string }[] = [
  { value: 1, plain: "ひとりでできる", formal: "できる" },
  { value: 2, plain: "だいたいできるが、ときどき助言や手助けがいる", formal: "おおむねできるが時には助言や指導を必要とする" },
  { value: 3, plain: "助言や手助けがあればできる", formal: "助言や指導があればできる" },
  { value: 4, plain: "助言や手助けがあっても、できない・しない", formal: "助言や指導をしてもできない若しくは行わない" },
];

const DEGREE_PLAIN = [
  "病気はあるが、社会生活はふつうにできている",
  "家の中のことはできるが、外の社会生活には手助けがいる",
  "家の中の簡単なことはできるが、ときどき手助けがいる",
  "身のまわりのことにも、多くの手助けがいる",
  "身のまわりのことがほとんどできず、いつも手助けがいる",
] as const;

const DIAGNOSES: { label: string; kind?: MitateKind }[] = [
  { label: "うつ病・双極性障害", kind: "seishin" }, { label: "不安障害・適応障害", kind: "seishin" },
  { label: "統合失調症", kind: "seishin" }, { label: "発達障害", kind: "hattatsu" },
  { label: "知的障害", kind: "chiteki" }, { label: "その他・わからない" },
];

/* 診断書(精神の障害用)様式第120号の4 記載要領: 判断にあたっては、単身で生活するとしたら可能かどうかで判断する。 */
const PREMISE_LINE = "ひとりで暮らすとしたら、を前提に記入しましょう。家族がしてくれていることは「できる」に入れられません。";

/* 質問は9つ(7つの項目・全体の程度・診断名)。質問の番号が、そのまま step になる */
const LAST = 9;

/* crumb = パンくず、children = はじめの画面の下の説明(page.tsx の静的な本文。SSR は step 0 なので HTML に載る)、end = 結果の下の「ほかの無料のツール」など。 */
export default function MitateTool({ crumb, children, end }: { crumb: ReactNode; children?: ReactNode; end: ReactNode }) {
  const [state, setState] = useState<MitateState>(emptyMitateState);
  const [step, setStep] = useState(0);
  const [shindansho, setShindansho] = useState(false);
  /* 結果の「答えの一覧」から1問だけ戻ったとき true。「次へ」で結果へ直行する。 */
  const [revisit, setRevisit] = useState(false);
  /* 選んだ診断名(同じ種類のものが3つあるので、押したボタンを覚えておく) */
  const [diagnosis, setDiagnosis] = useState<string | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null), moved = useRef(false);

  useEffect(() => {
    const selected = new URLSearchParams(window.location.search).get("mode") === "shindansho";
    setShindansho(selected);
    setState((current) => ({ ...current, mode: selected ? "A" : "B" }));
  }, []);
  /* 画面が変わったら、上から見せて、その画面の題に合わせる(キーボードと読み上げの人のため) */
  useLayoutEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    window.scrollTo(0, 0);
    titleRef.current?.focus({ preventScroll: true });
  }, [step]);

  const patch = (next: Partial<MitateState>) => setState((current) => ({ ...current, ...next }));
  const move = (next: number) => { moved.current = true; setStep(next); };
  const back = () => { setRevisit(false); move(step - 1); };
  const next = () => { if (revisit) { setRevisit(false); move(LAST + 1); } else move(step + 1); };

  const index = step - 1, item = MITATE_ABILITY_ITEMS[index];
  const choose = (value: MitateAbilityValue | null) => {
    const ability = { ...state.ability };
    if (value === null) delete ability[item.id]; else ability[item.id] = value;
    patch({ ability });
  };

  return (
    <>
      <div className={`kz-box dg-top mi-start${step ? " is-writing" : ""}`}>
        {crumb}
        <h1 id="mi-intro-title">等級の目安をしらべる</h1>
        {shindansho ? <p className="mi-big-line">診断書の裏面の欄を、そのまま写してください</p> : <p className="mi-big-line">「私は、障害年金の対象になるのかな」と思ったら、3分で。</p>}
        <div className={`dg-buttons ${rise(1, true).className}`} style={rise(1, true).style}>
          <button type="button" className="kz-button" onClick={() => move(1)}>はじめる</button>
          {!shindansho && <Link className="kz-button kz-button-outline" href="?mode=shindansho">診断書を持っている</Link>}
        </div>
        <ul className="kz-checks" aria-label="この機能について">
          {["約3分", "判定ではありません", "入力はこの端末の中だけ。送信も保存もしません"].map((text) => <li key={text}><Tick /><span>{text}</span></li>)}
        </ul>
      </div>
      {step === 0 && children}

      {step >= 1 && step <= LAST && (
        <div className="no-print">
          <div className="mi-progress">
            <div className="mi-progress-inner">
              <p><span>{step <= 7 ? "7つの項目" : step === 8 ? "全体の程度" : "診断名"}</span><span>{step} / {LAST}</span></p>
              <div className="mi-progress-bar" role="progressbar" aria-label="進み具合" aria-valuemin={0} aria-valuemax={LAST} aria-valuenow={step}><i style={{ width: `${(step / LAST) * 100}%` }} /></div>
            </div>
          </div>
          <section className="kz-box mi-question-screen" key={step} data-yougo-skip>
            {step <= 7 && <>
              {!shindansho && <p className="mi-premise">{PREMISE_LINE}</p>}
              <p className="mi-kicker">7問中 {step}問目 ・ {QUESTIONS[index][1]}</p>
              <h2 ref={titleRef} tabIndex={-1} className={`mi-question ${rise(0, true).className}`}>{QUESTIONS[index][0]}</h2>
              <div className="mi-answer-list dg-choices is-1" role="group" aria-label={QUESTIONS[index][0]}>{ABILITY_CHOICES.map((choice) => <button type="button" className="dg-choice" key={choice.value} aria-pressed={state.ability[item.id] === choice.value} onClick={() => choose(choice.value)}>{shindansho ? choice.formal : choice.plain}<small>{shindansho ? choice.plain : choice.formal}</small></button>)}</div>
              <p className="dg-center"><button type="button" className="dg-link" onClick={() => { choose(null); next(); }}>わからない・答えたくない</button></p>
              <p className="mi-ordinary">調子のいい日ではなく、ふつうの日を思い浮かべて答えてください。入力はこの端末の中だけです。</p>
            </>}
            {step === 8 && <>
              <h2 ref={titleRef} tabIndex={-1} className={`mi-question ${rise(0, true).className}`}>全体として、いまの生活はどれに近いですか</h2>
              <div className="mi-answer-list dg-choices is-1" role="group" aria-label="全体として、いまの生活はどれに近いですか">{MITATE_DEGREE_CHOICES.map((choice, n) => <button type="button" className="dg-choice" key={choice.value} aria-pressed={state.degree === choice.value} onClick={() => patch({ degree: choice.value as MitateDegree })}>{shindansho ? choice.label : DEGREE_PLAIN[n]}<small>{shindansho ? DEGREE_PLAIN[n] : choice.label}</small></button>)}</div>
            </>}
            {step === 9 && <>
              <h2 ref={titleRef} tabIndex={-1} className={`mi-question ${rise(0, true).className}`}>診断名に近いものはありますか</h2>
              <p className="dg-note">ガイドラインが、診断名ごとに見るところを出すために使います</p>
              <div className="mi-answer-list dg-choices is-1" role="group" aria-label="診断名に近いものはありますか">{DIAGNOSES.map((choice) => <button type="button" className="dg-choice" key={choice.label} aria-pressed={diagnosis === choice.label} onClick={() => { patch({ kind: choice.kind }); setDiagnosis(choice.label); }}>{choice.label}</button>)}</div>
              <p className="dg-center"><button type="button" className="dg-link" onClick={() => { patch({ kind: undefined }); setDiagnosis(null); move(LAST + 1); }}>飛ばす</button></p>
            </>}
          </section>
          <div className="mi-bar">
            <div className="mi-bar-inner">
              <button type="button" className="kz-button kz-button-outline" onClick={back}>戻る</button>
              <button type="button" className="kz-button mi-next" onClick={next}>次へ</button>
            </div>
          </div>
        </div>
      )}

      {step > LAST && <Result state={state} shindansho={shindansho} titleRef={titleRef} end={end} onRevisit={(n) => { setRevisit(true); move(n + 1); }} onGuide={(id, on) => { const guide = { ...state.guide }; if (on) guide[id] = true; else delete guide[id]; patch({ guide }); }} />}
    </>
  );
}

/* 表の行の区切り(min)のうち、平均にいちばん近いもの。 */
function nearestBoundary(average: number): number {
  return MITATE_AVERAGE_BANDS.map((b) => b.min).filter((min) => min > 0)
    .reduce((best, min) => (Math.abs(average - min) < Math.abs(average - best) ? min : best));
}

/* 判定の文。「国の目安表では、」までを小さくして上の行に出す。文そのものは変えない */
const TITLE_TOP = "国の目安表では、";

function Result({ state, shindansho, titleRef, end, onRevisit, onGuide }: { state: MitateState; shindansho: boolean; titleRef: RefObject<HTMLHeadingElement | null>; end: ReactNode; onRevisit: (index: number) => void; onGuide: (id: string, on: boolean) => void }) {
  const [saved, setSaved] = useState(false), [withGrade, setWithGrade] = useState(false);
  const average = mitateAverage(state), lookup = mitateLookup(state), band = lookup.kind === "none" ? null : lookup.band;
  /* 共通8 + 診断名別。診断名を飛ばしたら共通8だけ(mitateGuideSet は kind 未指定を精神として扱うので、ここで絞る)。 */
  const guides = state.kind ? mitateGuideSet(state.kind) : mitateGuideSet(state.kind).filter((g) => /^g\d/.test(g.id));
  const autoGuides = [...(lookup.kind === "blank" ? [MITATE_GUIDE_AUTO.gap] : []), ...(hasBias(state) ? [MITATE_GUIDE_AUTO.bias] : [])];
  const pressed = guides.filter((g) => state.guide[g.id]);
  const hits = mitateGuideHits(state, lookup);
  const rejectedPct = stats.nintei["精神障害・不支給事案"]["上記2区分の合計"]["割合"].value;
  const heading = lookup.kind === "found" ? `国の目安表では、この組み合わせは「${lookup.grade}」のところにあります。` : lookup.kind === "blank" ? "国の目安表では、この組み合わせに目安が定められていません。" : "国の目安表に当てはめるには、7項目の回答と全体の程度が必要です。";
  const avg = average.value, unanswered = average.total - average.answered;
  const answerRow = (n: number) => {
    const item = MITATE_ABILITY_ITEMS[n], value = state.ability[item.id], choice = ABILITY_CHOICES.find((c) => c.value === value);
    return <button type="button" key={item.id} className="mi-answer-row" onClick={() => onRevisit(n)} aria-label={`${item.label}: ${choice ? choice.plain : "答えていない"}。この質問へ戻る`}><span><small>{item.label}</small>{choice ? (shindansho ? choice.formal : choice.plain) : "—"}</span><b>{value ?? "—"}</b><Chevron /></button>;
  };
  /* shorui の既定の一言(blurb)は二人称を含む(この道具では使わない語)ので、同じ道具の what(既存文)を使う */
  const cards: Placement[] = shindansho ? ["moushitatesho", "madoguchi"] : [{ tool: "shorui", blurb: TOOLS.shorui.what }, "moushitatesho"];
  const links = shindansho
    ? [{ href: "/dougu/shorui", title: "何をそろえればいい？" }, { href: "/dougu/moushitatesho", title: "申立書を、自分で書きたい" }, { href: "/nayami/shindansho-komatta", title: "診断書で困ったとき" }]
    : [{ href: "/hajimete", title: "はじめての方へ" }, { href: "/nayami/shoshinbi-karute", title: "初診日がわからないとき" }, { href: "/shinsei", title: "申請の流れ" }];
  return <div className="mi-result" data-yougo-skip>
    <Motion within=".mi-result" />
    <section className="kz-box mi-result-heading">
      <p className="mi-where">等級の目安をしらべる ・ 結果</p>
      <div className={`dg-answer ${rise(0, true).className}`}>
        <h2 ref={titleRef} tabIndex={-1} className="mi-answer-title">{heading.startsWith(TITLE_TOP) ? <><span>{TITLE_TOP}</span>{heading.slice(TITLE_TOP.length)}</> : heading}</h2>
        {avg !== null && <p className="mi-result-number">7項目の平均 {avg.toFixed(2)}(表の行「{mitateBandLabel(avg)}」)× 全体の程度({state.degree ?? "—"})</p>}
      </div>
      <p className="dg-box"><b>これは等級の判定ではありません。</b>判定するのは国で、材料は医師が書く診断書と、働き方や生活の実態です。</p>
      <p className="mi-note mi-calm-note">{shindansho ? "診断書の記載をそのまま当てはめた結果です。" : "この結果は、本人の答えから出しています。実際の審査は医師の診断書をもとに行われるので、違う結果になることがあります。"}</p>
    </section>

    <section className="kz-band mi-result-section"><div className="kz-box">
      <h2 className={`dg-h2 ${rise(1, true).className}`}>答えは、表のここ</h2>
      <p className="dg-note">行が7項目の平均、列が全体の程度です</p>
      <div className="mi-tbl-scroll"><table className="mi-gt"><thead><tr><th>判定平均</th>{[1,2,3,4,5].map((degree) => <th key={degree}>程度({degree})</th>)}</tr></thead><tbody>{MITATE_AVERAGE_BANDS.map((row) => <tr key={row.label}><th scope="row">{row.label}</th>{[1,2,3,4,5].map((degree) => { const value = MITATE_GRADE_TABLE[row.label][degree - 1], hit = row.label === band && degree === state.degree; return <td key={degree} className={hit ? "mi-hit" : value === null ? "mi-na" : ""} aria-current={hit ? "true" : undefined}>{value === null ? "—" : value}</td>; })}</tr>)}</tbody></table></div>
      <div className={`dg-card ${rise(2).className}`} style={rise(2).style}><h3>これが意味すること</h3>{meaningLines(lookup).map((line) => <p key={line}>{line}</p>)}</div>
      <div className={`dg-card mi-screen-only ${rise(3).className}`} style={rise(3).style}><h3>数字で見る</h3><p>目安表の位置は保証ではありません。令和6年度の調査では、精神の障害で不支給になった事案のうち {rejectedPct}% が、目安表の位置より下の結論でした。診断書に生活の実態が載っているかで、同じ位置でも結論が分かれます。</p><p><Link className="dg-line" href="/suuji">→ 数字で見る障害年金</Link></p></div>
    </div></section>

    <section className="kz-box mi-result-section">
      <h2 className={`dg-h2 ${rise().className}`}>7項目に、こう答えました</h2>
      <p className="dg-note">行を押すと、その質問へ戻って選び直せます。</p>
      <div className="mi-answers">{[0, 1, 2].map(answerRow)}</div>
      <Fold title="のこりの4項目を見る"><div className="mi-answers">{[3, 4, 5, 6].map(answerRow)}</div></Fold>
      <Fold title={<h2>ガイドラインが、ほかに見るところ</h2>}>
        <p className="dg-note">当てはまるものがあれば押してください。ガイドラインの原文が出ます。点数にはしません。</p>
        <div className="mi-guide-list">
          {autoGuides.map((item) => <div key={item.id} className="mi-guide-row is-auto"><p className="mi-guide-q"><span className="mi-auto-tag">答えから自動で当たりました</span>{item.question}</p><GuideBlock item={item} /></div>)}
          {guides.map((item) => { const on = !!state.guide[item.id]; return <div key={item.id} className={`mi-guide-row ${on ? "is-on" : ""}`}><button type="button" className="mi-guide-btn" aria-pressed={on} onClick={() => onGuide(item.id, !on)}><span className="mi-guide-mark" aria-hidden="true" /><span>{item.question}</span></button>{on && <GuideBlock item={item} />}</div>; })}
        </div>
        {pressed.length > 0 && <p className="mi-note">押したことが、診断書と申立書に事実として書かれているかを確認してください。書かれていなければ、審査には届きません。</p>}
      </Fold>
      {avg !== null && unanswered > 0 && <p className="mi-note">答えなかった項目が {unanswered} つ。答えた {average.answered} 項目の平均で当てはめています。診断書では7項目すべてに記入されます。</p>}
      {avg !== null && isNearBoundary(avg) && <p className="mi-note">平均 {avg.toFixed(2)} は、表の行の区切り({nearestBoundary(avg).toFixed(1)}) に近い位置です。1項目の答えが1段階変わると、行が変わります。</p>}

      <div className="mi-result-actions no-print">
        <div className="dg-buttons">
          <button type="button" className="kz-button" onClick={() => window.print()}>主治医に見せる用に印刷する</button>
          <label className="mi-print-opt dg-check"><input type="checkbox" checked={withGrade} onChange={(e) => setWithGrade(e.target.checked)} />目安表の位置も載せる</label>
          <button type="button" className="kz-button kz-button-outline" onClick={() => setSaved(saveMitate(state))}>この結果を、この端末に残す</button>
        </div>
        <p className="dg-note dg-center">共用のパソコンでは押さないでください</p>
        {saved && <p className="dg-box" role="status">この端末に残しました</p>}
      </div>
    </section>

    <section className="kz-band mi-next-lines"><div className="kz-box dg-end">
      <h2 className={`kz-h2-plain ${rise().className}`}>もし申請するなら、次に</h2>
      <NextRows rows={[...links, ...visiblePlacements(cards).map(placementCard).map((c) => ({ href: c.href, title: c.title, note: c.blurb })), { href: "/columns/nichijo-seikatsu-7koumoku", title: "7項目は、こう書かれる" }, { href: "/columns/shindansho-tanomikata", title: "診断書の頼み方" }]} />
      <Fold className="mi-stack-end" title={<h2>出典</h2>}><p className="dg-src">{MITATE_SOURCE.name} 表1「障害等級の目安」/ 第3「総合評価」<br /><a href={MITATE_SOURCE.url}>{MITATE_SOURCE.url}</a><br />日本年金機構 診断書(精神の障害用)様式第120号の4 記載要領(単身で生活するとしたら可能かどうかで判断)</p></Fold>
      <p className="mi-note">このサイトが判定したものではなく、国が公表している表に当てはめた結果です。</p>
      {end}
    </div></section>
    <DoctorSheet state={state} hits={hits} grade={withGrade && lookup.kind === "found" ? lookup.grade : null} />
  </div>;
}

function meaningLines(lookup: ReturnType<typeof mitateLookup>): string[] {
  if (lookup.kind === "blank") return ["表に目安が無いのは、対象外という意味ではありません。", "7項目の答えと全体の程度の組み合わせが珍しい、ということです。", "申請するなら、医師に生活の実態を伝えて、診断書の記載を整えてもらうところからです。"];
  if (lookup.kind === "found" && ["1級", "2級", "1級又は2級"].includes(lookup.grade)) return ["国の表の上では、障害年金の対象になりうる位置です。", "次に必要なのは、初診日(その症状で最初に医師にかかった日)と、診断書を書いてもらえる医師です。", "初診日が国民年金でも厚生年金でも、1級・2級は対象です。"];
  if (lookup.kind === "found") return ["初診日に厚生年金に入っていたなら、3級があります。", "初診日が国民年金のときは3級が無いので、2級に当たるかどうかが分かれ目になります。", "分かれ目は、診断書に生活の実態がどれだけ書かれているかです。"];
  return ["7項目の回答と全体の程度を選ぶと、国の目安表に当てはめられます。"];
}

/* 主治医に見せる1枚。画面では出さず、印刷のときだけ A4 1枚に出す(app/globals.css の @media print)。
   載せるのは 7項目の正式文言・全体の程度・押した総合評価の項目(最大6)・出典。原文引用は載せない。 */
function DoctorSheet({ state, hits, grade }: { state: MitateState; hits: MitateGuideItem[]; grade: string | null }) {
  const today = new Date(), date = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日`;
  const degree = MITATE_DEGREE_CHOICES.find((c) => c.value === state.degree);
  return <section className="mi-doctor-sheet" aria-hidden="true">
    <h2>日常生活の状態(本人の記録)</h2>
    <p className="mi-ds-meta">{date} / 障害年金申請サポート /dougu/mitate で本人が答えたもの</p>
    <table className="mi-ds-table"><thead><tr><th>日常生活能力の判定</th><th>本人の答え</th></tr></thead><tbody>{MITATE_ABILITY_ITEMS.map((item) => { const value = state.ability[item.id]; return <tr key={item.id}><th scope="row">{item.label}</th><td>{value ? ABILITY_CHOICES.find((c) => c.value === value)?.formal : ""}</td></tr>; })}</tbody></table>
    <p className="mi-ds-line"><b>日常生活能力の程度</b> {degree ? degree.label : ""}</p>
    {hits.length > 0 && <div className="mi-ds-line"><b>ガイドラインの総合評価で、当てはまると本人が押した項目</b><ul>{hits.map((h) => <li key={h.id}>{h.question}</li>)}</ul></div>}
    {grade && <p className="mi-ds-line mi-ds-grade">国の目安表では「{grade}」の位置(本人の答えを当てはめたもの。等級の判定ではない)</p>}
    <p className="mi-ds-src">出典: 精神の障害に係る等級判定ガイドライン(平成28年9月)。判断の前提: 単身で生活するとしたら可能かどうか(診断書 記載要領)</p>
  </section>;
}

function GuideBlock({ item }: { item: MitateGuideItem }) { return <div className="mi-guide"><blockquote className="mi-quote">{item.quote}</blockquote><p className="mi-qsrc">{MITATE_SOURCE.name} {item.source}</p></div>; }
