"use client";

/* セルフチェックの道具(ストレス・うつ・不安で共通)。
   文は data/check/texts.ts、質問は data/check/questions.ts、計算は lib/check.ts。
   答えは state の中だけに置く。送信も保存もしない(ページを閉じると消える)。 */
import { useMemo, useRef, useState } from "react";
import { MEASURES, MEASURE_CHOICES, MEASURE_STEM, STRESS_ITEMS, STRESS_SECTIONS, UTSU_OPTIONAL_INDEX } from "@/data/check/questions";
import { ContactList, MeasureResult, StressResult } from "@/components/tools/CheckResult";
import { trackCheckComplete } from "@/lib/check-track";
import { IMPAIR, RESULT, TOOL } from "@/data/check/texts";
import { type CheckKind } from "@/lib/check";

type Question = {
  id: string;
  text: string;
  who?: string;
  choices: { label: string; value: number }[];
  optional?: boolean;
  care?: boolean;
};
type Group = { name?: string; lead: string; questions: Question[] };

function buildGroups(kind: CheckKind, work: boolean): Group[] {
  if (kind !== "stress") {
    const m = MEASURES[kind];
    return [
      {
        lead: MEASURE_STEM,
        questions: m.items.map((text, i) => {
          const optional = kind === "utsu" && i === UTSU_OPTIONAL_INDEX;
          return { id: `${kind}-${i}`, text, choices: [...MEASURE_CHOICES], optional, care: optional };
        }),
      },
    ];
  }
  const sections = work ? (["a", "b", "c"] as const) : (["b"] as const);
  return sections.map((section) => ({
    name: STRESS_SECTIONS[section].name,
    lead: STRESS_SECTIONS[section].lead,
    questions: STRESS_ITEMS.map((item, i) => ({ item, i }))
      .filter(({ item }) => item.section === section)
      .map(({ item, i }) => ({
        id: `stress-${i}`,
        text: item.text,
        who: item.who,
        choices: STRESS_SECTIONS[section].choices.map((label, n) => ({ label, value: n + 1 })),
      })),
  }));
}

