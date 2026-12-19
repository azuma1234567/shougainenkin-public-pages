"use client";
/* /dougu/shorui。画面は design/site-2026-12/Shorui.html(2026-12-19 段階E-2)。
   書類は最初から出し、質問・持ち物・窓口で聞くことは折りたたむ(紙には全部出る)。
   分岐は data/shorui.ts の when(モックのまま)。文書料の金額と待ち日数は書かない。
   入力はサーバーへ送らず、この端末のチェック状態だけを localStorage に置く。 */
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Fold, rise } from "@/components/kz/Parts";
import { FoldTitle } from "@/components/tools/ToolPage";
import {
  SHORUI_ASK, SHORUI_MOCHIMONO, SHORUI_QUESTIONS, emptyShoruiAnswers,
  type ShoruiAnswers, type ShoruiDoc,
} from "@/data/shorui";
import {
  clearShoruiChecks, feeText, loadShoruiChecks, saveShoruiChecks, seikyuushoForms,
  shindanshoForms, shoruiDocs, shoruiSections, showKokuminHaiguNote, showSokyuuNote, waitText,
} from "@/lib/shorui";

/* children = page.tsx の静的な本文(折りたたみと出典) */
export default function ShoruiTool({ children }: { children?: ReactNode }) {
  const [s, setS] = useState<ShoruiAnswers>(emptyShoruiAnswers);
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [shared, setShared] = useState(false);
  const [saveNote, setSaveNote] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => { setChecks(loadShoruiChecks()); }, []);
  useEffect(() => {
    if (shared) return;
    const t = setTimeout(() => { setSaveNote(saveShoruiChecks(checks) ? "" : "この端末に保存できませんでした。チェックは画面の中だけで動きます。"); }, 300);
    return () => clearTimeout(t);
  }, [checks, shared]);

  const pick = (id: keyof ShoruiAnswers, v: string, multi?: boolean) => setS((prev) => {
    if (!multi) return { ...prev, [id]: prev[id] === v ? undefined : v };
    const cur = prev.kazoku;
    /* 「どちらもいない」と他は同時に選べない(モックのまま) */
    if (v === "nashi") return { ...prev, kazoku: cur.includes("nashi") ? [] : ["nashi"] };
    const rest = cur.filter((x) => x !== "nashi");
    return { ...prev, kazoku: rest.includes(v) ? rest.filter((x) => x !== v) : [...rest, v] };
  });

  const docs = shoruiDocs(s);
  const sections = shoruiSections(docs);
  const forms = shindanshoForms(s);
  const seikyuusho = seikyuushoForms(s);
  const toggle = (key: string) => setChecks((c) => ({ ...c, [key]: !c[key] }));

  const gathered = docs.filter((d) => checks[`c-${d.id}`]).length;

  return (
    <>
      {/* 共通の6件は最初から出す。質問に答えるたびに行が増える(指示書 A-2)。 */}
      <section className="sr-card" aria-labelledby="sr-docs" data-yougo-skip>
        <h2 id="sr-docs" className={`dg-h2 ${rise(1, true).className}`}>そろえる書類</h2>
        {saveNote && <p className="dg-alert no-print" role="status">{saveNote}</p>}
        <div className="sr-progress no-print">
          <p><span>集め終わったもの</span><b>{gathered} / {docs.length}</b></p>
          <div aria-hidden="true"><i style={{ width: `${(gathered / docs.length) * 100}%` }} /></div>
        </div>

        {sections.map(({ sec, docs: list }) => (
          <div key={sec}>
            <p className="sr-sec">{sec}</p>
            {list.map((d) => (
              <DocRow key={d.id} d={d} checked={!!checks[`c-${d.id}`]} onToggle={() => toggle(`c-${d.id}`)}
                extra={d.id === "seikyuusho" ? seikyuusho : d.id === "shindansho" ? forms : []}
                hint={d.id === "shindansho" && forms.length === 0 ? "種類を選ぶと様式が決まります" : ""} />
            ))}
          </div>
        ))}

        {showKokuminHaiguNote(s) && (
          <p className="dg-box"><b>配偶者の加算はつきません。</b>配偶者の加算があるのは障害厚生年金の1級・2級だけです。障害基礎年金にあるのは子の加算です。ただし窓口で書類を求められる場合があります。</p>
        )}
        {showSokyuuNote(s) && (
          <p className="dg-box"><strong>診断書が2通になります。</strong>障害認定日ころのものと、現在のもの。当時の病院にカルテが残っているかを、先に電話で確かめてください。障害認定日から1年たっていない場合は、1通で足りることがあります。年金事務所で確認してください。</p>
        )}

        <p className="dg-box">
          <b>これで全部とは限りません。</b>制度は変わりますし、事情によって窓口で追加を求められることがあります。<b>最後は年金事務所で確認してください。</b>
        </p>
      </section>

      <div className="dg-folds" data-yougo-skip>
        <Fold className="no-print" title={<FoldTitle id="sr-q">自分の場合に足すもの</FoldTitle>} note="答えると、要る書類だけが足されます">
          {SHORUI_QUESTIONS.map((q) => (
            <div className="sr-q" key={q.id}>
              <p className="dg-q" id={`sr-q-${q.id}`}>{q.t}</p>
              <div className={`dg-choices${q.o.some(([, label]) => label.length > 12) ? " is-1" : ""}`} role="group" aria-labelledby={`sr-q-${q.id}`}>
                {q.o.map(([v, label]) => {
                  const on = q.multi ? s.kazoku.includes(v) : s[q.id] === v;
                  return <button type="button" className="dg-choice" key={v} aria-pressed={on} onClick={() => pick(q.id, v, q.multi)}>{label}</button>;
                })}
              </div>
            </div>
          ))}
          <p className="dg-center"><button type="button" className="dg-link" onClick={() => setS(emptyShoruiAnswers())}>答えを消す</button></p>
        </Fold>

        <Fold title={<FoldTitle id="sr-mochi">年金事務所へ行く日の持ち物</FoldTitle>}>
          {SHORUI_MOCHIMONO.map((m, i) => (
            <label className="sr-doc" key={m}>
              <input type="checkbox" checked={!!checks[`m-${i}`]} onChange={() => toggle(`m-${i}`)} />
              <span className="sr-box" aria-hidden="true" />
              <span className="sr-b"><span className="sr-n sr-plain">{m}</span></span>
            </label>
          ))}
        </Fold>

        <Fold title={<FoldTitle id="sr-ask">窓口で聞くこと</FoldTitle>}>
          <ul className="sr-ask dg-list">
            {SHORUI_ASK.map((a) => <li key={a.text}>{a.strong ? <b>{a.text}</b> : a.text}</li>)}
          </ul>
        </Fold>

        <Fold className="no-print" title="保存について">
          <p><strong>チェックはこの端末に保存されます。</strong>集め終わったものに印をつけながら進めてください。</p>
          <div className="dg-buttons">
            <button type="button" className="dg-choice" aria-pressed={shared}
              onClick={() => { const next = !shared; setShared(next); if (next) { clearShoruiChecks(); setSaveNote(""); } }}>
              共用のパソコンを使っています(この端末に保存しない)
            </button>
            {!confirmClear
              ? <button type="button" className="kz-button kz-button-outline" onClick={() => setConfirmClear(true)}>この端末から消す</button>
              : <p className="sr-confirm"><span>チェックを消しますか。</span>
                  <button type="button" className="dg-link" onClick={() => { clearShoruiChecks(); setChecks({}); setConfirmClear(false); }}>消す</button><span aria-hidden="true">／</span>
                  <button type="button" className="dg-link" onClick={() => setConfirmClear(false)}>やめる</button>
                </p>}
          </div>
        </Fold>
      </div>

      <div className="dg-buttons no-print">
        <button type="button" className="kz-button kz-button-outline" onClick={() => window.print()}>この1枚を印刷する</button>
      </div>
      <div className="no-print">{children}</div>
    </>
  );
}

