"use client";

/* セルフチェックの道具(ストレス・うつ・不安で共通)。
   文は data/check/texts.ts、質問は data/check/questions.ts、計算は lib/check.ts。
   答えは state の中だけに置く。送信も保存もしない(ページを閉じると消える)。 */
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import {
  MEASURES,
  MEASURE_CHOICES,
  MEASURE_GUIDE,
  MEASURE_STEM,
  STRESS_CAUSE_RANGE,
  STRESS_ITEMS,
  STRESS_METER,
  STRESS_SECTIONS,
  UTSU_OPTIONAL_INDEX,
  type Band,
} from "@/data/check/questions";
import YouTubeLite from "@/components/YouTubeLite";
import CheckShare from "@/components/tools/CheckShare";
import { trackCheckComplete, type CheckLink } from "@/lib/check-track";
import { PAGE_VIDEOS } from "@/data/videos";
import { APP_CTA, CONTACTS, CONTACTS_TITLE, CONTACTS_YOUNG, CONTACTS_YOUNG_TITLE, PAGES, RESULT, TOOL } from "@/data/check/texts";
import {
  CHECK_KINDS,
  bandOf,
  causeHigh,
  meterPercent,
  shownItems,
  stressOver,
  stressTotals,
  strongReactions,
  type CheckKind,
} from "@/lib/check";
import { KIZUKI_APP, KIZUKI_PATH } from "@/lib/kizuki/app";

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

