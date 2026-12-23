"use client";

/* セルフチェックの道具(ストレス・うつ・不安・自己肯定感で共通)。2026-12-18 サイト刷新(design/site-2026-12/Question.html)。
   文は data/check/texts.ts、質問は data/check/questions.ts、計算は lib/check.ts、結果は CheckResult.tsx。
   答えは state の中だけに置く。送信も保存もしない(ページを閉じると消える)。
   intro: 質問の上(題名と、質問票の枠)、after: 質問の下(点数の見かた・よくある質問など)。どちらも、結果が出ている間は出さない。 */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Motion from "@/components/kz/Motion";
import { rise } from "@/components/kz/Parts";
import CheckResult from "@/components/tools/CheckResult";
import { MEASURES, MEASURE_CHOICES, MEASURE_STEM, RSE_CHOICES, RSE_ITEMS, RSE_STEM, STRESS_ITEMS, STRESS_SECTIONS, UTSU_OPTIONAL_INDEX } from "@/data/check/questions";
import { CONTACTS, CONTACTS_YOUNG, CONTACTS_YOUNG_TITLE, TOOL } from "@/data/check/texts";
import type { CheckKind } from "@/lib/check";
import { trackCheckComplete } from "@/lib/check-track";

type Question = {
  id: string;
  text: string;
  who?: string;
  choices: { label: string; value: number }[];
  optional?: boolean;
};
type Group = { name?: string; lead: string; questions: Question[] };

