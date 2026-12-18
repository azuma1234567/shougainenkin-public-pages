"use client";

/* セルフチェックの結果(アプリの版 1.0.3 の結果の画面と同じ形)。
   見た目の数字(色・大きさ・すきま・角の丸み・動き)は、kokoro-care の design/1.0.3 の下書き
   (VResult・GResult・SResult)のまま。メーターの計算は、アプリの src/components/gauge.tsx と同じ。
   文は data/check/texts.ts(アプリの文を写したもの)。点数・答えは、どこにも送らない。 */
import Link from "next/link";
import type { ReactNode } from "react";
import YouTubeLite from "@/components/YouTubeLite";
import CheckShare from "@/components/tools/CheckShare";
import { MEASURES, MEASURE_GUIDE, STRESS_CAUSE_RANGE, STRESS_ITEMS, STRESS_METER, UTSU_OPTIONAL_INDEX, type Band } from "@/data/check/questions";
import { APP_CTA, CONTACTS, CONTACTS_TITLE, CONTACTS_YOUNG, CONTACTS_YOUNG_TITLE, IMPAIR, PAGES, RESULT, TOOL } from "@/data/check/texts";
import { PAGE_VIDEOS } from "@/data/videos";
import { CHECK_KINDS, bandOf, causeHigh, shownItems, stressOver, stressTotals, strongReactions, type CheckKind } from "@/lib/check";
import type { CheckLink } from "@/lib/check-track";
import { KIZUKI_APP, KIZUKI_PATH } from "@/lib/kizuki/app";

/* ---------- 半円のメーター(アプリの gauge.tsx・下書きの <svg> と同じ数字) ---------- */
const CX = 171;
const CY = 160;
const R = 128;
const BAND = 30;
const f1 = (n: number) => n.toFixed(1);

type GaugeBand = { to: number; color: string };

/* 区切りの並びから、メーターの帯の終わり(次の区切りのはじまり。最後は満点)を作る。
   アプリの BAND_ENDS(うつ 5・10・15・20・27、不安 5・10・15・21)と STRESS_METER.bands(23・31・44)と同じになる。 */
function gaugeBands(bands: Band[], max: number): GaugeBand[] {
  return bands.map((b, i) => ({
    to: i < bands.length - 1 ? bands[i + 1].min : max,
    color: b.color,
  }));
}

function pointAt(ratio: number, r: number) {
  const angle = Math.PI * (1 - ratio);
  return { x: CX + r * Math.cos(angle), y: CY - r * Math.sin(angle) };
}

function Gauge({
  min,
  max,
  score,
  bands,
  guide,
  gap = 0.15,
  bandDelay = 140,
  labelRadius = 169,
}: {
  min: number;
  max: number;
  score: number;
  bands: GaugeBand[];
  guide: { at: number; label: string };
  gap?: number;
  bandDelay?: number;
  labelRadius?: number;
}) {
  const ratioOf = (value: number) => Math.min(Math.max((value - min) / (max - min), 0), 1);
  const angle = ratioOf(score) * 180 - 90;
  const g = ratioOf(guide.at);
  const inner = pointAt(g, R - 19);
  const outer = pointAt(g, R + 25);
  const label = pointAt(g, labelRadius);
  return (
    <div className="ck-gauge-slot">
      <svg className="ck-gauge" viewBox="0 -22 342 218" aria-hidden="true" focusable="false">
        {bands.map((band, i) => {
          const from = pointAt(ratioOf(i === 0 ? min : bands[i - 1].to + gap), R);
          const to = pointAt(ratioOf(i === bands.length - 1 ? max : band.to - gap), R);
          return (
            <path
              key={band.to}
              className="ck-a-in"
              style={{ animationDelay: `${(150 + i * bandDelay) / 1000}s` }}
              d={`M${f1(from.x)} ${f1(from.y)} A${R} ${R} 0 0 1 ${f1(to.x)} ${f1(to.y)}`}
              fill="none"
              stroke={band.color}
              strokeWidth={BAND}
            />
          );
        })}
        <line x1={f1(inner.x)} y1={f1(inner.y)} x2={f1(outer.x)} y2={f1(outer.y)} stroke="#A32A1D" strokeWidth={3} strokeDasharray="5 4" />
        <text x={f1(label.x)} y={f1(label.y)} textAnchor="middle" fontSize={12} fontWeight={700} fill="#A32A1D">
          {guide.label}
        </text>
        <g className="ck-needle" style={{ transform: `rotate(${f1(angle)}deg)` }}>
          <path d="M164 160 L171 53.0 L178 160 Z" fill="#3B2E27" />
        </g>
        <circle cx={CX} cy={CY} r={11} fill="#3B2E27" />
        <text x={CX - R} y={186} textAnchor="middle" fontSize={12} fill="#6E5B50">
          {min}
        </text>
        <text x={CX + R} y={186} textAnchor="middle" fontSize={12} fill="#6E5B50">
          {max}
        </text>
      </svg>
    </div>
  );
}

