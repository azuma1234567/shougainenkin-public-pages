import type { Metadata } from "next";
import SosContacts from "@/components/SosContacts";

/* 相談・受診の入口(design/site-2026-12/Soudan.html)。中身は段階2で入れる。
   いまは、頭の「SOS」がつなぐ連絡先の一覧(#sos)だけを置いている。 */
export const metadata: Metadata = {
  title: "相談する・受診する",
  alternates: { canonical: "/soudan" },
  /* 段階2で中身を入れるまでの仮。入れたら外す(lib/sitemap-excluded.ts) */
  robots: { index: false, follow: true },
};

export default function Page() {
  return (
    <div className="soudan-page">
      <h1>相談する・受診する</h1>
      <SosContacts />
    </div>
  );
}
