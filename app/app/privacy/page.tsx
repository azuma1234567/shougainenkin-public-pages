import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import DocPage from "@/components/doc/DocPage";
import OldLegal from "@/components/doc/OldLegal";
import { APP_PRIVACY_DATES, APP_PRIVACY_INTRO, APP_PRIVACY_SECTIONS } from "@/lib/app-legal";
import { V108_PRIVACY_INTRO, V108_PRIVACY_NOTE, V108_PRIVACY_SECTIONS } from "@/lib/app-legal-2026-12-21";
import { OLD_LEGAL_TITLE, OLD_PRIVACY_INTRO, OLD_PRIVACY_NOTE, OLD_PRIVACY_SECTIONS } from "@/lib/app-legal-2026-08-28";
import { SITE_NAME } from "@/lib/constants";
import { NENKIN_APP } from "@/lib/nenkin-app";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { NENKIN_CRUMB, NENKIN_ROOT } from "@/lib/entrance";

const DESCRIPTION =
  `iPhoneアプリ「${NENKIN_APP.name}」のプライバシーポリシーです。記録の端末内保存、AI機能で送信する情報、送信先、同意について説明します。`;

export const metadata: Metadata = pageMetadata({
  title: "アプリのプライバシーポリシー",
  description: DESCRIPTION,
  path: "/app/privacy",
});

const breadcrumb = breadcrumbJsonLd([
  NENKIN_ROOT,
  { name: "アプリのプライバシーポリシー", path: "/app/privacy" },
]);

export default function AppPrivacyPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />

      {/* サイトの規約とアプリの規約があるので、どちらの版かは前後の語で見分けてもらう。
          「ウェブサイト」「iPhoneアプリ」を必ず添えること。 */}

      <DocPage
        title="プライバシーポリシー(アプリ)"
        crumb="アプリのプライバシーポリシー"
        parents={[NENKIN_CRUMB]}
        meta={[APP_PRIVACY_DATES, "運営者: あずまたいすけ(個人)"]}
        guide={(
          <>
            ウェブサイト「{SITE_NAME}」(shougainenkin-note.net)の閲覧・お問い合わせ・広告に関するポリシーは
            <Link href="/privacy">ウェブサイト版のプライバシーポリシー</Link>をご覧ください。
            このページは、iPhoneアプリ「{NENKIN_APP.name}」の記録・AI機能に関するものです。
          </>
        )}
        points={[
          "入力した内容は、あなたの端末の中に保存されます。運営者のサーバーにあなたの記録が保存されることはありません。",
          "「AIに、文章につないでもらう」を押したときだけ、対象の文章が運営者の中継サーバーを経由してAIサービスへ送信されます。送信先は、米国の Anthropic, PBC が提供する Claude API です。Claude API がうまく使えないときや、1日に使える回数をこえたときは、米国の OpenAI OpCo, LLC が提供する OpenAI API へ送信します。このときは、同じ文章が両方へ送られることがあります。それ以外で入力内容が外部に送られるのは、第10条のPDFを作るときだけです。",
          "AIに同意しなくても、申立書を最後まで書いて、PDFを作り、印刷できます。",
        ]}
      >
      <OldLegal name="プライバシーポリシー" date="2026年12月21日" id="2026-12-21" title="1.0.8をお使いの方へ" note={V108_PRIVACY_NOTE} intro={V108_PRIVACY_INTRO} sections={V108_PRIVACY_SECTIONS} />
      <OldLegal name="プライバシーポリシー" date="2026年8月28日" id="2026-08-28" title={OLD_LEGAL_TITLE} note={OLD_PRIVACY_NOTE} intro={OLD_PRIVACY_INTRO} sections={OLD_PRIVACY_SECTIONS} />

      <p>{APP_PRIVACY_INTRO}</p>

      {APP_PRIVACY_SECTIONS.map((section) => (
        <Fragment key={section.title}>
          <h2>{section.title}</h2>
          {/* 本文に改行(\n)を含む条があるため pre-wrap で改行を保持する。
              指定が無いとHTMLでは改行が空白へ潰れ、箇条書きが1行に繋がる。 */}
          <p className="doc-pre">{section.body}</p>
        </Fragment>
      ))}

      <p className="doc-related">
        <Link href="/app/terms">iPhoneアプリ版の利用規約</Link> ／{" "}
        <Link href="/quality">情報の品質について</Link>
      </p>
      </DocPage>
    </>
  );
}
