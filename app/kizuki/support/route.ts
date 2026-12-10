import { kizukiResponse } from "@/lib/kizuki/page";

// サイトの共通のわくを通さずに HTML を返す(理由は lib/kizuki/page.ts)。ビルドのときに1回だけ作る。
export const dynamic = "force-static";

export function GET() {
  return kizukiResponse("support");
}
