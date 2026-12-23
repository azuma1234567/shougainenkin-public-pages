import { kizukiResponse } from "@/lib/kizuki/page";

// 2027年1月6日からの版。それまでは /kizuki/privacy が今の版。1月6日にやることは docs/kizuki-2027-01-06.md。
export const dynamic = "force-static";

export function GET() {
  return kizukiResponse("privacy", "next");
}
