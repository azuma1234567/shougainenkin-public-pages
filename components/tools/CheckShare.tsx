"use client";

/* 結果の下の「シェアする」。
   端末のシェアの画面(navigator.share)が使えるときは、それを開く。使えないときは、X・LINE・リンクをコピーの3つを出す。
   シェアするのは、ページのリンク(utm を付ける)と、data/check/texts.ts の短い文だけ。点数や答えは入れない。 */
import { useState } from "react";
import { PAGES, SHARE } from "@/data/check/texts";
import type { CheckKind } from "@/lib/check";
import { trackCheckShare, type ShareMethod } from "@/lib/check-track";
import { SITE_URL } from "@/lib/constants";

export function shareUrl(kind: CheckKind) {
  return `${SITE_URL}${PAGES[kind].path}?utm_source=share&utm_medium=social`;
}

export default function CheckShare({ kind }: { kind: CheckKind }) {
  const [open, setOpen] = useState(false);
  const [copy, setCopy] = useState<"idle" | "copied" | "failed">("idle");
  const url = shareUrl(kind);
  const text = SHARE.text[kind];

  async function share() {
    if (typeof navigator.share === "function") {
      trackCheckShare(kind, "native");
      try {
        await navigator.share({ text, url });
        return;
      } catch (error) {
        /* 自分で閉じたとき(AbortError)は何もしない。ほかの失敗は、3つのボタンを出す */
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    setOpen((v) => !v);
  }

  async function copyLink() {
    trackCheckShare(kind, "copy");
    try {
      await navigator.clipboard.writeText(url);
      setCopy("copied");
    } catch {
      setCopy("failed");
    }
  }

  const track = (method: ShareMethod) => () => trackCheckShare(kind, method);

  return (
    <div className="ck-share">
      <button type="button" className="ck-share-button" aria-expanded={open} onClick={share}>
        {/* 下書き(VResult)の「この結果をシェアする」の印 */}
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3B2E27" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6" />
        </svg>
        {SHARE.button}
      </button>
      {open ? (
        <div className="ck-share-ways">
          <a href={`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer" onClick={track("x")}>
            {SHARE.x}
          </a>
          <a href={`https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" onClick={track("line")}>
            {SHARE.line}
          </a>
          <button type="button" onClick={copyLink}>
            {copy === "copied" ? SHARE.copied : SHARE.copy}
          </button>
        </div>
      ) : null}
      {open && copy === "failed" ? (
        <p className="ck-share-failed" role="alert">
          {SHARE.copyFailed}
          <input type="text" readOnly value={url} onFocus={(e) => e.currentTarget.select()} aria-label={SHARE.copy} />
        </p>
      ) : null}
      <p className="ck-share-note">{SHARE.note}</p>
    </div>
  );
}
