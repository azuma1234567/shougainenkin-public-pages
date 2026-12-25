"use client";
import { useEffect, useRef, useState } from "react";
import { IRIGUCHI } from "@/components/tools/MoushitateshoIriguchi";
import { copyText } from "@/lib/copy-text";
import { SITE_URL } from "@/lib/constants";
import { trackMoushitate } from "@/lib/moushitatesho-track";

/* Android の入口の「このページのリンクをコピーする」。?mihon=1 などは付けない、このページそのもののアドレス */
const URL_TO_COPY = `${SITE_URL}/dougu/moushitatesho`;

export default function CopyPageLink() {
  const [result, setResult] = useState<"" | "ok" | "ng">("");
  const field = useRef<HTMLInputElement>(null);
  /* コピーできなかったら、アドレスを選んだ形で見せる */
  useEffect(() => { if (result === "ng") { field.current?.focus(); field.current?.select(); } }, [result]);
  const copy = async () => {
    trackMoushitate("tool_link_copy", {});
    setResult("");     // もう一度押したときも、読み上げに伝わるように、いちど空にする
    setResult((await copyText(URL_TO_COPY)) ? "ok" : "ng");
  };
  return (
    <>
      <button type="button" className="kz-button kz-button-outline" onClick={copy}>{IRIGUCHI.copy}</button>
      {/* 読み上げに伝えるため、空でも置いておく */}
      <p className="mt-iri-copied" role="status">{result === "ok" ? IRIGUCHI.copied : ""}</p>
      {result === "ng" && <input ref={field} className="mt-iri-url" type="text" readOnly value={URL_TO_COPY} aria-label="このページのアドレス" onFocus={(e) => e.currentTarget.select()} />}
    </>
  );
}
