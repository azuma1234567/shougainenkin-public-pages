/* /dougu/moushitatesho の入口の、iPhone 用と Android 用の部品(2026-12-26)。文は運営者の指示のまま。
   ここは "use client" を付けない。2か所で同じものを使うため:
   - app/dougu/moushitatesho/page.tsx … 文字の形にして、画面を描く前のスクリプトに持たせる(lib/moushitatesho-early.ts)
   - MoushitateshoTool.tsx … 部品が動きはじめたら、同じ形で置きかえる
   見出しやボタンを直したら、両方に同じように効く。 */
import type { ReactNode } from "react";
import { appStoreLink } from "@/lib/constants";

export const IRIGUCHI = {
  browser: "このままブラウザで書く",
  mihon: "見本で試す（保存されません）",
  copy: "このページのリンクをコピーする",
  copied: "コピーしました",
} as const;

/* ページの下の App Store のボタン(components/AppCta.tsx)と、同じ行き先 */
export const APP_CT = "スマホで、質問に答えながら申立書を書く";
const APP_BUTTON = "App Store で、アプリを入れる（無料）";

/* iPhone・iPad: h1 のすぐ下の、アプリの枠 */
export function IphoneFrame() {
  return (
    <section className="mt-iri mt-iri-app" aria-labelledby="mt-iri-app">
      <h2 id="mt-iri-app">iPhone の方は、<wbr />アプリが<wbr />書きやすいです</h2>
      <p>申立書は、1回では書き終わりません。アプリなら、書いた所までが自動で残ります。下書きを、少しずつ進められます。</p>
      <ul>
        <li>途中でやめても、続きから書ける</li>
        <li>質問に答えていくと、様式に入っていく</li>
      </ul>
      <a className="kz-button" href={appStoreLink(APP_CT)} target="_blank" rel="noopener noreferrer external" data-place="tool_top" aria-label={`${APP_BUTTON}（新しいタブで開きます）`}>
        <span>App Store で、<wbr />アプリを入れる<wbr />（無料）</span>
      </a>
    </section>
  );
}

/* iPhone・iPad: 「このままブラウザで書く」の下の小さい字(2026-12-26)。
   根拠: Safari は、7日間さわらなかったサイトの、スクリプトで書いた保存データ(下書きを入れている localStorage もふくむ)を消す。
   https://webkit.org/tracking-prevention/ の「7-Day Cap on All Script-Writeable Storage」。Android には出さない */
export function BrowserNote() {
  return <p className="mt-small">ブラウザの下書きは、<wbr />しばらく開かないと<wbr />消えることがあります。</p>;
}

/* Android: h1 のすぐ下の文 */
export function AndroidLead() {
  return <p className="mt-iri-lead">ブラウザだけで入力できます。エクセルやソフトは要りません。</p>;
}

/* Android: 「はじめる」の下の枠。copy は、動くほうのボタン(動きはじめる前は、形だけのボタン) */
export function AndroidFrame({ copy = <button type="button" className="kz-button kz-button-outline">{IRIGUCHI.copy}</button> }: { copy?: ReactNode }) {
  return (
    <div className="mt-iri-android">
      <section className="mt-iri" aria-labelledby="mt-iri-pc">
        <h2 id="mt-iri-pc">スマホだと書きにくい場合があります。</h2>
        <p>申立書は、1回では書き終わりません。パソコンがあれば、同じ画面をパソコンで開くと書きやすいです。</p>
        {copy}
      </section>
      <p className="mt-small">アプリは iPhone 用です。Android 版は今開発中です。</p>
    </div>
  );
}
