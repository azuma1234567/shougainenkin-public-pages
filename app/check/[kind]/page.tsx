import CheckBadges from "@/components/tools/CheckBadges";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breakable, Shield } from "@/components/kz/Parts";
import { PageDate } from "@/components/platform/Platform";
import CheckTool from "@/components/tools/CheckTool";
import { MEASURES, STRESS_METER } from "@/data/check/questions";
import { CHECK_UPDATED, FOLD, HUB, PAGES, TOOL, ORIGIN } from "@/data/check/texts";
import { CHECK_KINDS, isCheckKind, type CheckKind } from "@/lib/check";
import { SITE_URL } from "@/lib/constants";
import { checkMetadata } from "@/lib/check-seo";
import { ABOUT_PERSON_ID, ABOUT_PUBLISHER_ID, breadcrumbJsonLd, faqJsonLd } from "@/lib/seo";
import "@/components/kz/kz.css";
import "../check.css";
import "@/components/motion/motion.css";

type Props = { params: Promise<{ kind: string }> };

/* /check/stress・/check/utsu・/check/fuan・/check/jikokouteikan の4つだけを作る。ほかの住所は 404。 */
export const dynamicParams = false;
export function generateStaticParams() {
  return CHECK_KINDS.map((kind) => ({ kind }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { kind } = await params;
  if (!isCheckKind(kind)) return {};
  const page = PAGES[kind];
  return checkMetadata({ title: page.title, description: page.description, path: page.path });
}

const withoutContext = ({ "@context": _c, ...rest }: Record<string, unknown>) => rest;

/* 構造化データは1つにまとめる:
   ページ(WebPage)・道具(WebApplication)・よくある質問(FAQPage)・パンくず(BreadcrumbList)。
   よくある質問の文は、画面に出しているもの(data/check/texts.ts)と同じ。 */
function jsonLdFor(kind: CheckKind) {
  const page = PAGES[kind];
  const url = `${SITE_URL}${page.path}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: page.title,
        description: page.description,
        inLanguage: "ja",
        dateModified: CHECK_UPDATED,
        isAccessibleForFree: true,
        author: { "@id": ABOUT_PERSON_ID },
        publisher: { "@id": ABOUT_PUBLISHER_ID },
        mainEntity: { "@id": `${url}#tool` },
        isBasedOn: { "@type": "CreativeWork", name: page.sourceLabel, url: page.sourceUrl },
      },
      {
        "@type": "WebApplication",
        "@id": `${url}#tool`,
        name: page.h1,
        url,
        description: page.description,
        applicationCategory: "HealthApplication",
        operatingSystem: "Any",
        browserRequirements: "JavaScript が動くブラウザ",
        inLanguage: "ja",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
        provider: { "@id": ABOUT_PUBLISHER_ID },
      },
      withoutContext(faqJsonLd(page.faq.map((f) => ({ question: f.q, answer: f.a })))),
      withoutContext(
        breadcrumbJsonLd([
          { name: "トップ", path: "/" },
          { name: HUB.h1, path: "/check" },
          { name: page.h1, path: page.path },
        ]),
      ),
    ],
  };
}

/* せまい画面で、題名を折り返してよい所 */
const H1_BREAK: Record<CheckKind, string> = { stress: "こころの", utsu: "うつの症状の", fuan: "不安の症状の", jikokouteikan: "自己肯定感" };

/* 自己肯定感チェックには、点数の区切りが無い(表を出さない) */
function bandsFor(kind: CheckKind) {
  if (kind === "jikokouteikan") return [];
  return kind === "stress" ? STRESS_METER.bands : MEASURES[kind].bands;
}

/* 質問のページ(2026-12-18 サイト刷新。design/site-2026-12/Question.html)。
   質問の上(題名と質問票の枠)と、下(点数の見かた・質問票について・よくある質問)は、サーバーで作って CheckTool に渡す。
   結果が出ている間は、どちらも出さない。下書きにパンくずの表示は無いので、構造化データだけに入れている。 */
export default async function Page({ params }: Props) {
  const { kind } = await params;
  if (!isCheckKind(kind)) notFound();
  const page = PAGES[kind];

  const intro = (
    <section>
      <div className="kz-box ck-top mv">
        <p className="ck-meta lp-e1">{TOOL.meta.replace("{時間}", page.time)}</p>
        <p className="ck-safe lp-e1">{TOOL.safe}</p>
        <h1 className="lp-e2"><Breakable text={page.h1} at={H1_BREAK[kind]} /></h1>
        <p className="kz-muted ck-lead lp-e3">{page.lead}</p>
        <CheckBadges kind={kind} />
        {ORIGIN[kind] ? <p className="ck-origin lp-e4">{ORIGIN[kind]}</p> : null}
        <div className="kz-trust lp-e5">
          <Shield />
          <span>
            <b>{page.trust.name}</b>：{page.trust.text}<Link href="/check#trust">{TOOL.trustMore} →</Link>
          </span>
        </div>
      </div>
    </section>
  );

  /* 説明は、質問の下に折りたたんで置く(開かなくても、文はページの中にある)。 */
  const after = (
    <section>
      <div className="kz-box ck-foot mv lp-rv">
        <section className="ck-folds" aria-label={page.aboutTitle}>
          <details>
            <summary>{FOLD.read}</summary>
            <p>{page.readLead}</p>
            <table className="ck-bands" hidden={bandsFor(kind).length === 0}>
              <tbody>
                {bandsFor(kind).map((b) => (
                  <tr key={b.name}>
                    <th scope="row">
                      <i style={{ background: b.color }} />
                      {b.min}〜{b.max}点
                    </th>
                    <td>{b.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>{page.readNote}</p>
          </details>
          <details>
            <summary>{page.aboutTitle}</summary>
            {page.about.map((text) => (
              <p key={text}>{text}</p>
            ))}
            <p className="ck-source">
              {FOLD.source}
              <a href={page.sourceUrl} rel="noopener">
                {page.sourceLabel}
              </a>
            </p>
          </details>
          <details>
            <summary>{FOLD.faq}</summary>
            <dl className="ck-faq">
              {page.faq.map((f) => (
                <div key={f.q}>
                  <dt>{f.q}</dt>
                  <dd>{f.a}</dd>
                </div>
              ))}
            </dl>
          </details>
        </section>
        <p className="ck-back">
          <Link href="/check">{FOLD.back}</Link>
        </p>
        <PageDate updated={CHECK_UPDATED} />
      </div>
    </section>
  );

  return (
    <div className="kz kz-narrow ck-page" data-yougo-skip="">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdFor(kind)) }} />
      <CheckTool kind={kind} intro={intro} after={after} />
    </div>
  );
}
