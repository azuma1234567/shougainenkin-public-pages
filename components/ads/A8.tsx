import type { ReactNode } from "react";
import "./ads.css";

/* 広告のリンク。A8.net(掲載サイト「こころチェック」。2026-12-24 に取得)と、レントラックス(2026-12-25 に運営者から受け取った6件)。
   コードは受け取ったまま出す。リンクの中の文・rel・計測用の画像(1×1)は、書きかえない・消さない。
   変えてよいのは「自由テキスト」の素材(dodaチャレンジ)のリンクの文だけ。ボタンの形は CSS で付ける。
   広告を置くのは、/soudan・/jukyuugo/hataraku・/tsuin/fukushoku の3ページだけ。 */
const CODES = {
  atgp: `<a href="https://px.a8.net/svt/ejp?a8mat=4BC3YR+FXCHVM+3UNE+15OK2A" rel="nofollow">【atGPジョブトレ】</a>
<img border="0" width="1" height="1" src="https://www19.a8.net/0.gif?a8mat=4BC3YR+FXCHVM+3UNE+15OK2A" alt="">`,
  doda: `<a href="https://px.a8.net/svt/ejp?a8mat=4BC3YR+FTRW8Y+47GS+60WN6" rel="nofollow">面談について見る</a>
<img border="0" width="1" height="1" src="https://www12.a8.net/0.gif?a8mat=4BC3YR+FTRW8Y+47GS+60WN6" alt="">`,
  atgpUtsu: `<a href="https://px.a8.net/svt/ejp?a8mat=4BC3YR+FWR29U+3UNE+BWVTE" rel="nofollow">【atGPジョブトレ うつ症状コース】</a>
<img border="0" width="1" height="1" src="https://www18.a8.net/0.gif?a8mat=4BC3YR+FWR29U+3UNE+BWVTE" alt="">`,
  miratore: `<a href="https://px.a8.net/svt/ejp?a8mat=4BC3YR+FYJD36+47GS+BZ0Z6" rel="nofollow">パーソルチャレンジ・ミラトレ</a>
<img border="0" width="1" height="1" src="https://www16.a8.net/0.gif?a8mat=4BC3YR+FYJD36+47GS+BZ0Z6" alt="">`,
  /* ここから下は、レントラックス */
  anycure: `<img src="https://www.rentracks.jp/adx/p.gifx?idx=0.76763.396116.10922.15609&dna=176990" border="0" height="1" width="1"><a href="https://www.rentracks.jp/adx/r.html?idx=0.76763.396116.10922.15609&dna=176990" rel="nofollow noopener" target="_blank">エニキュア</a>`,
  kimochi: `<img src="https://www.rentracks.jp/adx/p.gifx?idx=0.76763.396116.9387.13332&dna=155393" border="0" height="1" width="1"><a href="https://www.rentracks.jp/adx/r.html?idx=0.76763.396116.9387.13332&dna=155393" rel="nofollow noopener" target="_blank">Kimochi（キモチ）</a>`,
  kamomile: `<img src="https://www.rentracks.jp/adx/p.gifx?idx=0.76763.396116.5978.8651&dna=110554" border="0" height="1" width="1"><a href="https://www.rentracks.jp/adx/r.html?idx=0.76763.396116.5978.8651&dna=110554" rel="nofollow noopener" target="_blank">かもみーる</a>`,
  uraraka: `<img src="https://www.rentracks.jp/adx/p.gifx?idx=0.76763.396116.4603.6791&dna=91380" border="0" height="1" width="1"><a href="https://www.rentracks.jp/adx/r.html?idx=0.76763.396116.4603.6791&dna=91380" rel="nofollow noopener" target="_blank">【URARAKA(ウララカ)】</a>`,
  kizuki: `<img src="https://www.rentracks.jp/adx/p.gifx?idx=0.76763.396116.8481.12009&dna=142383" border="0" height="1" width="1"><a href="https://www.rentracks.jp/adx/r.html?idx=0.76763.396116.8481.12009&dna=142383" rel="nofollow noopener" target="_blank">【キズキビジネスカレッジ】</a>`,
  koyoubank: `<img src="https://www.rentracks.jp/adx/p.gifx?idx=0.76763.396116.5792.8405&dna=108392" border="0" height="1" width="1"><a href="https://www.rentracks.jp/adx/r.html?idx=0.76763.396116.5792.8405&dna=108392" rel="nofollow noopener" target="_blank">障害者雇用バンク</a>`,
} as const;

