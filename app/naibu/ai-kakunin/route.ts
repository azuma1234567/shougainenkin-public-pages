import { CSS, JS } from "./matome";
import { hasNaibu } from "@/lib/naibu";

/* 本番の住所での、AI の通しの確かめ用(2026-12-28)。**確かめが終わったら、このフォルダごと消す。**
   架空の見本だけを送る。文字を打てる欄は無い。サイトの共通のわくを通さないので、アクセス解析も広告も動かない。
   目印(/naibu/on)は守りではない(だれでも付けられる)。守りは中継サーバーの側: 見本とちがう中身は断る・人の確かめ・全体で1日10回。 */
export const dynamic = "force-dynamic";
const HEADERS = { "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "private, no-store", "Content-Type": "text/html; charset=utf-8" };

export function GET(request: Request) {
  if (!hasNaibu(request.headers.get("cookie"))) return new Response("404", { status: 404, headers: HEADERS });
  return new Response(`<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>確かめ用のページ</title><style>${CSS}</style></head><body><div id="ne"></div><script>${JS}</script></body></html>`, { headers: HEADERS });
}
