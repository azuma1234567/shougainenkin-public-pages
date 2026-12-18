"use client";

/* YouTube の軽い埋め込み。はじめは絵(サムネイル)だけを出し、押した人にだけ YouTube のプレーヤーを読みこむ。
   絵はサイトの中のもの(data/videos.ts の thumb)なので、再生を押すまで、YouTube・Google のどのサーバーとも通信しない。
   JavaScript が動かないときは、絵が YouTube へのふつうのリンクになる。
   どの動画の下にも、題名と、決まった注意書き(data/videos.ts の VIDEO_NOTE)を出す。 */
import { useState } from "react";
import { VIDEO_NOTE } from "@/data/videos";
import "./youtube-lite.css";

/* note: 動画の下の注意書きを出すか。動画を並べるページ(/about)は false にして、並びの下に1回だけ出す
   card: 白い枠のカードにする(2026-12-18 の下書きの形)。題名の上に label、下に text を出す
   first: 開いてすぐ見える所の動画。絵を先に読みこむ */
export default function YouTubeLite({ id, title, thumb, note = true, card, first = false }: { id: string; title: string; thumb: string; note?: boolean; card?: { label: string; text: string }; first?: boolean }) {
  const [playing, setPlaying] = useState(false);
  return (
    <figure className={`yt-lite${card ? " yt-card" : ""}`}>
      <div className="yt-lite-frame">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <a
            href={`https://youtu.be/${id}`}
            aria-label={`動画を再生する：${title}`}
            onClick={(e) => {
              e.preventDefault();
              setPlaying(true);
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={thumb} srcSet={`${thumb.replace(/\.webp$/, "-720.webp")} 720w, ${thumb} 960w`} sizes="(max-width: 760px) 92vw, 720px" alt="" loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : undefined} width={960} height={540} />
            <span className="yt-lite-play" aria-hidden="true" />
          </a>
        )}
      </div>
      <figcaption>
        {card ? (
          <>
            <span className="yt-card-label">{card.label}</span>
            <span className="yt-card-title">{title}</span>
            <span className="yt-card-text">{card.text}</span>
          </>
        ) : title}
        {note ? <small className="yt-note">{VIDEO_NOTE}</small> : null}
      </figcaption>
    </figure>
  );
}
