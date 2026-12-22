import { Fragment } from "react";
import { Fold } from "@/components/kz/Parts";
import type { AppLegalSection } from "@/lib/app-legal";

/* アプリの規約とポリシーの、前の版を使い続ける人への案内と、その版の全文(折りたたみ)。
   新しい版の本文の前に置く。見出しは目次に入れない(DocPage は部品の中の見出しを集めない)。 */
export default function OldLegal({ name, date, id, title, note, intro, sections }: { name: string; date: string; id: string; title: string; note: string; intro: string; sections: AppLegalSection[] }) {
  return (
    <div className="doc-old">
      <p><strong>{title}</strong></p>
      <p>{note}</p>
      <Fold title={`${date}版の${name}（全文）`} id={id}>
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
