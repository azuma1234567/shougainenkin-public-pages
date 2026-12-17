import { CHECK_OG_ALT, CHECK_OG_CONTENT_TYPE, CHECK_OG_SIZE, checkHubOgImage } from "@/lib/check-og";

export const alt = CHECK_OG_ALT;
export const size = CHECK_OG_SIZE;
export const contentType = CHECK_OG_CONTENT_TYPE;

export default function OpenGraphImage() {
  return checkHubOgImage();
}
