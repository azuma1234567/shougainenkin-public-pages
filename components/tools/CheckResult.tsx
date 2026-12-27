"use client";

/* チェックの結果(2026-12-18 サイト刷新。design/site-2026-12/ の Result・Result_low・Result_stress.html)。
   - 目安をこえたとき: 赤い帯、「次の一歩」(気持ちから3つ)、見せられる一覧、動画
   - こえないとき    : 緑の線の枠、アプリと相談の案内。赤い帯・赤い枠・動画は出さない
   計算は lib/check.ts、点数の区切りは data/check/questions.ts、文は data/check/texts.ts。ここでは形だけを作る。 */
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { EndBox, Shield, rise } from "@/components/kz/Parts";
import VideoCard from "@/components/kz/VideoCard";
import CheckMeter from "@/components/tools/CheckMeter";
import CheckShare from "@/components/tools/CheckShare";
import RseResult from "@/components/tools/RseResult";
import { MEASURES, MEASURE_GUIDE, STRESS_CAUSE_RANGE, STRESS_ITEMS, STRESS_METER, UTSU_OPTIONAL_INDEX, type Band } from "@/data/check/questions";
import SosContacts from "@/components/SosContacts";
import { APP_CTA, FOLD, HUB, NEXT_CHECK, PAGES, RESULT } from "@/data/check/texts";
import { VIDEO_CARDS } from "@/data/videos";
import { bandOf, canShareResult, causeHigh, meterPercent, nextCheck, shownItems, stressOver, stressTotals, strongReactions, type CheckKind } from "@/lib/check";
import type { CheckLink } from "@/lib/check-track";
import { KIZUKI_PATH } from "@/lib/kizuki/app";

const NEXT_HREF: Record<string, string> = { soudan: "/soudan#soudan", jushin: "/tsuin", app: KIZUKI_PATH };
const TRUST_HREF = "/check#trust";

type ScoredKind = Exclude<CheckKind, "jikokouteikan">;

/* 段階の札の、うすい色(今の段階でないもの)。赤だけは、今の段階でもうすい色のまま(黒い字が読めるように) */
const PALE: Record<string, string> = { "#8CC79A": "#D6ECDB", "#CBD870": "#E8EFC4", "#F4BE4F": "#FBE3AE", "#EC8A3C": "#F8D2B4", "#C0392B": "#EDB8B1" };

type View = {
  over: { title: string; text: string } | null;
  /* 目安をこえないときの1行 */
  under: string;
  meter: { bands: Band[]; min: number; max: number; guide: number };
  total: number;
  band: Band;
  scoreLabel: string;
  less: string;
  more: string;
  note?: string;
  /* 見せられる一覧(カード)。1つも無いこともある */
  cards: ReactNode[];
};

export default function CheckResult({ kind, work, answers, onAgain }: { kind: CheckKind; work: boolean; answers: (number | undefined)[]; onAgain: () => void }) {
  /* 自己肯定感チェックは、目安の点が無いので、形のちがう結果を出す */
  if (kind === "jikokouteikan") return <RseResult answers={answers} onAgain={onAgain} />;
  return <ScoredResult kind={kind} work={work} answers={answers} onAgain={onAgain} />;
}

