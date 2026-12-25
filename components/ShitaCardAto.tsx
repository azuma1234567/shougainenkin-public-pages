"use client";
import { lazy, Suspense, useEffect, useState } from "react";
import type { Bamen } from "@/data/tanomu";
import type { NayamiCardData } from "@/lib/nayami-iriguchi";

const TanomuCard = lazy(() => import("@/components/tanomu/TanomuCard"));
const NayamiCard = lazy(() => import("@/components/NayamiCard"));

export type ShitaCardProps = { slug: string } & ({ tanomu: Bamen } | { nayami: NayamiCardData });

/* カードの部品(見た目と、頼める先のデータもふくむ)は、ページの表示が終わって、手があいてから読む。
   カードが出るのは記事を読み終えるころなので、最初の表示をおそくしないため。はじめの HTML には、何も入らない。 */
export default function ShitaCardAto(props: ShitaCardProps) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let idle = 0, timer = 0;
    const go = () => {
      /* Safari には requestIdleCallback が無い */
      if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(() => setReady(true), { timeout: 2000 });
      else timer = window.setTimeout(() => setReady(true), 200);
    };
    if (document.readyState === "complete") go(); else window.addEventListener("load", go, { once: true });
    return () => { window.removeEventListener("load", go); if (idle) window.cancelIdleCallback(idle); window.clearTimeout(timer); };
  }, []);
  if (!ready) return null;
  return <Suspense fallback={null}>{"tanomu" in props ? <TanomuCard slug={props.slug} bamen={props.tanomu} /> : <NayamiCard slug={props.slug} {...props.nayami} />}</Suspense>;
}