/* メーターと点数の枠(アプリの MeterCard)。 */
function MeterCard({
  label,
  gauge,
  over,
  line,
  steps,
  ends,
}: {
  label: string;
  gauge: Parameters<typeof Gauge>[0];
  over: boolean;
  line: ReactNode;
  steps?: { names: Band[]; current: number };
  ends: [string, string];
}) {
  return (
    <div className="ck-rcard ck-meter-card">
      <div className="ck-meter-label">{label}</div>
      <Gauge {...gauge} />
      <div className="ck-bigscore" aria-label={`${gauge.score}点、${gauge.max}点満点`}>
        <span className={`ck-bigscore-n${over ? " is-red" : ""}`}>{gauge.score}</span>
        <span className="ck-bigscore-u">{RESULT.point}</span>
        <span className="ck-bigscore-m">{RESULT.max.replace("{点}", String(gauge.max))}</span>
      </div>
      <div className="ck-level">{line}</div>
      {steps ? (
        <div className="ck-steps ck-a-up" style={{ animationDelay: "1.6s" }}>
          {steps.names.map((step, i) => (
            <div
              key={step.name}
              className={`ck-step${i === steps.current ? " is-on" : ""}${step.color === "#C0392B" ? " is-white" : ""}`}
              style={{ background: step.color }}
            >
              {step.name}
            </div>
          ))}
        </div>
      ) : null}
      <div className={`ck-ends${steps ? "" : " is-plain"}`}>
        <span>{ends[0]}</span>
        <span>{ends[1]}</span>
      </div>
    </div>
  );
}

const Red = ({ children }: { children: ReactNode }) => <span className="ck-red">{children}</span>;

/* 目安をこえたときの赤い帯。下書きでは、うつ・不安は字が少し大きい(22/15)、ストレスは 21/14。 */
function AlertBand({ title, text, size }: { title: string; text: string; size: "measure" | "stress" }) {
  return (
    <div className={`ck-alert ck-a-up is-${size}`} role="note">
      <div className="ck-alert-top">
        <span className="ck-alert-mark" aria-hidden="true">
          !
        </span>
        <span className="ck-alert-title">{title}</span>
      </div>
      <div className="ck-alert-text">{text}</div>
    </div>
  );
}