function ScoredResult({ kind, work, answers, onAgain }: { kind: ScoredKind; work: boolean; answers: (number | undefined)[]; onAgain: () => void }) {
  const view = kind === "stress" ? stressView(work, answers) : measureView(kind, answers);
  /* 結果のあとの「次はこれ」(lib/check.ts の nextCheck)。"stop" のときは、次のチェックを案内せず、相談先と SOS だけ */
  const q9 = kind === "utsu" ? answers[UTSU_OPTIONAL_INDEX] : undefined;
  const next = nextCheck(kind, { over: view.over !== null, total: view.total, q9 });
  const nextBox =
    next === "stop" ? (
      <div className="ck-noprint ck-stop"><SosContacts /></div>
    ) : next === "utsu" || next === "jikokouteikan" ? (
      <NextCheck to={next} />
    ) : null;
  const back = <p className="ck-back ck-noprint"><Link href="/check">{FOLD.back}</Link></p>;
  const about = PAGES[kind].resultAbout;
  const actions = (
    <div className={`ck-actions ck-noprint ${rise(3, true).className}`} style={rise(3, true).style}>
      <CheckShare
        kind={kind}
        band={canShareResult(kind, { total: view.total, q9 }) ? view.band.name : null}
        before={
          <button type="button" className="kz-button kz-button-outline" onClick={() => window.print()}>
            {RESULT.print}
          </button>
        }
      />
      <p className="kz-note">{RESULT.printNote}</p>
    </div>
  );
  const aboutBox = (
    <div className={`kz-trust ck-about ${rise(1, true).className}`} style={rise(1, true).style}>
      <Shield />
      <div>
        <b>{about.title}</b>
        <br />
        {about.text}
        <Link className="ck-noprint" href={TRUST_HREF}>{HUB.trustLink} →</Link>
      </div>
    </div>
  );
  const again = (
    <p className="ck-again ck-noprint">
      <button type="button" onClick={onAgain}>{RESULT.again}</button>
    </p>
  );
  const appLink = `check_result_${kind}` satisfies CheckLink;

  return (
    <div className="ck-result mv">
      <section>
        <div className="kz-box ck-result-top">
          <p className="ck-kicker">{RESULT.kicker[kind]}</p>
          <h1 tabIndex={-1} {...rise(0, true)}>{RESULT.title[kind]}</h1>
          <ScoreCard view={view} over={view.over !== null} stress={kind === "stress"} range={RESULT.range[kind]} />
          {view.over ? <OverBand {...view.over} /> : <UnderBand text={view.under} />}
        </div>
      </section>

      {view.over ? (
        <>
          <section className="ck-noprint">
            <div className="kz-box ck-next-box">
              <NextStep appLink={appLink} />
            </div>
          </section>
          <section className="kz-band">
            <div className="kz-box ck-show">
              {view.cards.length > 0 ? <h2 {...rise(0, true)}>{RESULT.listTitle}</h2> : null}
              {view.cards}
              {actions}
            </div>
          </section>
          <section>
            <div className="kz-box ck-after">
              <div className="ck-noprint"><VideoCard video={VIDEO_CARDS.result} now /></div>
              {nextBox}
              {aboutBox}
              {back}
              {again}
            </div>
          </section>
        </>
      ) : (
        <section>
          <div className="kz-box ck-low">
            {view.cards}
            <div className="ck-boxes ck-noprint">
              <EndBox title={APP_CTA.title} text={APP_CTA.text} href={KIZUKI_PATH} go={APP_CTA.more} checkLink={appLink} now />
              <EndBox title={RESULT.nextUnderTitle} text={RESULT.nextUnderText} href="/soudan#soudan" go={HUB.nextButton} i={2} now />
            </div>
            {nextBox}
            {actions}
            {aboutBox}
            {back}
            {again}
          </div>
        </section>
      )}
    </div>
  );
}

/* 「次はこれ」の枠。相談先(次の一歩、または相談の案内)の下に置く */
function NextCheck({ to }: { to: "utsu" | "jikokouteikan" }) {
  const text = NEXT_CHECK[to];
  const motion = rise(3, true);
  return (
    <div className={`kz-card ck-nextcheck ck-noprint ${motion.className}`} style={motion.style}>
      <p className="ck-nextcheck-label"><i className={`kz-dot kz-dot-${to}`} aria-hidden="true" />{text.label}</p>
      <h2 className="kz-h2-plain">{text.title}</h2>
      <p>{text.text}</p>
      <Link className="kz-button" href={PAGES[to].path}>{text.button}</Link>
    </div>
  );
}

