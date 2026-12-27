"use client";

/* 結果の下の「シェアする」(2026-12-27 作り直し)。
   押すと、まず「シェアされる文」を見せる。結果(区分)を入れるかどうかは、本人が選ぶ。はじめは「入れない」。
   「この文でシェアする」で、端末のシェアの画面(navigator.share)が使えるときは、それを開く。使えないときは、X・LINE・リンクをコピーの3つを出す。
   シェアするのは、ページのリンク(utm を付ける)と、画面に出ている文だけ。点数や答えは入れない。文は data/check/texts.ts の SHARE。
   before: 左どなりに並べるボタン(印刷する)。
   band: 文に入れてよい区分の名前。null のときは選ぶ所を出さず、結果を入れない文だけでシェアする(lib/check.ts の canShareResult)。 */
import { useId, useState, type ReactNode } from "react";
import { Choice } from "@/components/tools/CheckChoice";
import { SHARE } from "@/data/check/texts";
import type { CheckKind } from "@/lib/check";
import { shareHref, shareText, shareUrl } from "@/lib/check-share";
import { trackCheckShare } from "@/lib/check-track";

export default function CheckShare({ kind, band, before }: { kind: CheckKind; band: string | null; before: ReactNode }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [chosen, setChosen] = useState(false);
  const [ways, setWays] = useState(false);
  const [copy, setCopy] = useState<"idle" | "copied" | "failed">("idle");
  const withResult = chosen && band !== null;
  const url = shareUrl(kind);
  const text = shareText(kind, withResult ? band : null);

  async function share() {
    if (typeof navigator.share === "function") {
      trackCheckShare(kind, "native", withResult);
      try {
        await navigator.share({ text, url });
        return;
      } catch (error) {
        /* 自分で閉じたとき(AbortError)は何もしない。ほかの失敗は、3つのボタンを出す */
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    setWays((v) => !v);
  }

  /* X と LINE は、リンク(<a>)にしない。リンクの住所には文(区分をふくむ)が入るので、
     アクセス解析の「押した外のリンクの住所を自動で送る」機能がオンになっても、区分が送られないようにするため */
  const send = (to: "x" | "line") => () => {
    trackCheckShare(kind, to, withResult);
    window.open(shareHref(to, text, url), "_blank", "noopener,noreferrer");
  };

  async function copyLink() {
    trackCheckShare(kind, "copy", withResult);
    try {
      await navigator.clipboard.writeText(url);
      setCopy("copied");
    } catch {
      setCopy("failed");
    }
  }

  return (
    <div className="ck-share">
      <div className="ck-buttons">
        {before}
        <button type="button" className="kz-button kz-button-outline" aria-expanded={open} aria-controls={`${id}-panel`} onClick={() => setOpen((v) => !v)}>
          {SHARE.button}
        </button>
      </div>
      <div id={`${id}-panel`} className="kz-card ck-share-panel" hidden={!open}>
        {band !== null ? (
          <fieldset className="ck-choices ck-share-choices" aria-label={SHARE.chooseLabel}>
            <Choice name={`${id}-result`} label={SHARE.without} on={!chosen} onChange={() => setChosen(false)} />
            <Choice name={`${id}-result`} label={SHARE.with.replace("{区分}", band)} on={chosen} onChange={() => setChosen(true)} />
          </fieldset>
        ) : null}
        <h3>{SHARE.textTitle}</h3>
        <div className="ck-share-text" aria-live="polite">
          <p>{text}</p>
          <p className="ck-share-url">{url}</p>
        </div>
        <button type="button" className="kz-button ck-share-go" aria-expanded={ways} onClick={share}>
          {SHARE.go}
        </button>
        {ways ? (
          <div className="ck-share-ways">
            <button type="button" className="kz-button kz-button-outline" onClick={send("x")}>{SHARE.x}</button>
            <button type="button" className="kz-button kz-button-outline" onClick={send("line")}>{SHARE.line}</button>
            <button type="button" className="kz-button kz-button-outline" onClick={copyLink}>{copy === "copied" ? SHARE.copied : SHARE.copy}</button>
          </div>
        ) : null}
        {ways && copy === "failed" ? (
          <p className="ck-share-failed" role="alert">
            {SHARE.copyFailed}
            <input type="text" readOnly value={url} onFocus={(e) => e.currentTarget.select()} aria-label={SHARE.copy} />
          </p>
        ) : null}
        <p className="kz-note ck-share-note">{SHARE.note}</p>
      </div>
    </div>
  );
}