export type AdId = keyof typeof CODES;

/* クリックの計測(GA4 の ad_click)に送る名前。components/Analytics.tsx が data-ad-name を読む */
const AD_NAMES: Partial<Record<AdId, string>> = { atgpUtsu: "atgp_utsu" };

/* 受け取ったコードを、そのまま出す箱 */
const AdCode = ({ id }: { id: AdId }) => <div className="ad-a8" data-ad-name={AD_NAMES[id] ?? id} dangerouslySetInnerHTML={{ __html: CODES[id] }} />;

/* 広告のボタン。before は、ボタンのすぐ上に置くふつうの文(リンクの文を変えられない会社で使う) */
export function AdButton({ id, before }: { id: AdId; before?: string }) {
  return (
    <div className="ad-go">
      {before ? <p>{before}</p> : null}
      <AdCode id={id} />
    </div>
  );
}

/* 広告の表示(景品表示法のステマ規制)。ページのいちばん上に1回、広告の枠のいちばん上に1回。
   枠に入れられない場所のボタンには、すぐ上に小さく「広告」と出す(2026-12-24 に整理) */
export const AD_TOP = "このページには、広告が含まれます。";
export const AD_FRAME = "ここから下は、当サイトが紹介料を受け取る広告です。";
export const AD_MARK = "広告";
export const AD_KENGAKU = "見学については、下のページで見られます";

export const AdTop = () => <p className="ad-top">{AD_TOP}</p>;
/* 広告のまとまり。囲む線は無い(2026-12-24 にやめた)。いちばん上に広告だという文を1回だけ出す。会社の説明・ボタン・その広告の質問を中に入れる。
   title は、まとまり全体の見出し(h3)。付けたときは、中の AdCard に sub を付けて h4 にする */
export function AdFrame({ title, id, children }: { title?: string; id?: string; children: ReactNode }) {
  return (
    <div className="ad-frame" id={id}>
      <p className="ad-frame-note">{AD_FRAME}</p>
      {title ? <h3 className="ad-frame-title">{title}</h3> : null}
      {children}
    </div>
  );
}

/* 枠の外に残るボタン(上と同じ会社のコードを、もう一度使う)。すぐ上に小さく「広告」と出す */
export function AdOutside({ id, before }: { id: AdId; before?: string }) {
  return (
    <div className="ad-go">
      {before ? <p>{before}</p> : null}
      <p className="ad-mark">{AD_MARK}</p>
      <AdCode id={id} />
    </div>
  );
}

/* 広告の会社1社ぶんの箱。name は見出し(会社の名前か、どんな人向けかの1行) */
export function AdCard({ name, lines, list, id, before, sub = false }: { name: string; lines?: string[]; list?: string[]; id: AdId; before?: string; sub?: boolean }) {
  const Heading = sub ? "h4" : "h3";
  return (
    <div className="ad-card">
      <Heading>{name}</Heading>
      {lines?.map((line) => <p key={line}>{line}</p>)}
      {list ? <ul>{list.map((item) => <li key={item}>{item}</li>)}</ul> : null}
      <AdButton id={id} before={before} />
    </div>
  );
}

/* 文をそのまま1行ずつ並べる箱(指示の文を1字も変えずに出す) */
export function Lines({ list }: { list: string[] }) {
  return <ul className="ad-lines">{list.map((item) => <li key={item}>{item}</li>)}</ul>;
}