/* ---------- メーターと点数 ---------- */
function ScoreCard({ view, over, stress, range }: { view: View; over: boolean; stress: boolean; range: string }) {
  const { bands, min, max, guide } = view.meter;
  const index = bands.indexOf(view.band);
  const motion = rise(1, true);
  return (
    <div className={`kz-card ck-score-card ${over ? "is-over" : ""} ${motion.className}`} style={motion.style}>
      <p className="ck-score-label">{view.scoreLabel}</p>
      <CheckMeter bands={bands} min={min} max={max} total={view.total} guide={guide} />
      <p className="ck-score">
        <b>{view.total}</b>
        <span className="ck-score-unit"> {RESULT.point}</span>
        <span className="ck-score-range">　{range}</span>
      </p>
      {stress ? (
        <p className="ck-step-text ck-step-stress">
          {splitAround(RESULT.stressLevel, "「{段階}」").map((part, i) => (i === 1 ? <em key={part}>{part.replace("{段階}", view.band.name)}</em> : part))}
        </p>
      ) : (
        <p className="ck-step-text">
          {RESULT.step[0].replace("{全部}", String(bands.length))}
          <em>{RESULT.step[1].replace("{番号}", String(index + 1)).replace("{段階}", view.band.name)}</em>
        </p>
      )}
      <div className="ck-steps" aria-hidden="true">
        {bands.map((b) => {
          const on = b === view.band;
          const pale = PALE[b.color] ?? b.color;
          return <span key={b.name} className={on ? "is-on" : undefined} style={{ background: on && b.color !== "#C0392B" ? b.color : pale }}>{b.name}</span>;
        })}
      </div>
      <div className="ck-step-ends" aria-hidden="true">
        <span>{view.less}</span>
        <span>{view.more}</span>
      </div>
      {view.note ? <p className="kz-note ck-score-note">{view.note}</p> : null}
    </div>
  );
}

/* 文の中の1か所(mark)だけを、色つきの字にするために3つに分ける。文は変えない */
function splitAround(text: string, mark: string): string[] {
  const at = text.indexOf(mark);
  return at < 0 ? [text] : [text.slice(0, at), mark, text.slice(at + mark.length)];
}

function OverBand({ title, text }: { title: string; text: string }) {
  const motion = rise(2, true);
  return (
    <div className={`ck-over ${motion.className}`} style={motion.style}>
      <svg width="30" height="30" viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r="18" fill="#ffffff" />
        <path d="M18 9 V20" stroke="var(--danger-strong)" strokeWidth="4" strokeLinecap="round" />
        <circle cx="18" cy="26.5" r="2.4" fill="var(--danger-strong)" />
      </svg>
      <div>
        <p className="ck-over-title">{title}</p>
        <p className="ck-over-text">{text}</p>
        <p className="ck-over-text ck-over-care">{RESULT.overCare}</p>
      </div>
    </div>
  );
}

function UnderBand({ text }: { text: string }) {
  const motion = rise(2, true);
  return (
    <div className={`ck-under ${motion.className}`} style={motion.style}>
      <svg width="30" height="30" viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r="18" fill="var(--primary)" />
        <path d="M10 18.5 L16 24 L26 12" fill="none" stroke="#ffffff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div>
        <p className="ck-under-title">{text}</p>
        <p className="ck-under-text">{RESULT.disclaimer}</p>
      </div>
    </div>
  );
}

/* ---------- 次の一歩(目安をこえたときだけ) ---------- */
function NextStep({ appLink }: { appLink: CheckLink }) {
  const box = rise(0, true);
  return (
    <div className={`ck-next ${box.className}`} style={box.style}>
      <p className="ck-next-label">{RESULT.nextLabel}</p>
      <h2>{RESULT.nextTitle}</h2>
      <p className="ck-next-text">{RESULT.nextText}</p>
      <div className="kz-stack">
        {RESULT.nextCards.map((card, i) => {
          const motion = rise(i + 2, true);
          return (
            <Link key={card.to} href={NEXT_HREF[card.to]} className={`ck-next-card ${motion.className}`} style={motion.style} data-check-link={card.to === "app" ? appLink : undefined}>
              <span>
                <small>{card.feel}</small>
                <b>{card.title}</b>
                <small>{card.text}</small>
              </span>
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <path d="M6 3 L12 9 L6 15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
          );
        })}
      </div>
      <p className="ck-doubt"><Link href="/soudan">{RESULT.doubtLink}</Link></p>
      <p className="ck-young"><Link href="/soudan#sos-young">{RESULT.youngLink}</Link></p>
    </div>
  );
}