function buildGroups(kind: CheckKind, work: boolean): Group[] {
  if (kind === "jikokouteikan") {
    return [{ lead: RSE_STEM, questions: RSE_ITEMS.map((text, i) => ({ id: `${kind}-${i}`, text, choices: [...RSE_CHOICES] })) }];
  }
  if (kind !== "stress") {
    const m = MEASURES[kind];
    return [
      {
        lead: MEASURE_STEM,
        questions: m.items.map((text, i) => ({ id: `${kind}-${i}`, text, choices: [...MEASURE_CHOICES], optional: kind === "utsu" && i === UTSU_OPTIONAL_INDEX })),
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

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const CARD = rise(0, true);

export default function CheckTool({ kind, intro, after }: { kind: CheckKind; intro: ReactNode; after: ReactNode }) {
  const isStress = kind === "stress";
  /* ストレスだけ、はじめに「仕事をしているか」を聞く。null は、まだ選んでいない。 */
  const [work, setWork] = useState<boolean | null>(isStress ? null : true);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [skipped, setSkipped] = useState<Record<string, boolean>>({});
  const [shown, setShown] = useState(false);
  const [tried, setTried] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const groups = useMemo(() => (work === null ? [] : buildGroups(kind, work)), [kind, work]);
  const questions = useMemo(() => groups.flatMap((g) => g.questions), [groups]);
  const isDone = (q: Question) => answers[q.id] !== undefined || (q.optional === true && skipped[q.id] === true);
  const missing = questions.filter((q) => !isDone(q));
  const answered = questions.filter((q) => answers[q.id] !== undefined).length;
  const done = questions.length - missing.length;

  /* 結果は、質問と入れかわりで、ページのいちばん上から出る。読み上げも結果の見出しから始まるようにする */
  useEffect(() => {
    if (!shown) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    resultRef.current?.querySelector("h1")?.focus({ preventScroll: true });
  }, [shown]);

  function choose(q: Question, value: number) {
    setAnswers((prev) => ({ ...prev, [q.id]: value }));
    setSkipped((prev) => ({ ...prev, [q.id]: false }));
  }
  function skip(q: Question) {
    setAnswers((prev) => {
      const next = { ...prev };
      delete next[q.id];
      return next;
    });
    setSkipped((prev) => ({ ...prev, [q.id]: true }));
  }
  function chooseWork(value: boolean) {
    setWork(value);
    setAnswers({});
    setSkipped({});
    setTried(false);
  }
  function submit() {
    setTried(true);
    if (missing.length > 0) {
      document.getElementById(missing[0].id)?.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "center" });
      return;
    }
    setShown(true);
    /* 計測は「どのチェックか」だけ。点数や答えは送らない(lib/check-track.ts) */
    trackCheckComplete(kind);
  }
  function reset() {
    setWork(isStress ? null : true);
    setAnswers({});
    setSkipped({});
    setShown(false);
    setTried(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  if (shown && work !== null) {
    return (
      <div ref={resultRef}>
        <CheckResult kind={kind} work={work} answers={questions.map((q) => answers[q.id])} onAgain={reset} />
        <Motion within=".ck-result" />
      </div>
    );
  }

  const numberOf = new Map(questions.map((q, i) => [q.id, i + 1]));
  const total = questions.length;
  const progressText = TOOL.progress.replace("{全部}", String(total)).replace("{答えた数}", String(answered));

  return (
    <div className="ck-tool">
      {intro}

      {isStress ? (
        <section>
          <div className="kz-box ck-work">
            <fieldset className={`ck-q ${CARD.className}`}>
              <legend>
                <span className="ck-q-text">{TOOL.workTitle}</span>
              </legend>
              <p className="ck-q-lead">{TOOL.workLead}</p>
              <div className="ck-choices">
                {[
                  { value: true, label: TOOL.workYes, note: TOOL.workYesNote },
                  { value: false, label: TOOL.workNo, note: TOOL.workNoNote },
                ].map((o) => (
                  <Choice key={o.label} name="ck-work" label={o.label} note={o.note} on={work === o.value} onChange={() => chooseWork(o.value)} />
                ))}
              </div>
            </fieldset>
          </div>
        </section>
      ) : null}
      <Motion within=".ck-page" />

      {work !== null ? (
        <form
          className="ck-ask"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          {/* 進み具合。画面の上に貼りつく */}
          <div className="ck-progress">
            <div className="ck-progress-inner">
              <div className="ck-progress-text">
                <span>{progressText}</span>
                <span>{TOOL.remaining.replace("{残り}", String(missing.length))}</span>
              </div>
              <div className="ck-progress-bar" role="progressbar" aria-label={TOOL.progressLabel} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
                <i style={{ "--done": done / total } as CSSProperties} />
              </div>
            </div>
          </div>

          <div className="kz-box ck-questions">
            {groups.map((group) => (
              <section key={group.lead} className="ck-group">
                {group.name ? <h2>{group.name}</h2> : null}
                <p className="ck-group-lead">{group.lead}</p>
                <div className="ck-cards">
                  {group.questions.map((q, n) => (
                    <fieldset key={q.id} id={q.id} className={`ck-q ${CARD.className}`} style={rise(n < 3 ? n : 0, true).style} data-missing={tried && !isDone(q) ? "" : undefined}>
                      <legend>
                        <span className="ck-q-no">{TOOL.questionLabel.replace("{全部}", String(total)).replace("{番号}", String(numberOf.get(q.id) ?? 0))}</span>
                        <span className="ck-q-text">{q.text}</span>
                        {q.who ? <span className="ck-q-who">{q.who}</span> : null}
                      </legend>
                      <div className="ck-choices">
                        {q.choices.map((c) => (
                          <Choice key={c.label} name={q.id} label={c.label} on={answers[q.id] === c.value} onChange={() => choose(q, c.value)} />
                        ))}
                      </div>
                      {q.optional ? <Care name={q.id} skipped={skipped[q.id] === true} onSkip={() => skip(q)} strong={(answers[q.id] ?? 0) > 0} /> : null}
                    </fieldset>
                  ))}
                </div>
              </section>
            ))}
            {tried && missing.length > 0 ? (
              <p className="ck-missing" role="alert">
                {TOOL.missing.replace("{数}", String(missing.length))}
              </p>
            ) : null}
            <button type="submit" className={`kz-button ck-submit ${CARD.className}`}>
              {TOOL.submit}
            </button>
            <p className="ck-privacy">{TOOL.privacy[0]}<br />{TOOL.privacy[1]}</p>
          </div>
          {/* ストレスは、仕事の質問に答えてから質問が出るので、そのあとで見はじめる */}
          {isStress ? <Motion key={String(work)} within=".ck-ask" /> : null}
        </form>
      ) : null}

      {after}
    </div>
  );
}

/* 答えのボタン(高さ 56・2列)。中身はラジオボタンなので、キーボードでも選べる */
function Choice({ name, label, note, on, onChange }: { name: string; label: string; note?: string; on: boolean; onChange: () => void }) {
  return (
    <label className={on ? "is-on" : undefined}>
      <input type="radio" name={name} checked={on} onChange={onChange} />
      <span>
        {on ? <Check /> : null}
        <span>
          {label}
          {note ? <small>{note}</small> : null}
        </span>
      </span>
    </label>
  );
}

function Check() {
  return (
    <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true">
      <path d="M3.5 9.5 L7.5 13 L14.5 5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* うつの9問目の下の枠。「答えずに進む」(答えの4つと同じ組の、5つめの選び方)と、相談の窓口。
   窓口は、言葉を押すとその場で開く(ほかのページへ移ると、答えが消えるため)。1点以上の答えを選んだときは、押さなくても開く(strong)。 */
function Care({ name, skipped, onSkip, strong }: { name: string; skipped: boolean; onSkip: () => void; strong: boolean }) {
  const [open, setOpen] = useState(false);
  const show = open || strong;
  return (
    <div className="ck-care">
      <p>
        {TOOL.skipNote}
        <label className={`ck-skip${skipped ? " is-on" : ""}`}>
          <input type="radio" name={name} checked={skipped} onChange={onSkip} />
          <span>{skipped ? <Check /> : null}{TOOL.skip}</span>
        </label>
      </p>
      <p>
        {TOOL.careBefore}
        <button type="button" className="ck-care-link" aria-expanded={show} onClick={() => setOpen(!show)}>{TOOL.careLink}</button>
        {TOOL.careAfter}
      </p>
      {show ? (
        <div className="ck-care-open">
          <p><b>{TOOL.careTitle}</b><br />{TOOL.careText}</p>
          <Contacts list={CONTACTS} />
          <p className="ck-young-title">{CONTACTS_YOUNG_TITLE}</p>
          <Contacts list={CONTACTS_YOUNG} />
        </div>
      ) : null}
    </div>
  );
}

function Contacts({ list }: { list: { name: string; tel: string; note: string }[] }) {
  return (
    <ul className="sos-list">
      {list.map((c) => (
        <li key={c.tel}>
          <a href={`tel:${c.tel.replaceAll("-", "")}`}>
            <b>{c.name}</b>
            <span className="sos-tel">{c.tel}</span>
            <span className="sos-note">{c.note}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
