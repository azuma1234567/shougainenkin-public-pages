import Link from "next/link";
import { NAYAMI_IRIGUCHI, type NayamiTo } from "@/data/nayami-iriguchi";
import NayamiLink from "@/components/NayamiLink";
import "./nayami-iriguchi.css";

/* コラムの「悩みの入口」。data/nayami-iriguchi.ts にスラッグがあるコラムだけに出る。
   置き場所は、本文の最初の h2 の節が終わった直後(2つ目の h2 の直前)。本文の一部として、はじめから HTML に入れる。
   見出しは h2 にしない(目次と構造化データに入れない。本文の h2 の並びも変えない)。印刷のときは出さない。
   idOf: 見出しの文から、その節の id を引く(原稿から組むページ用。手で組んだページは data に id を書く)。 */
export default function NayamiIriguchi({ slug, idOf }: { slug: string; idOf?: (heading: string) => string }) {
  const data = NAYAMI_IRIGUCHI[slug];
  if (!data) return null;
  const hrefOf = (to: NayamiTo): string => {
    if ("page" in to) return to.page;
    if (to.id) return `#${to.id}`;
    if (!idOf) throw new Error(`悩みの入口: 行き先の id がありません: ${to.heading}`);
    return `#${idOf(to.heading)}`;
  };
  const hokaHref = hrefOf(data.hoka.to);
  return (
    <aside className="ts-card nayami" aria-labelledby="nayami-title">
      <p className="nayami-audience">{data.audience}</p>
      <p className="ts-sf nayami-title" id="nayami-title" role="heading" aria-level={2}>{/* 2つのまとまりは、それぞれ途中で折り返さない(スマホの幅で「いま、こんなことで／悩んでいませんか」の2行) */}<span>いま、こんなことで</span><span>悩んでいませんか</span></p>
      <ul className="nayami-list">
        {data.nayami.map((item) => (
          <li key={item.id}>
            <NayamiLink slug={slug} nayamiId={item.id} href={hrefOf(item.to)} className="nayami-row">
              <span>{item.text}</span><span aria-hidden="true">›</span>
            </NayamiLink>
          </li>
        ))}
      </ul>
      <div className="nayami-hoka">
        <p className="nayami-hoka-title">どれでもない方の、次の一歩</p>
        <p>{data.hoka.text}</p>
        <NayamiLink slug={slug} href={hokaHref} className="ts-button">{data.hoka.button}</NayamiLink>
      </div>
      <p className="nayami-stage"><Link href="/shinsei">ほかの段階の方は、申請の流れへ</Link></p>
    </aside>
  );
}