/* 「前回とくらべて」の枠のかわりに置く、アプリの案内(下書きの「はじめての測定です」の枠の形)。印刷には出さない。 */
function AppBox({ kind }: { kind: CheckKind }) {
  return (
    <div className="ck-rcard ck-app ck-a-up ck-noprint" style={{ animationDelay: ".9s" }}>
      <div className="ck-app-title">{APP_CTA.title}</div>
      <div className="ck-app-text">{APP_CTA.text}</div>
      <a className="ck-app-button" href={KIZUKI_APP.checkStoreUrl} rel="noopener">
        {APP_CTA.button}
      </a>
      <p className="ck-app-more">
        <Link href={KIZUKI_PATH} data-check-link={`check_result_${kind}` satisfies CheckLink}>
          {APP_CTA.more}
        </Link>
      </p>
    </div>
  );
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

/* 相談の電話(4つ)と、そのすぐ下に18歳までの方の相談先(2つ)。アプリの SOS の画面と同じ並び。 */
export function ContactList() {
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

type StepLink = { label: string; href: string; external: boolean };

/* 次の一歩の枠。over のときだけ赤い枠と赤いボタン(アプリの NextStep)。
   中のボタンは、サイトの相談先のリンク。そのあとに運営者の動画。
   枠のすぐ下に、相談の電話の一覧(いちばん下の SOS の行き先。アプリでは SOS の画面)を置く。 */
function NextStep({ over, title, text, delay, links }: { over: boolean; title: string; text: string; delay: string; links: StepLink[] }) {
  return (
    <>
      <div className={`ck-next ck-a-up${over ? " is-over" : ""}`} style={{ animationDelay: delay, animationDuration: ".6s" }}>
        <div className="ck-next-label">{RESULT.nextLabel}</div>
        <h3 className="ck-next-title">{title}</h3>
        <p className="ck-next-text">{text}</p>
        {links.map((l, i) =>
          l.external ? (
            <a key={l.href} className={`ck-btn ${i === 0 ? "is-first" : "is-second"}`} href={l.href} rel="noopener">
              {l.label}
            </a>
          ) : (
            <Link key={l.href} className={`ck-btn ${i === 0 ? "is-first" : "is-second"}`} href={l.href}>
              {l.label}
            </Link>
          ),
        )}
        {/* 運営者の動画(data/videos.ts)。印刷には出さない */}
        {PAGE_VIDEOS.checkConsult.map((video) => (
          <div key={video.id} className="yt-single ck-noprint">
            <YouTubeLite id={video.id} title={video.title} thumb={video.thumb} />
          </div>
        ))}
      </div>
      <div id="ck-sos" className="ck-rcard ck-sos-list">
        <h3 className="ck-box-label">{CONTACTS_TITLE}</h3>
        <ContactList />
      </div>
    </>
  );
}

const consultLinks: StepLink[] = RESULT.consultLinks.map((l) => ({
  label: l.label,
  href: l.url,
  external: true,
}));

/* シェア・印刷・やり直す・ほかのチェック・説明の緑の枠・SOS(3つのチェックで同じ並び。シェアから SOS までは下書きの順)。 */
function Foot({ kind, about, onReset }: { kind: CheckKind; about: { title: string; text: string }; onReset: () => void }) {
  return (
    <>
      <div className="ck-actions ck-noprint">
        <CheckShare kind={kind} />
        <button type="button" className="ck-print" onClick={() => window.print()}>
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#3B2E27"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M7 9V3h10v6M7 17H5a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2M7 14h10v7H7z" />
          </svg>
          {RESULT.print}
        </button>
        <button type="button" className="ck-reset" onClick={onReset}>
          {TOOL.reset}
        </button>
        <p className="ck-keep">{RESULT.printNote}</p>
      </div>
      <div className="ck-more ck-noprint">
        <h3 className="ck-h">{RESULT.moreTitle}</h3>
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
      </div>
      <div className="ck-about">
        <b>{about.title}</b>
        <br />
        {about.text}
      </div>
      <p className="ck-sos ck-noprint">
        <a href="#ck-sos">
          <b>{RESULT.sosStrong}</b>
          {RESULT.sosText}
        </a>
      </p>
    </>
  );
}

/* ---------- うつ・不安 ---------- */
export function MeasureResult({
  kind,
  answers,
  impair,
  onReset,
}: {
  kind: "utsu" | "fuan";
  answers: (number | undefined)[];
  impair: number | null;
  onReset: () => void;
}) {
  const m = MEASURES[kind];
  const total = answers.reduce<number>((t, a) => t + (a ?? 0), 0);
  const over = total >= MEASURE_GUIDE;
  const band = bandOf(m.bands, total);
  const current = m.bands.indexOf(band);
  const place = RESULT.place.replace("{番号}", String(current + 1)).replace("{名前}", band.name);
  const q9Skipped = kind === "utsu" && answers[UTSU_OPTIONAL_INDEX] === undefined;
  /* 一覧に出す質問(アプリと同じ決まり。うつの9問目は出さない)。lib/check.ts の shownItems。 */
  const shown = shownItems(kind, answers);
  return (
    <>
      {over ? <AlertBand title={RESULT.overTitle} text={RESULT.overText} size="measure" /> : null}
      <MeterCard
        label={RESULT.yourScore}
        gauge={{
          min: 0,
          max: m.max,
          score: total,
          bands: gaugeBands(m.bands, m.max),
          guide: { at: MEASURE_GUIDE, label: RESULT.guide },
          ...(kind === "utsu" ? { gap: 0.12, bandDelay: 120, labelRadius: 167 } : {}),
        }}
        over={over}
        line={
          <>
            {RESULT.steps.replace("{数}", String(m.bands.length))}
            {over ? <Red>{place}</Red> : place}
            {q9Skipped ? <span className="ck-q9">{RESULT.q9Skipped}</span> : null}
          </>
        }
        steps={{ names: m.bands, current }}
        ends={[RESULT.less, RESULT.more]}
      />
      <AppBox kind={kind} />
      {impair !== null ? (
        <div className="ck-rcard ck-impair ck-a-up" style={{ animationDelay: "1.1s" }}>
          <div className="ck-box-label">{IMPAIR.resultLabel}</div>
          <div className="ck-impair-value">
            {IMPAIR.resultHead}
            {impair >= 2 ? <Red>{IMPAIR.choices[impair]}</Red> : IMPAIR.choices[impair]}
          </div>
        </div>
      ) : null}
      {shown ? (
        <>
          <h3 className="ck-h">{shown.level === 3 ? RESULT.nearly : RESULT.half}</h3>
          <ul className="ck-items">
            {shown.items.map((i) => (
              <li key={i}>
                <span className="ck-dot" aria-hidden="true" />
                <span>{m.items[i]}</span>
              </li>
            ))}
          </ul>
        </>
      ) : null}
      <NextStep
        over={over}
        title={over ? RESULT.nextTitle : RESULT.underBoxTitle}
        text={over ? RESULT.nextText : RESULT.underBoxText}
        delay="1.4s"
        links={consultLinks}
      />
      <Foot kind={kind} about={{ title: RESULT.aboutTitle[kind], text: RESULT.about[kind] }} onReset={onReset} />
    </>
  );
}

/* ---------- ストレス ---------- */
const causePercent = (score: number) => Math.round(((score - STRESS_CAUSE_RANGE.min) / (STRESS_CAUSE_RANGE.max - STRESS_CAUSE_RANGE.min)) * 100);

function CauseRow({ name, score, left, right, delay, line }: { name: string; score: number; left: string; right: string; delay: number; line?: boolean }) {
  return (
    <div className={`ck-cause ck-a-up${line ? " is-line" : ""}`} style={{ animationDelay: `${delay}s` }}>
      <div className="ck-cause-top">
        <b className="ck-cause-name">{name}</b>
        <span>
          <b className="ck-cause-score">{score}</b>
          <span className="ck-cause-max">{RESULT.causeMax.replace("{点}", String(STRESS_CAUSE_RANGE.max))}</span>
        </span>
      </div>
      <div className="ck-cause-bar" aria-hidden="true">
        <div
          className="ck-a-grow"
          style={{
            width: `${causePercent(score)}%`,
            animationDelay: `${delay + 0.2}s`,
          }}
        />
      </div>
      <div className="ck-cause-ends">
        <span>{left}</span>
        <span>{right}</span>
      </div>
    </div>
  );
}

export function StressResult({ work, answers, onReset }: { work: boolean; answers: (number | undefined)[]; onReset: () => void }) {
  const values = answers.map((a) => a ?? 1);
  const totals = stressTotals(work, values);
  const over = stressOver(totals);
  const levelIndex = totals.b >= 31 ? 2 : totals.b >= 23 ? 1 : 0;
  const level = RESULT.stressLevels[levelIndex];
  const levelText = `${level.place}「${level.name}」`;
  const reactionItems = STRESS_ITEMS.filter((item) => item.section === "b");
  const strong = strongReactions(work, values).map((i) => reactionItems[i].text);
  const measure: StepLink = {
    label: RESULT.stressNextMeasure,
    href: PAGES.utsu.path,
    external: false,
  };
  return (
    <>
      {over ? <AlertBand title={RESULT.stressOverTitle} text={over === "reaction" ? RESULT.stressOverReaction : RESULT.stressOverCause} size="stress" /> : null}
      <MeterCard
        label={RESULT.stressMeterLabel}
        gauge={{
          min: STRESS_METER.min,
          max: STRESS_METER.max,
          score: totals.b,
          bands: gaugeBands(STRESS_METER.bands, STRESS_METER.max),
          guide: { at: STRESS_METER.guide, label: RESULT.stressGuide },
        }}
        over={over === "reaction"}
        line={
          <>
            {RESULT.stressSteps}
            {level.name === "高い" ? <Red>{levelText}</Red> : levelText}
          </>
        }
        ends={[RESULT.stressLess, RESULT.stressMore]}
      />
      <AppBox kind="stress" />
      {strong.length > 0 ? (
        <>
          <h3 className="ck-h">{RESULT.strongTitle}</h3>
          <ul className="ck-chips">
            {strong.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <p className="ck-chip-note">{RESULT.strongNote}</p>
        </>
      ) : null}
      {/* 仕事をしていない人には、仕事のことと、まわりの支えを聞いていない。 */}
      {totals.a !== null && totals.c !== null ? (
        <>
          <h3 className="ck-h">{RESULT.causeTitle}</h3>
          <div className="ck-rcard ck-cause-card">
            <CauseRow name={RESULT.load} score={totals.a} left={RESULT.loadLess} right={RESULT.loadMore} delay={1.0} />
            <CauseRow name={RESULT.support} score={totals.c} left={RESULT.supportLess} right={RESULT.supportMore} delay={1.15} line />
          </div>
          {causeHigh(totals.a) ? <p className="ck-cause-note">{RESULT.loadHigh}</p> : null}
          {causeHigh(totals.c) ? <p className="ck-cause-note">{RESULT.supportLow}</p> : null}
        </>
      ) : null}
      {over !== null ? (
        <NextStep over title={RESULT.stressNextTitle} text={RESULT.stressNextText} delay="1.6s" links={[measure, ...consultLinks]} />
      ) : (
        <NextStep over={false} title={RESULT.underBoxTitle} text={RESULT.underBoxText} delay="1.6s" links={[...consultLinks, measure]} />
      )}
      <Foot
        kind="stress"
        about={{
          title: RESULT.stressAboutTitle,
          text: work ? RESULT.stressAbout : RESULT.stressAboutNoWork,
        }}
        onReset={onReset}
      />
    </>
  );
}
