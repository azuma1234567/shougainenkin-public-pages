import type { Metadata } from "next";
import Link from "next/link";
import AppStoreBadge from "@/components/AppStoreBadge";
import { AMOUNT_ROWS, APP_POINTS, CONSIDER_PRO, FAQ_ITEMS, SELF_OK } from "@/components/ApplicationFlowPage";
import { Chevron, EndBox, Fold, RowLink, Tick } from "@/components/kz/Parts";
import { CHECK_BOX, ListPage, ListTop } from "@/components/list/ListParts";
import { DouguCards } from "@/components/platform/DouguCard";
import HubGokai from "@/components/platform/HubGokai";
import StepPicker from "@/components/shinsei/StepPicker";
import { PLACEMENTS } from "@/data/dougu";
import { SHINSEI_STEPS } from "@/data/shinsei-steps";
import { APP_STORE_URL, SITE_URL } from "@/lib/constants";
import { pageMetadata } from "@/lib/seo";

/* 申請の流れ(2026-12-19。design/site-2026-12/Shinsei.html)。8つの段階を上に並べ、押した段階だけを下に開く。
   段階の文は data/shinsei-steps.ts。8つとも、はじめから HTML に入っている(印刷のときは全部開く)。 */
const TITLE = "障害年金の申請の流れと必要書類｜8つのステップ";
const DESCRIPTION = "障害年金の申請の流れを、初診日の確認、保険料の納付要件、年金事務所への相談、診断書、申立書、提出、結果待ちまでの8つのステップに分けました。各段階ですること、つまずきやすいところ、くわしい記事を順に案内します。";

export const shinseiMetadata: Metadata = pageMetadata({ title: TITLE, description: DESCRIPTION, path: "/shinsei", absoluteTitle: true });

const STUMBLES = [
  { step: "ステップ1で", title: "初診日の証明", copy: "昔のことで記録がない・病院が閉院した。ここで止まりそうなときにも、確認できる順番があります。", href: "#step-1" },
  { step: "ステップ5で", title: "診断書に実態が載らない", copy: "診察で「大丈夫です」と答えてしまい、普段の大変さが伝わっていない。", href: "#step-5" },
  { step: "ステップ6で", title: "申立書が書けない", copy: "何を書けばいいかわからず手が止まる。一気に書かなくて大丈夫です。", href: "#step-6" },
] as const;

const TITLES = SHINSEI_STEPS.map((step) => step.title);
const OPEN_BY_HASH = `(function(){var m=/^#step-([1-8])$/.exec(location.hash);if(!m)return;for(var i=1;i<9;i++){var p=document.getElementById("step-"+i);if(p)p.open=i==m[1]}})()`;

