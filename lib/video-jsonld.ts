/* 動画の構造化データ(VideoObject)。YouTube で公開されている動画だけを出す(uploaded が無い動画=限定公開は出さない)。
   題名と説明は、画面に出している文(data/videos.ts)のまま。 */
import { SITE_URL } from "@/lib/constants";
import { ABOUT_PERSON_ID } from "@/lib/seo";
import type { Video } from "@/data/videos";

export function videoJsonLd(video: Video & { label: string; text?: string }): Record<string, unknown>[] {
  if (!video.uploaded || !video.seconds) return [];
  return [{
    "@type": "VideoObject",
    "@id": `https://youtu.be/${video.id}`,
    name: video.title,
    description: video.text ?? `${video.label}。運営者が、自分の経験を話しています。`,
    thumbnailUrl: [`${SITE_URL}${video.thumb}`],
    uploadDate: video.uploaded,
    duration: `PT${video.seconds}S`,
    embedUrl: `https://www.youtube.com/embed/${video.id}`,
    url: `https://www.youtube.com/watch?v=${video.id}`,
    inLanguage: "ja",
    author: { "@id": ABOUT_PERSON_ID },
  }];
}