function Contacts({ list }: { list: { name: string; tel: string; note: string }[] }) {
  return (
    <ul className="ck-contacts">
      {list.map((c) => (
        <li key={c.tel}>
          <a href={`tel:${c.tel.replaceAll("-", "")}`}>
            <b>{c.name}</b>
            <span className="ck-tel">{c.tel}</span>
            <span className="ck-contact-note">{c.note}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/* 相談先(4つ)と、そのすぐ下に18歳までの方の相談先(2つ)。アプリの SOS の画面と同じ並び。 */
function ContactList() {
  return (
    <>
      <Contacts list={CONTACTS} />
      <div className="ck-young-group">
        <p className="ck-young">{CONTACTS_YOUNG_TITLE}</p>
        <Contacts list={CONTACTS_YOUNG} />
      </div>
    </>
  );
}

function Meter({ bands, min, max, total, guide, less, more }: { bands: Band[]; min: number; max: number; total: number; guide: number; less: string; more: string }) {
  const span = max - min;
  return (
    <div className="ck-meter" aria-hidden="true">
      <div className="ck-meter-you" style={{ left: `${meterPercent(total, min, max)}%` }}>
        <span>{RESULT.you}</span>
      </div>
      <div className="ck-meter-bar">
        {bands.map((b, i) => {
          /* 区切りの幅。となりの区切りとの境目を、点と点のまん中に置く。 */
          const from = i === 0 ? min : b.min - 0.5;
          const to = i === bands.length - 1 ? max : b.max + 0.5;
          return <span key={b.name} style={{ width: `${((to - from) / span) * 100}%`, background: b.color }} />;
        })}
        <i className="ck-meter-guide" style={{ left: `${meterPercent(guide - 0.5, min, max)}%` }} />
      </div>
      <div className="ck-meter-ends">
        <span>{less}</span>
        <span>{RESULT.guide.replace("{点}", String(guide))}</span>
        <span>{more}</span>
      </div>
    </div>
  );
}

function CauseBar({ label, score, note }: { label: string; score: number; note?: string }) {
  const { min, max } = STRESS_CAUSE_RANGE;
  return (
    <div className="ck-cause">
      <div className="ck-cause-head">
        <span>{label}</span>
        <b>
          {score}
          {RESULT.point}
        </b>
      </div>
      <div className="ck-cause-bar" aria-hidden="true">
        <span style={{ width: `${meterPercent(score, min, max)}%` }} />
      </div>
      {note ? <p>{note}</p> : null}
    </div>
  );
}

export default function CheckTool({ kind }: { kind: CheckKind }) {
  const isStress = kind === "stress";
  /* ストレスだけ、はじめに「仕事をしているか」を聞く。null は、まだ選んでいない。 */
  const [work, setWork] = useState<boolean | null>(isStress ? null : true);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [skipped, setSkipped] = useState<Record<string, boolean>>({});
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
  function chooseWork(value: boolean) {
    setWork(value);
    setAnswers({});
    setSkipped({});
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
          {isStress ? <StressResult work={work} answers={questions.map((q) => answers[q.id])} /> : <MeasureResult kind={kind} answers={questions.map((q) => answers[q.id])} />}
          <p className="ck-disclaimer">{RESULT.disclaimer}</p>

          <div className="ck-actions ck-noprint">
            <button type="button" className="ck-print" onClick={() => window.print()}>
              {RESULT.print}
            </button>
            <p>{RESULT.printNote}</p>
            <CheckShare kind={kind} />
          </div>

          <div className="ck-app ck-noprint">
            <h3>{APP_CTA.title}</h3>
            <p>{APP_CTA.text}</p>
            <a className="ck-app-button" href={KIZUKI_APP.checkStoreUrl} rel="noopener">
              {APP_CTA.button}
            </a>
            <p className="ck-app-more">
              <Link href={KIZUKI_PATH} data-check-link={`check_result_${kind}` satisfies CheckLink}>{APP_CTA.more}</Link>
            </p>
          </div>

          <div className="ck-more ck-noprint">
            <h3>{RESULT.moreTitle}</h3>
            <ul>
              {CHECK_KINDS.filter((k) => k !== kind).map((k) => (
                <li key={k}>
                  <Link href={PAGES[k].path}>
                    <b>{PAGES[k].cardName}</b>
                    <span>{PAGES[k].time}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <button type="button" className="ck-reset" onClick={reset}>
              {TOOL.reset}
            </button>
          </div>
        </section>
      ) : null}
    </div>
  );
}

function NextStep({ over }: { over: boolean }) {
  return (
    <div className={`ck-next${over ? " is-over" : ""}`}>
      <h3>{over ? RESULT.nextOverTitle : RESULT.nextUnderTitle}</h3>
      <p>{over ? RESULT.nextOverText : RESULT.nextUnderText}</p>
      <ul>
        {RESULT.consultLinks.map((l) => (
          <li key={l.url}>
            <a href={l.url} rel="noopener">
              {l.label}
            </a>
          </li>
        ))}
      </ul>
      {over ? (
        <>
          <h4>{CONTACTS_TITLE}</h4>
          <ContactList />
        </>
      ) : null}
      {/* 運営者の動画(data/videos.ts)。印刷には出さない */}
      {PAGE_VIDEOS.checkConsult.map((video) => (
        <div key={video.id} className="yt-single ck-noprint">
          <YouTubeLite id={video.id} title={video.title} thumb={video.thumb} />
        </div>
      ))}
    </div>
  );
}

function MeasureResult({ kind, answers }: { kind: "utsu" | "fuan"; answers: (number | undefined)[] }) {
  const m = MEASURES[kind];
  const total = answers.reduce<number>((t, a) => t + (a ?? 0), 0);
  const band = bandOf(m.bands, total);
  const over = total >= MEASURE_GUIDE;
  const q9Skipped = kind === "utsu" && answers[UTSU_OPTIONAL_INDEX] === undefined;
  /* 一覧に出す質問(アプリと同じ決まり。うつの9問目は出さない)。lib/check.ts の shownItems。 */
  const shown = shownItems(kind, answers);
  return (
    <>
      <p className="ck-score">
        <span>{RESULT.yourScore}</span>
        <b>{total}</b>
        <span>
          {RESULT.point} / {m.max}
          {RESULT.point}
        </span>
        <em style={{ borderColor: band.color }}>{band.name}</em>
      </p>
      <Meter bands={m.bands} min={0} max={m.max} total={total} guide={MEASURE_GUIDE} less={RESULT.less.measure} more={RESULT.more.measure} />
      {q9Skipped ? <p className="ck-note">{RESULT.q9Skipped}</p> : null}
      {over ? (
        <div className="ck-over">
          <b>{RESULT.overTitle}</b>
          <p>{RESULT.overText.replace("{質問票}", m.code).replace("{点}", String(total))}</p>
        </div>
      ) : (
        <p className="ck-under">{RESULT.underText}</p>
      )}
      {shown ? (
        <div className="ck-list">
          <h3>{shown.level === 3 ? RESULT.nearly : RESULT.half}</h3>
          <ul>{shown.items.map((i) => <li key={i}>{m.items[i]}</li>)}</ul>
        </div>
      ) : null}
      {shown ? <p className="ck-note">{RESULT.tellNote}</p> : null}
      <NextStep over={over} />
    </>
  );
}

function StressResult({ work, answers }: { work: boolean; answers: (number | undefined)[] }) {
  const values = answers.map((a) => a ?? 1);
  const totals = stressTotals(work, values);
  const over = stressOver(totals);
  const band = bandOf(STRESS_METER.bands, totals.b);
  const reactionItems = STRESS_ITEMS.filter((item) => item.section === "b");
  const strong = strongReactions(work, values).map((i) => reactionItems[i].text);
  return (
    <>
      <p className="ck-score">
        <span>{RESULT.yourScore}</span>
        <b>{totals.b}</b>
        <span>
          {RESULT.point} / {STRESS_METER.max}
          {RESULT.point}
        </span>
        <em style={{ borderColor: band.color }}>{band.name}</em>
      </p>
      <Meter bands={STRESS_METER.bands} min={STRESS_METER.min} max={STRESS_METER.max} total={totals.b} guide={STRESS_METER.guide} less={RESULT.less.stress} more={RESULT.more.stress} />
      <p className="ck-note">{RESULT.stressLevel.replace("{段階}", band.name)}</p>
      {over ? (
        <div className="ck-over">
          <b>{RESULT.stressOverTitle}</b>
          <p>{over === "reaction" ? RESULT.stressOverReaction : RESULT.stressOverCause}</p>
        </div>
      ) : (
        <p className="ck-under">{RESULT.stressUnder}</p>
      )}
      {strong.length > 0 ? (
        <div className="ck-list">
          <h3>{RESULT.strongTitle}</h3>
          <ul>{strong.map((t) => <li key={t}>{t}</li>)}</ul>
          <p className="ck-note">{RESULT.strongNote}</p>
        </div>
      ) : null}
      {totals.a !== null && totals.c !== null ? (
        <div className="ck-list">
          <h3>{RESULT.causeTitle}</h3>
          <CauseBar label={RESULT.load} score={totals.a} note={causeHigh(totals.a) ? RESULT.loadHigh : undefined} />
          <CauseBar label={RESULT.support} score={totals.c} note={causeHigh(totals.c) ? RESULT.supportLow : undefined} />
        </div>
      ) : null}
      <NextStep over={over !== null} />
    </>
  );
}