function DocRow({ d, checked, onToggle, extra, hint }: { d: ShoruiDoc; checked: boolean; onToggle: () => void; extra: { name: string; url: string }[]; hint: string }) {
  const meta = [d.where, feeText(d.fee), waitText(d.wait)].filter(Boolean);
  /* always でない行は、回答で足された行(指示書 A-4)。 */
  const added = !d.always;
  return (
    <div className={added ? "sr-doc sr-added" : "sr-doc"}>
      <input type="checkbox" id={`c-${d.id}`} checked={checked} onChange={onToggle} aria-label={`${d.n} をそろえた`} />
      <span className="sr-box" aria-hidden="true" />
      <div className="sr-b">
        <label className="sr-n" htmlFor={`c-${d.id}`}>
          {d.n}
          {added && <span className="sr-mine">自分の場合</span>}
          {d.why && <span className="sr-why">{d.why}</span>}
        </label>
        <span className="sr-links no-print">
          {d.url && !extra.length && <a href={d.url} rel="noreferrer">様式(機構)</a>}
          {d.tool && <Link href={d.tool[1]} prefetch={false}>{d.tool[0]}</Link>}
        </span>
        {meta.length > 0 && <p className="sr-meta">{meta.map((m) => <span key={m}>{m}</span>)}</p>}
        {hint && <p className="sr-hint">{hint}</p>}
        {d.stuck && <p className="sr-stuck">{d.stuck}</p>}
        {extra.length > 0 && (
          <p className="sr-forms">
            {extra.map((f) => (
              <span key={f.url}>
                {f.name}
                <a className="no-print" href={f.url} rel="noreferrer">様式(機構)</a>
              </span>
            ))}
          </p>
        )}
      </div>
    </div>
  );
}
