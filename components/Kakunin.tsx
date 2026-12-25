"use client";
import { lazy, Suspense, useEffect, useState } from "react";
import { isKakunin } from "@/lib/kakunin";

/* 確認用の一覧(中身は components/KakuninList.tsx)。ふだんは、一覧のファイルも読みこまない */
const KakuninList = lazy(() => import("@/components/KakuninList"));
export default function Kakunin() {
  const [on, setOn] = useState(false);
  useEffect(() => setOn(isKakunin()), []);
  return on ? <Suspense fallback={null}><KakuninList /></Suspense> : null;
}
