import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // searchParams を読むページ(/jitsurei・/gokai)は動的描画になり、Next 15 のメタデータのストリーミングで
  // <title>・description・canonical・robots が <body> に出ていた。Google は <body> の canonical を見ないので、
  // サチコで /jitsurei?case=… が「重複(正規ページの指定なし)」になっていた(2026-12-10)。全 UA に <head> で返す。
  htmlLimitedBots: /.*/,
  // 誤解カードのOG画像が同梱フォント(lib/fonts)を読むため、関数バンドルに含める。
  outputFileTracingIncludes: {
    "/gokai/[slug]/opengraph-image": ["./lib/fonts/*.ttf"],
    "/check/opengraph-image": ["./lib/fonts/*.ttf"],
    "/check/[kind]/opengraph-image": ["./lib/fonts/*.ttf"],
  },
  // AI クローラー方針(2026-09-15): RSL 1.0 のライセンス文書(public/license.xml)を仕様どおりの media type で返し、
  // 全ページに Link ヘッダでライセンスの場所を示す。HTML の <link rel="license"> は重複になるので入れない。
  async headers() {
    return [
      {
        source: "/license.xml",
        headers: [{ key: "Content-Type", value: "application/rsl+xml; charset=utf-8" }],
      },
      {
        source: "/:path*",
        headers: [{ key: "Link", value: '<https://shougainenkin-note.net/license.xml>; rel="license"; type="application/rsl+xml"' }],
      },
    ];
  },
  async redirects() {
    return [
      // Vercel の既定ドメインは本番ドメインへ恒久リダイレクト(SEO 2026-09-23 §1)。
      // Googlebot が vercel.app 側を巡回していたため。プレビュー(*-git-*.vercel.app)は host が違うので対象外。
      {
        source: "/:path*",
        has: [{ type: "host", value: "shougainenkin-public-pages.vercel.app" }],
        destination: "https://shougainenkin-note.net/:path*",
        permanent: true,
      },
      {
        source: "/dougu",
        destination: "/shinsei",
        statusCode: 301,
      },
      // 「申請の流れ」記事はトップページ(親ページ)へ統合したため恒久リダイレクト
      {
        source: "/columns/shinsei-nagare",
        destination: "/shinsei",
        permanent: true,
      },
      // 初診日の3ページを、困りごと別の1本にまとめた(2026-12-26)。同じ表が lib/tensou.ts にある(検査が見る)。
      {
        source: "/columns/shoshinbi-wakaranai",
        destination: "/nayami/shoshinbi-karute",
        statusCode: 301,
      },
      {
        source: "/columns/shoshinbi-karute-nashi",
        destination: "/nayami/shoshinbi-karute",
        statusCode: 301,
      },
      // 「行くべきか、迷っているとき」を、入口のLP(/tsuin)にまとめた(2026-12-27)。同じ表が lib/tensou.ts にある(検査が見る)。
      {
        source: "/tsuin/mayou",
        destination: "/tsuin",
        statusCode: 301,
      },
      // 道具ページの名称を /dougu に統一。旧候補URLは301で引き継ぐ。
      {
        source: "/tsukuru",
        destination: "/dougu",
        statusCode: 301,
      },
      {
        source: "/tsukuru/:path*",
        destination: "/dougu/:path*",
        statusCode: 301,
      },
    ];
  },
};

export default nextConfig;
