"use client";

/* 結果の下の「シェアする」。
   端末のシェアの画面(navigator.share)が使えるときは、それを開く。使えないときは、X・LINE・リンクをコピーの3つを出す。
   シェアするのは、ページのリンク(utm を付ける)と、data/check/texts.ts の短い文だけ。点数や答えは入れない。
   before: 左どなりに並べるボタン(印刷する)。 */
import { useState, type ReactNode } from "react";
import { PAGES, SHARE } from "@/data/check/texts";
import type { CheckKind } from "@/lib/check";
import { trackCheckShare, type ShareMethod } from "@/lib/check-track";
import { SITE_URL } from "@/lib/constants";

export function shareUrl(kind: CheckKind) {
  return `${SITE_URL}${PAGES[kind].path}?utm_source=share&utm_medium=social`;
}

export default function CheckShare({ kind, before }: { kind: CheckKind; before: ReactNode }) {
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
      <div className="ck-buttons">
        {before}
        <button type="button" className="kz-button kz-button-outline" aria-expanded={open} onClick={share}>
          {SHARE.button}
        </button>
      </div>
      {open ? (
        <div className="ck-share-ways">
          <a className="kz-button kz-button-outline" href={`https://x.com/intent/post?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`} target="_blank" rel="noopener noreferrer" onClick={track("x")}>
            {SHARE.x}
          </a>
          <a className="kz-button kz-button-outline" href={`https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" onClick={track("line")}>
            {SHARE.line}
          </a>
          <button type="button" className="kz-button kz-button-outline" onClick={copyLink}>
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
      <p className="kz-note ck-share-note">{SHARE.note}</p>
    </div>
  );
}
