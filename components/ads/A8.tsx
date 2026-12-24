import type { ReactNode } from "react";
import "./ads.css";

/* A8.net の広告リンク(掲載サイト「こころチェック」。2026-12-24 に取得したコード)。
   コードは取得したまま出す。リンクの中の文・rel・計測用の画像(1×1)は、書きかえない・消さない。
   変えてよいのは「自由テキスト」の素材(dodaチャレンジ)のリンクの文だけ。ボタンの形は CSS で付ける。
   広告を置くのは、/soudan・/jukyuugo/hataraku・/tsuin/fukushoku の3ページだけ。 */
const CODES = {
  kimochi: `<a href="https://px.a8.net/svt/ejp?a8mat=4BC3YR+G3W9J6+5OI8+5YZ76" rel="nofollow">オンラインカウンセリング「Kimochi」</a>
<img border="0" width="1" height="1" src="https://www14.a8.net/0.gif?a8mat=4BC3YR+G3W9J6+5OI8+5YZ76" alt="">`,
  atgp: `<a href="https://px.a8.net/svt/ejp?a8mat=4BC3YR+FXCHVM+3UNE+15OK2A" rel="nofollow">【atGPジョブトレ】</a>
<img border="0" width="1" height="1" src="https://www19.a8.net/0.gif?a8mat=4BC3YR+FXCHVM+3UNE+15OK2A" alt="">`,
  doda: `<a href="https://px.a8.net/svt/ejp?a8mat=4BC3YR+FTRW8Y+47GS+60WN6" rel="nofollow">面談について見る</a>
<img border="0" width="1" height="1" src="https://www12.a8.net/0.gif?a8mat=4BC3YR+FTRW8Y+47GS+60WN6" alt="">`,
  atgpUtsu: `<a href="https://px.a8.net/svt/ejp?a8mat=4BC3YR+FWR29U+3UNE+BWVTE" rel="nofollow">【atGPジョブトレ うつ症状コース】</a>
<img border="0" width="1" height="1" src="https://www18.a8.net/0.gif?a8mat=4BC3YR+FWR29U+3UNE+BWVTE" alt="">`,
  miratore: `<a href="https://px.a8.net/svt/ejp?a8mat=4BC3YR+FYJD36+47GS+BZ0Z6" rel="nofollow">パーソルチャレンジ・ミラトレ</a>
<img border="0" width="1" height="1" src="https://www16.a8.net/0.gif?a8mat=4BC3YR+FYJD36+47GS+BZ0Z6" alt="">`,
} as const;

export type A8Id = keyof typeof CODES;

/* 広告のボタン。before は、ボタンのすぐ上に置くふつうの文(リンクの文を変えられない会社で使う) */
export function A8Button({ id, before, first }: { id: A8Id; before?: string; first?: string }) {
  return (
    <div className="ad-go">
      {first ? <p>{first}</p> : null}
      {before ? <p>{before}</p> : null}
      <div className="ad-a8" dangerouslySetInnerHTML={{ __html: CODES[id] }} />
    </div>
  );
}

/* 広告の表示(景品表示法のステマ規制)。ページのいちばん上に1回、広告の枠のいちばん上に1回。
   枠に入れられない場所のボタンには、すぐ上に小さく「広告」と出す(2026-12-24 に整理) */
export const AD_TOP = "このページには、広告（アフィリエイト広告）が含まれます。";
export const AD_FRAME = "ここから下は、当サイトが紹介料を受け取る広告です。";
export const AD_MARK = "広告";
export const AD_KENGAKU = "見学については、下のページで見られます";
export const AD_KIMOCHI = "くわしい内容と申し込みは、下のページで見られます";

export const AdTop = () => <p className="ad-top">{AD_TOP}</p>;
/* 広告のまとまり。囲む線は無い(2026-12-24 にやめた)。いちばん上に広告だという文を1回だけ出す。会社の説明・ボタン・その広告の質問を中に入れる */
export function AdFrame({ children }: { children: ReactNode }) {
  return (
    <div className="ad-frame">
      <p className="ad-frame-note">{AD_FRAME}</p>
      {children}
    </div>
  );
}

/* 枠の外に残るボタン(上と同じ会社のコードを、もう一度使う)。すぐ上に小さく「広告」と出す */
export function AdOutside({ id, before }: { id: A8Id; before?: string }) {
  return (
    <div className="ad-go">
      {before ? <p>{before}</p> : null}
      <p className="ad-mark">{AD_MARK}</p>
      <div className="ad-a8" dangerouslySetInnerHTML={{ __html: CODES[id] }} />
    </div>
  );
}

/* 広告の会社1社ぶんの箱 */
export function AdCard({ name, lines, list, id, before }: { name: string; lines?: string[]; list?: string[]; id: A8Id; before?: string }) {
  return (
    <div className="ad-card">
      <h3>{name}</h3>
      {lines?.map((line) => <p key={line}>{line}</p>)}
      {list ? <ul>{list.map((item) => <li key={item}>{item}</li>)}</ul> : null}
      <A8Button id={id} before={before} />
    </div>
  );
}

/* 文をそのまま1行ずつ並べる箱(指示の文を1字も変えずに出す) */
export function Lines({ list }: { list: string[] }) {
  return <ul className="ad-lines">{list.map((item) => <li key={item}>{item}</li>)}</ul>;
}
