import { notFound } from "next/navigation";
import { CHECK_KINDS, isCheckKind } from "@/lib/check";
import { CHECK_OG_ALT, CHECK_OG_CONTENT_TYPE, CHECK_OG_SIZE, checkOgImage } from "@/lib/check-og";

export const alt = CHECK_OG_ALT;
export const size = CHECK_OG_SIZE;
export const contentType = CHECK_OG_CONTENT_TYPE;

export function generateStaticParams() {
  return CHECK_KINDS.map((kind) => ({ kind }));
}

export default async function OpenGraphImage({ params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  if (!isCheckKind(kind)) notFound();
  return checkOgImage(kind);
}