/* ---------- うつ・不安 ---------- */
function measureView(kind: "utsu" | "fuan", answers: (number | undefined)[]): View {
  const m = MEASURES[kind];
  const total = answers.reduce<number>((t, a) => t + (a ?? 0), 0);
  const over = total >= MEASURE_GUIDE;
  /* 一覧に出す質問(アプリと同じ決まり。うつの9問目は出さない)。lib/check.ts の shownItems。 */
  const shown = shownItems(kind, answers);
  const motion = rise(1, true);
  return {
    over: over ? { title: RESULT.overTitle, text: RESULT.overText.replace("{質問票}", m.code).replace("{点}", String(total)) } : null,
    under: RESULT.underText,
    meter: { bands: m.bands, min: 0, max: m.max, guide: MEASURE_GUIDE },
    total,
    band: bandOf(m.bands, total),
    scoreLabel: RESULT.yourScore,
    less: RESULT.less.measure,
    more: RESULT.more.measure,
    note: kind === "utsu" && answers[UTSU_OPTIONAL_INDEX] === undefined ? RESULT.q9Skipped : undefined,
    cards: shown
      ? [
          <div key="list" className={`kz-card ck-data ${over ? "is-over" : ""} ${motion.className}`} style={motion.style}>
            <h3>{shown.level === 3 ? RESULT.nearly : RESULT.half}</h3>
            <ul className="ck-list">{shown.items.map((i) => <li key={i}>{m.items[i]}</li>)}</ul>
          </div>,
        ]
      : [],
  };
}

/* ---------- ストレス ---------- */
function stressView(work: boolean, answers: (number | undefined)[]): View {
  const values = answers.map((a) => a ?? 1);
  const totals = stressTotals(work, values);
  const over = stressOver(totals);
  const tone = over ? "is-over" : "";
  const reactionItems = STRESS_ITEMS.filter((item) => item.section === "b");
  const strong = strongReactions(work, values).map((i) => reactionItems[i].text);
  const cards: ReactNode[] = [];
  if (strong.length > 0) {
    const motion = rise(1, true);
    cards.push(
      <div key="strong" className={`kz-card ck-data ${tone} ${motion.className}`} style={motion.style}>
        <h3>{RESULT.strongTitle}</h3>
        <p className="ck-data-note">{RESULT.strongNote}</p>
        <ul className="ck-chips">{strong.map((t) => <li key={t}>{t}</li>)}</ul>
      </div>,
    );
  }
  if (totals.a !== null && totals.c !== null) {
    const motion = rise(2, true);
    cards.push(
      <div key="cause" className={`kz-card ck-data ${tone} ${motion.className}`} style={motion.style}>
        <h3>{RESULT.causeTitle}</h3>
        <div className="ck-causes">
          <CauseBar label={RESULT.load} score={totals.a} note={RESULT.loadHigh} />
          <CauseBar label={RESULT.support} score={totals.c} note={RESULT.supportLow} />
        </div>
      </div>,
    );
  }
  return {
    over: over ? { title: RESULT.stressOverTitle, text: over === "reaction" ? RESULT.stressOverReaction : RESULT.stressOverCause } : null,
    under: RESULT.stressUnder,
    meter: STRESS_METER,
    total: totals.b,
    band: bandOf(STRESS_METER.bands, totals.b),
    scoreLabel: RESULT.stressScore,
    less: RESULT.less.stress,
    more: RESULT.more.stress,
    cards,
  };
}

function CauseBar({ label, score, note }: { label: string; score: number; note: string }) {
  const { min, max } = STRESS_CAUSE_RANGE;
  const high = causeHigh(score);
  const aria = RESULT.barLabel.replace("{名前}", label).replace("{下}", String(min)).replace("{上}", String(max)).replace("{点数}", String(score));
  return (
    <div className={`ck-cause${high ? " is-high" : ""}`}>
      <div className="ck-cause-head">
        <b>{label}</b>
        <span>{score}{RESULT.point} / {max}{RESULT.point}</span>
      </div>
      <div className="ck-cause-bar" role="img" aria-label={aria}>
        <i style={{ width: `${Math.round(meterPercent(score, min, max))}%` } as CSSProperties} />
      </div>
      {high ? <p>{note}</p> : null}
    </div>
  );
}
