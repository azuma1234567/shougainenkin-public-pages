import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import DocPage from "@/components/doc/DocPage";
import { APP_LEGAL_VERSION, APP_TERMS_SECTIONS } from "@/lib/app-legal";
import { SITE_NAME } from "@/lib/constants";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { NENKIN_CRUMB, NENKIN_ROOT } from "@/lib/entrance";

const DESCRIPTION =
  `iPhoneアプリ「${SITE_NAME}」の利用規約です。アプリでできること、AI機能の使い方、料金、免責について定めています。`;

export const metadata: Metadata = pageMetadata({
  title: "アプリの利用規約",
  description: DESCRIPTION,
  path: "/app/terms",
});

const breadcrumb = breadcrumbJsonLd([
  NENKIN_ROOT,
  { name: "アプリの利用規約", path: "/app/terms" },
]);

export default function AppTermsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />

      {/* サイト名とアプリ名が同じなので、どちらの版かは前後の語で見分けてもらう。
          「ウェブサイト」「iPhoneアプリ」を必ず添えること。 */}

      <DocPage
        title="利用規約(アプリ)"
        crumb="アプリの利用規約"
        parents={[NENKIN_CRUMB]}
        meta={[<>最終更新日: {APP_LEGAL_VERSION}</>, "運営者: あずまたいすけ(個人)"]}
        guide={(
          <>
            ウェブサイト「{SITE_NAME}」(shougainenkin-note.net)の閲覧に関する規約は
            <Link href="/terms">ウェブサイト版の利用規約</Link>をご覧ください。
            このページは、iPhoneアプリ「{SITE_NAME}」の利用条件です。
          </>
        )}
        points={[
          "医療の診断、治療方針の判断、法律の判断、障害年金が受給できるかどうかの判断は行いません。",
          "本アプリのすべての機能は、無料で利用できます。アカウント登録は不要で、アプリ内での購入もありません。",
          "AIの出力には誤りが含まれることがあります。",
        ]}
      >
      <p>
        この規約は、iPhoneアプリ「{SITE_NAME}」(以下「本アプリ」)の利用条件を
        定めるものです。本アプリを利用することで、本規約に同意したものとみなします。
      </p>

      {APP_TERMS_SECTIONS.map((section) => (
        <Fragment key={section.title}>
          <h2>{section.title}</h2>
          {/* 本文に改行(\n)を含む条(禁止事項の箇条書き、免責事項、お問い合わせ)が
              あるため、pre-wrap で改行を保持する。 */}
          <p className="doc-pre">{section.body}</p>
        </Fragment>
      ))}

      <p className="doc-related">
        <Link href="/app/privacy">iPhoneアプリ版のプライバシーポリシー</Link> ／{" "}
        <Link href="/quality">情報の品質について</Link>
      </p>
      </DocPage>
    </>
  );
}
