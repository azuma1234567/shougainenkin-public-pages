import { Fragment } from "react";
import { Fold } from "@/components/kz/Parts";
import type { AppLegalSection } from "@/lib/app-legal";
import { OLD_LEGAL_TITLE } from "@/lib/app-legal-2026-08-28";

/* アプリの規約とポリシーの、前の版を使い続ける人への案内と、2026年8月28日版の全文(折りたたみ)。
   新しい版の本文の前に置く。見出しは目次に入れない(DocPage は部品の中の見出しを集めない)。 */
export default function OldLegal({ name, note, intro, sections }: { name: string; note: string; intro: string; sections: AppLegalSection[] }) {
  return (
    <div className="doc-old">
      <p><strong>{OLD_LEGAL_TITLE}</strong></p>
      <p>{note}</p>
      <Fold title={`2026年8月28日版の${name}（全文）`} id="2026-08-28">
        <p>{intro}</p>
        {sections.map((section) => (
          <Fragment key={section.title}>
            <h3>{section.title}</h3>
            <p className="doc-pre">{section.body}</p>
          </Fragment>
        ))}
      </Fold>
    </div>
  );
}
