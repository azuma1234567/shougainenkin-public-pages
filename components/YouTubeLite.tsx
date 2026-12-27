"use client";

/* YouTube の軽い埋め込み。はじめは絵(サムネイル)だけを出し、押した人にだけ YouTube のプレーヤーを読みこむ。
   絵はサイトの中のもの(data/videos.ts の thumb)なので、再生を押すまで、YouTube・Google のどのサーバーとも通信しない。
   JavaScript が動かないときは、絵が YouTube へのふつうのリンクになる。
   どの動画の下にも、題名と、決まった注意書き(data/videos.ts の VIDEO_NOTE)を出す。 */
import { useState, type ReactNode } from "react";
import { VIDEO_NOTE } from "@/data/videos";
import "./youtube-lite.css";

/* note: 動画の下の注意書きを出すか
   card: 白い枠のカードにする(2026-12-18 の下書きの形)。題名の上に label、下に text を出す
   bare: 下の題名と注意書きを出さない(ページの側で、見出しと文を書くとき。/tsuin)
   first: 開いてすぐ見える所の動画。絵を先に読みこむ */
export default function YouTubeLite({ id, title, thumb, note = true, card, bare = false, first = false }: { id: string; title: string; thumb: string; note?: boolean; card?: { label: string; text: string }; bare?: boolean; first?: boolean }) {
  const [playing, setPlaying] = useState(false);
  return (
    <figure className={`yt-lite${card ? " yt-card" : ""}`}>
      <div className="yt-lite-frame">
        {playing ? <Player id={id} title={title} /> : (
          <PlayLink id={id} title={title} onPlay={() => setPlaying(true)}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={thumb} srcSet={`${thumb.replace(/\.webp$/, "-720.webp")} 720w, ${thumb} 960w`} sizes="(max-width: 760px) 92vw, 720px" alt="" loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} width={960} height={540} />
            <span className="yt-lite-play" aria-hidden="true" />
          </PlayLink>
        )}
      </div>
      {bare ? null : <figcaption>
        {card ? (
          <>
            <span className="yt-card-label">{card.label}</span>
            <span className="yt-card-title">{title}</span>
            <span className="yt-card-text">{card.text}</span>
          </>
        ) : title}
        {note ? <small className="yt-note">{VIDEO_NOTE}</small> : null}
      </figcaption>}
    </figure>
  );
}

/* 左に小さな絵、右に札と題名の行(運営者情報 /about)。押すと、その行が開いて、枠の幅いっぱいで再生する。
   注意書き(VIDEO_NOTE)は、行の並びの下に、ページの側で1回だけ出す */
export function YouTubeRow({ id, title, thumb, label }: { id: string; title: string; thumb: string; label: string }) {
  const [playing, setPlaying] = useState(false);
  const text = (
    <span className="yt-row-text">
      <span className="yt-row-label">{label}</span>
      <span className="yt-row-title">{title}</span>
    </span>
  );
  return (
    <div className={`yt-lite yt-row${playing ? " is-playing" : ""}`}>
      {playing ? (
        <>
          <div className="yt-lite-frame"><Player id={id} title={title} /></div>
          {text}
        </>
      ) : (
        <PlayLink id={id} title={title} onPlay={() => setPlaying(true)}>
          <span className="yt-row-thumb">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={thumb.replace(/\.webp$/, "-336.webp")} alt="" loading="lazy" width={336} height={189} />
            <span className="yt-lite-play" aria-hidden="true" />
          </span>
          {text}
        </PlayLink>
      )}
    </div>
  );
}

function Player({ id, title }: { id: string; title: string }) {
  return (
    <iframe
      src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
      title={title}
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowFullScreen
    />
  );
}

/* 押すまでは、YouTube へのふつうのリンク。押すと、その場で再生する */
function PlayLink({ id, title, onPlay, children }: { id: string; title: string; onPlay: () => void; children: ReactNode }) {
  return (
    <a
      href={`https://youtu.be/${id}`}
      aria-label={`動画を再生する：${title}`}
      onClick={(e) => {
        e.preventDefault();
        onPlay();
      }}
    >
      {children}
    </a>
  );
}
