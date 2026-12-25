import ShitaCardAto from "@/components/ShitaCardAto";
import { nayamiCardData } from "@/lib/nayami-iriguchi";
import { shitaFor } from "@/lib/tanomu";

/* コラムの下から出すカード。1つのコラムで、出すのは1つだけ。どのコラムに何を出すかは data/tanomu.ts で決める。
   置くのは、コラムの2つの型(column-compact の CcPage と ColumnArticle)だけ。コラム以外のページには出さない。 */
export default function ShitaCard({ slug }: { slug: string }) {
  const shita = shitaFor(slug);
  if (shita.dasu === "tanomu") return <ShitaCardAto slug={slug} tanomu={shita.bamen} />;
  const nayami = shita.dasu === "nayami" ? nayamiCardData(slug) : null;
  return nayami ? <ShitaCardAto slug={slug} nayami={nayami} /> : null;
}
