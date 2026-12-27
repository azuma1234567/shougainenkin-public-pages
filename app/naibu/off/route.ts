import { naibuResponse } from "@/lib/naibu";

// この端末から、運営者の目印を消す(理由と作りは lib/naibu.ts)。サイトの共通のわくを通さないので、アクセス解析も広告も動かない。
export const dynamic = "force-dynamic";

export function GET(request: Request) {
  return naibuResponse(request, false);
}