export default function ShinseiRestyled() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "HowTo", name: "障害年金の申請の流れ(8ステップ)", step: SHINSEI_STEPS.map((step, index) => ({ "@type": "HowToStep", position: index + 1, name: step.title, text: step.oneLine, url: `${SITE_URL}/shinsei#${step.id}` })) },
      { "@type": "FAQPage", mainEntity: FAQ_ITEMS.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })) },
    ],
  };
  return (
    <ListPage className="shinsei-page" hashOpen={false}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section>
        <ListTop crumbs={[{ label: "申請の流れ" }]} path="/shinsei" updated="2026-12-22" h1="申請の流れ — 8つのステップ" lead={<>8つのステップで説明します。<br />いまの段階を押してやること見れます。</>}>
          <StepPicker titles={TITLES} />
        </ListTop>
      </section>

      <section className="kz-band">
        <div className="kz-box">
          {SHINSEI_STEPS.map((step, index) => (
            <details className="shinsei-step-card" id={step.id} key={step.id} open={index === 0}>
              <summary>{index + 1} {step.title}</summary>
              <div className="ss-body">
                <p className="ss-head"><span>{index + 1}</span><span>STEP {index + 1}</span></p>
                <h2 className="kz-h2" id={`${step.id}-title`}>{step.title}</h2>
                {step.oneLineHidden ? null : <p className="ss-lead">{step.oneLine}</p>}
                <p>{step.body}</p>
                <div className="ss-box"><h3>やること</h3><ul className="kz-checks">{step.tasks.map((task) => <li key={task}><Tick /><span>{task}</span></li>)}</ul></div>
                <div className="ss-box"><h3>用意するもの</h3><ul className="ls-bullets">{step.prepare.map((item) => <li key={item}>{item}</li>)}</ul></div>
                <DouguCards placements={PLACEMENTS.shinseiSteps[step.id]} variant="grid" />
                <div className="ls-folds">
                  <Fold title="つまずきやすいところ"><p>{step.stumble}</p></Fold>
                  <Fold title="関係する記事">
                    <ul className="ls-rows">{step.links.map((link, i) => <li key={link.href}><RowLink href={link.href} title={link.label} i={i} /></li>)}</ul>
                  </Fold>
                </div>
                {index < SHINSEI_STEPS.length - 1 ? <a className="kz-button" href={`#${SHINSEI_STEPS[index + 1].id}`}>次へ: {SHINSEI_STEPS[index + 1].title} →</a> : null}
              </div>
            </details>
          ))}
          {/* 住所に #step-5 のように付いているときは、画面を描く前に、その段階を開いておく(あとから開くと、画面が動く) */}
          <script dangerouslySetInnerHTML={{ __html: OPEN_BY_HASH }} />
        </div>
      </section>

      <section>
        <div className="kz-box">
          <h2 className="kz-h2" id="stumbles-heading">つまずくのは、たいてい同じ3か所です</h2>
          <ul className="ls-rows">
            {STUMBLES.map((item) => (
              <li key={item.title}><a className="kz-row ls-row" href={item.href}><div className="kz-row-text"><span className="kz-tag">{item.step}</span><h3>{item.title}</h3><p>{item.copy}</p></div><Chevron /></a></li>
            ))}
          </ul>

          <div className="ls-folds">
            <Fold title={<h2 id="amount-heading">受け取れる金額の目安</h2>}>
              <p>障害基礎年金は等級ごとに決まった額、障害厚生年金は加入期間と報酬に応じて一人ひとり変わります（令和8年4月分から）。</p>
              <div className="article-table-wrap" role="region" aria-labelledby="amount-heading" tabIndex={0}><table><thead><tr><th scope="col">等級</th><th scope="col">障害基礎年金（年額）</th><th scope="col">障害厚生年金（年額）</th></tr></thead><tbody>{AMOUNT_ROWS.map((row) => <tr key={row.grade}><th scope="row">{row.grade}</th><td>{row.kiso}</td><td>{row.kousei}</td></tr>)}</tbody></table></div>
              <p>子の加算額は2人目まで1人につき243,800円、3人目以降は81,300円です。障害厚生年金の配偶者加給年金額は243,800円、3級の最低保障額は635,500円です。</p>
              <p className="p-source">出典: 日本年金機構</p>
            </Fold>
            <Fold title={<h2 id="choice-heading">自分で進めるか、専門家に頼むか</h2>}>
              <p>どちらが正しいということはありません。初診日の証明の難しさと、窓口とのやりとりを体調的にこなせるかを目安にできます。</p>
              <div className="ss-choice">
                <div className="ls-card"><h3>自分で進める</h3><ul className="ls-bullets">{SELF_OK.map((item) => <li key={item}>{item}</li>)}</ul></div>
                <div className="ls-card"><h3>専門家に頼むことを考える</h3><ul className="ls-bullets">{CONSIDER_PRO.map((item) => <li key={item}>{item}</li>)}</ul></div>
              </div>
              <Link className="ls-more" href="/columns/jibun-de-shinsei">自分で申請するか、社会保険労務士に依頼するか →</Link>
            </Fold>
          </div>

          <HubGokai hubPath="/shinsei" />

          <h2 className="kz-h2 ls-faq" id="faq-heading">よくある質問</h2>
          <div className="ls-folds">{FAQ_ITEMS.map((item) => <Fold key={item.q} title={item.q}><p>{item.a}</p></Fold>)}</div>
        </div>
      </section>

      <section className="kz-band">
        <div className="kz-box ls-end">
          <EndBox title="申請の途中で、しんどくなったら" text="全部を一度にやる必要はありません。今日は1つ思い出すだけ、書類の名前を確認するだけでも構いません。体調がいちばん優先です。止まることは失敗ではありません。" href="/columns/shinsei-shindoi" go="疲れ果てない小分けの進め方" />
          <div className="ls-card ss-app kz-end">
            <span className="kz-tag">申請準備の味方</span>
            <h2 className="kz-h2-plain" id="app-heading">申立書を、アプリで最後まで</h2>
            <p>「障害年金の申立書作成」は、申請を代行するアプリではありません。病歴・就労状況等申立書を、自分で書き上げるための道具です。</p>
            <ul className="kz-checks">{APP_POINTS.map((item) => <li key={item}><Tick /><span>{item}</span></li>)}</ul>
            <AppStoreBadge href={APP_STORE_URL} />
          </div>
          <EndBox {...CHECK_BOX} i={1} />
        </div>
      </section>
    </ListPage>
  );
}
