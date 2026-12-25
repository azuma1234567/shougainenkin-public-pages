import { NAYAMI_IRIGUCHI } from "@/data/nayami-iriguchi";
import NayamiCard from "@/components/NayamiCard";
import "./nayami-iriguchi.css";

/* コラムの「悩みの入口」。data/nayami-iriguchi.ts にスラッグがあるコラムだけに出る。
   本文には埋め込まない。本文を読み終えたころに、画面の下から出るカード(NayamiCard)で見せる。行き先は、すべて別のページ。 */
export default function NayamiIriguchi({ slug }: { slug: string }) {
  const data = NAYAMI_IRIGUCHI[slug];
  if (!data) return null;
  return (
    <NayamiCard
      slug={slug}
      items={data.nayami.map((item) => ({ id: item.id, text: item.text, href: item.to }))}
      hoka={{ short: data.hoka.short, href: data.hoka.to }}
    />
  );
}
