import type { Metadata } from "next";
import { CHECK_PUBLISHED } from "@/data/check/texts";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { pageMetadata } from "@/lib/seo";

/* トップ(/)と /check のページの題名(title・og:title・twitter:title)は、うしろにサイトの名前(｜障害年金申請サポート)を付けない。
   lib/seo.ts は変えない(ほかのページの題名を1字も変えないため)。pageMetadata の absoluteTitle を使い、
   og と twitter の題名だけ、ここで上書きする。
   画像は同じ場所の opengraph-image.tsx が出すので、サイト共通の画像(OG_IMAGE)は入れない。トップだけは image で渡す。
   公開するまで(CHECK_PUBLISHED が false の間)は、検索に出さない。 */
export type ShareImage = { url: string; width: number; height: number; alt: string };

export function checkMetadata({ title, description, path, image }: { title: string; description: string; path: string; image?: ShareImage }): Metadata {
  const url = `${SITE_URL}${path}`;
  const images = image ? { images: [image] } : {};
  return {
    ...pageMetadata({ title, description, path, absoluteTitle: true }),
    openGraph: { title, description, type: "website", siteName: SITE_NAME, url, locale: "ja_JP", ...images },
    twitter: { card: "summary_large_image", title, description, ...images },
    ...(CHECK_PUBLISHED ? {} : { robots: { index: false, follow: false } }),
  };
}