export default function CheckTool({ kind }: { kind: CheckKind }) {
  const isStress = kind === "stress";
  /* ストレスだけ、はじめに「仕事をしているか」を聞く。null は、まだ選んでいない。 */
  const [work, setWork] = useState<boolean | null>(isStress ? null : true);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [skipped, setSkipped] = useState<Record<string, boolean>>({});
  /* うつ・不安の、さいごの「生活への支障」の1問(0〜3)。点数には入れない。答えなくても結果は見られる */
  const [impair, setImpair] = useState<number | null>(null);
  const [shown, setShown] = useState(false);
  const [tried, setTried] = useState(false);
  const resultRef = useRef<HTMLElement>(null);

  const groups = useMemo(() => (work === null ? [] : buildGroups(kind, work)), [kind, work]);
  const questions = useMemo(() => groups.flatMap((g) => g.questions), [groups]);
  const isDone = (q: Question) => answers[q.id] !== undefined || (q.optional === true && skipped[q.id] === true);
  const missing = questions.filter((q) => !isDone(q));

  function choose(q: Question, value: number) {
    setAnswers((prev) => ({ ...prev, [q.id]: value }));
    setSkipped((prev) => ({ ...prev, [q.id]: false }));
    setShown(false);
  }
  function skip(q: Question) {
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[q.id];
      return next;
    });
    setSkipped((prev) => ({ ...prev, [q.id]: true }));
    setShown(false);
  }
  function chooseImpair(value: number) {
    setImpair(value);
    setShown(false);
  }
  function chooseWork(value: boolean) {
    setWork(value);
    setAnswers({});
    setSkipped({});
    setImpair(null);
    setShown(false);
    setTried(false);
  }
  function submit() {
    setTried(true);
    if (missing.length > 0) {
      document.getElementById(missing[0].id)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setShown(true);
    /* 計測は「どのチェックか」だけ。点数や答えは送らない(lib/check-track.ts) */
    trackCheckComplete(kind);
    /* 結果が描かれてから、そこへ動かす。 */
    requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }
  function reset() {
    setWork(isStress ? null : true);
    setAnswers({});
    setSkipped({});
    setImpair(null);
    setShown(false);
    setTried(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const numberOf = new Map(questions.map((q, i) => [q.id, i + 1]));

  return (
    <div className="ck-tool">
      <p className="ck-privacy ck-noprint">{TOOL.privacy}</p>

      {isStress ? (
        <fieldset className="ck-q ck-work ck-noprint">
          <legend>
            <span className="ck-q-text">{TOOL.workTitle}</span>
          </legend>
          <p className="ck-q-lead">{TOOL.workLead}</p>
          <div className="ck-choices ck-choices-2">
            {[
              { value: true, label: TOOL.workYes, note: TOOL.workYesNote },
              { value: false, label: TOOL.workNo, note: TOOL.workNoNote },
            ].map((o) => (
              <label key={o.label} className={work === o.value ? "is-on" : undefined}>
                <input type="radio" name="ck-work" checked={work === o.value} onChange={() => chooseWork(o.value)} />
                <span>
                  {o.label}
                  <small>{o.note}</small>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      {work !== null ? (
        <form
          className="ck-form ck-noprint"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          {groups.map((group) => (
            <section key={group.lead} className="ck-group">
              {group.name ? <h3>{group.name}</h3> : null}
              <p className="ck-group-lead">{group.lead}</p>
              {group.questions.map((q) => {
                const number = numberOf.get(q.id) ?? 0;
                const isMissing = tried && !isDone(q);
                return (
                  <fieldset key={q.id} id={q.id} className={`ck-q${isMissing ? " is-missing" : ""}`}>
                    <legend>
                      <span className="ck-q-no">{TOOL.questionLabel.replace("{番号}", String(number))}</span>
                      <span className="ck-q-text">{q.text}</span>
                      {q.who ? <span className="ck-q-who">{q.who}</span> : null}
                    </legend>
                    {q.care ? (
                      <div className="ck-care">
                        <p>
                          <b>{TOOL.careTitle}</b>
                          {TOOL.careText}
                        </p>
                        <ContactList />
                        <p className="ck-care-note">{TOOL.skipNote}</p>
                      </div>
                    ) : null}
                    <div className="ck-choices">
                      {q.choices.map((c) => (
                        <label key={c.label} className={answers[q.id] === c.value ? "is-on" : undefined}>
                          <input type="radio" name={q.id} checked={answers[q.id] === c.value} onChange={() => choose(q, c.value)} />
                          <span>{c.label}</span>
                        </label>
                      ))}
                      {q.optional ? (
                        <label className={`ck-skip${skipped[q.id] ? " is-on" : ""}`}>
                          <input type="radio" name={q.id} checked={skipped[q.id] === true} onChange={() => skip(q)} />
                          <span>{TOOL.skip}</span>
                        </label>
                      ) : null}
                    </div>
                  </fieldset>
                );
              })}
            </section>
          ))}
          {!isStress ? (
            <fieldset id={`${kind}-impair`} className="ck-q ck-impair-q">
              <legend>
                <span className="ck-q-no">{IMPAIR.lead}</span>
                <span className="ck-q-text">{IMPAIR.title}</span>
              </legend>
              <div className="ck-choices">
                {IMPAIR.choices.map((label, value) => (
                  <label key={label} className={impair === value ? "is-on" : undefined}>
                    <input type="radio" name={`${kind}-impair`} checked={impair === value} onChange={() => chooseImpair(value)} />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
              <p className="ck-q-lead">{IMPAIR.note}</p>
            </fieldset>
          ) : null}
          {tried && missing.length > 0 ? (
            <p className="ck-missing" role="alert">
              {TOOL.missing.replace("{数}", String(missing.length))}
            </p>
          ) : null}
          <button type="submit" className="ck-submit">
            {TOOL.submit}
          </button>
        </form>
      ) : null}

      {shown && work !== null ? (
        <section ref={resultRef} className="ck-result" aria-live="polite" aria-labelledby="ck-result-title">
          <h2 id="ck-result-title">{RESULT.title[kind]}</h2>
          {isStress ? (
            <StressResult work={work} answers={questions.map((q) => answers[q.id])} onReset={reset} />
          ) : (
            <MeasureResult kind={kind} answers={questions.map((q) => answers[q.id])} impair={impair} onReset={reset} />
          )}
        </section>
      ) : null}
    </div>
  );
}
