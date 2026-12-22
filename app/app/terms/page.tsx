import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import DocPage from "@/components/doc/DocPage";
import OldLegal from "@/components/doc/OldLegal";
import { APP_TERMS_DATES, APP_TERMS_INTRO, APP_TERMS_SECTIONS } from "@/lib/app-legal";
import { OLD_LEGAL_TITLE, OLD_TERMS_INTRO, OLD_TERMS_NOTE, OLD_TERMS_SECTIONS } from "@/lib/app-legal-2026-08-28";
import { SITE_NAME } from "@/lib/constants";
import { NENKIN_APP } from "@/lib/nenkin-app";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { NENKIN_CRUMB, NENKIN_ROOT } from "@/lib/entrance";

const DESCRIPTION =
  `iPhoneアプリ「${NENKIN_APP.name}」の利用規約です。アプリでできること、AI機能の使い方、料金、免責について定めています。`;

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

      {/* サイトの規約とアプリの規約があるので、どちらの版かは前後の語で見分けてもらう。
          「ウェブサイト」「iPhoneアプリ」を必ず添えること。 */}

      <DocPage
        title="利用規約(アプリ)"
        crumb="アプリの利用規約"
        parents={[NENKIN_CRUMB]}
        meta={[APP_TERMS_DATES, "運営者: あずまたいすけ(個人)"]}
        guide={(
          <>
            ウェブサイト「{SITE_NAME}」(shougainenkin-note.net)の閲覧に関する規約は
            <Link href="/terms">ウェブサイト版の利用規約</Link>をご覧ください。
            このページは、iPhoneアプリ「{NENKIN_APP.name}」の利用条件です。
          </>
        )}
        points={[
          "医療の診断、治療方針の判断、法律の判断、障害年金が受給できるかどうかの判断は行いません。",
          "本アプリのすべての機能は、無料で利用できます。アカウント登録は不要で、アプリ内での購入もありません。",
          "AIの出力には誤りが含まれることがあり、答えていないことや、答えに出てこない人が入ることもあります。",
        ]}
      >
      <OldLegal name="利用規約" date="2026年8月28日" id="2026-08-28" title={OLD_LEGAL_TITLE} note={OLD_TERMS_NOTE} intro={OLD_TERMS_INTRO} sections={OLD_TERMS_SECTIONS} />

      <p>{APP_TERMS_INTRO}</p>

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
