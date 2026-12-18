import YouTubeLite from "@/components/YouTubeLite";
import type { VideoCard as Card } from "@/data/videos";
import { rise } from "./Parts";

/* 動画のカード(data/videos.ts の VIDEO_CARDS)。押すまで YouTube につながない(components/YouTubeLite.tsx) */
export default function VideoCard({ video, i = 0, now = false }: { video: Card; i?: number; now?: boolean }) {
  return (
    <div {...rise(i, now)}>
      <YouTubeLite id={video.id} title={video.title} thumb={video.thumb} first={now} card={{ label: video.label, text: video.text }} />
    </div>
  );
}
