import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import DocPage from "@/components/doc/DocPage";
import { APP_LEGAL_VERSION, APP_PRIVACY_SECTIONS } from "@/lib/app-legal";
import { SITE_NAME } from "@/lib/constants";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { NENKIN_CRUMB, NENKIN_ROOT } from "@/lib/entrance";

const DESCRIPTION =
  `iPhoneアプリ「${SITE_NAME}」のプライバシーポリシーです。記録の端末内保存、AI機能で送信する情報、送信先、同意について説明します。`;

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

      {/* サイト名とアプリ名が同じなので、どちらの版かは前後の語で見分けてもらう。
          「ウェブサイト」「iPhoneアプリ」を必ず添えること。 */}

      <DocPage
        title="プライバシーポリシー(アプリ)"
        crumb="アプリのプライバシーポリシー"
        parents={[NENKIN_CRUMB]}
        meta={[<>最終更新日: {APP_LEGAL_VERSION}</>, "運営者: あずまたいすけ(個人)"]}
        guide={(
          <>
            ウェブサイト「{SITE_NAME}」(shougainenkin-note.net)の閲覧・お問い合わせ・広告に関するポリシーは
            <Link href="/privacy">ウェブサイト版のプライバシーポリシー</Link>をご覧ください。
            このページは、iPhoneアプリ「{SITE_NAME}」の記録・AI機能に関するものです。
          </>
        )}
        points={[
          "入力した内容は、あなたの端末の中に保存されます。運営者のサーバーにあなたの記録が保存されることはありません。",
          "AI機能を使うときだけ、文章が外部に送られます",
          "AIに同意しなくても、記録の作成・保存、申立書の下書き、書類の閲覧などAIを使わない機能は利用できます。",
        ]}
      >
      <p>
        本ポリシーは、iPhoneアプリ「{SITE_NAME}」(以下「本アプリ」)における
        情報の取扱いを説明するものです。
      </p>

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
