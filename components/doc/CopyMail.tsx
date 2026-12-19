"use client";

/* お問い合わせのメールアドレスを、押すとコピーする(/support)。コピーできないブラウザでは、上の行のアドレスを自分で写せる */
import { useState } from "react";

export default function CopyMail({ mail }: { mail: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(mail);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  return (
    <p className="sp-copy">
      <button type="button" onClick={copy}>メールアドレスをコピーする</button>
      <span role="status">{copied ? "コピーしました" : ""}</span>
    </p>
  );
}
