"use client";

/* YouTube の軽い埋め込み。はじめは絵(サムネイル)だけを出し、押した人にだけ YouTube のプレーヤーを読みこむ
   (ページを開いただけでは、YouTube のプレーヤーを読みこまない)。
   JavaScript が動かないときは、絵が YouTube へのふつうのリンクになる。
   どの動画の下にも、題名と、決まった注意書き(data/videos.ts の VIDEO_NOTE)を出す。 */
import { useState } from "react";
import { VIDEO_NOTE } from "@/data/videos";
import "./youtube-lite.css";

export default function YouTubeLite({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <figure className="yt-lite">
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
            <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" loading="lazy" width={480} height={360} />
            <span className="yt-lite-play" aria-hidden="true" />
          </a>
        )}
      </div>
      <figcaption>
        {title}
        <small className="yt-note">{VIDEO_NOTE}</small>
      </figcaption>
    </figure>
  );
}
