import type { ReactNode } from "react";
import { CONTACTS, CONTACTS_TITLE, CONTACTS_YOUNG, CONTACTS_YOUNG_TITLE } from "@/data/check/texts";

/* 連絡先の一覧(今すぐ話せる場所と、18歳までの方の窓口)。番号と文は data/check/texts.ts のまま。
   頭の「SOS、辛くて今すぐ相談する」は、どのページからもここ(/soudan#sos)へつなぐ。
   children は、一覧のいちばん下に足す行(/soudan の「文字でやりとりする」) */
function List({ list }: { list: { name: string; tel: string; note: string }[] }) {
  return (
    <ul className="sos-list">
      {list.map((c) => (
        <li key={c.tel}>
          <a href={`tel:${c.tel.replaceAll("-", "")}`}>
            <b>{c.name}</b>
            <span className="sos-tel">{c.tel}</span>
            <span className="sos-note">{c.note}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function SosContacts({ className, children }: { className?: string; children?: ReactNode }) {
  return (
    <section id="sos" className={className ? `sos ${className}` : "sos"} aria-labelledby="sos-title">
      <h2 id="sos-title">{CONTACTS_TITLE}</h2>
      <List list={CONTACTS} />
      <h3 id="sos-young">{CONTACTS_YOUNG_TITLE}</h3>
      <List list={CONTACTS_YOUNG} />
      {children}
    </section>
  );
}
