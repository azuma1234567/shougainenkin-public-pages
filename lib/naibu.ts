/* 運営者の端末の目印(2026-12-28)。目印のある端末からのアクセスを、GA4 で「内部」(traffic_type=internal)として除けるようにする。
   付ける・消す・見る住所は /naibu/on・/naibu/off・/naibu(app/naibu/)。サイトの中からはリンクしない。
   - サーバーの返事(Set-Cookie)で付ける。スクリプトで書く cookie や localStorage は、iPhone の Safari で7日ほどで消えることがある
   - 解析のコード(components/Analytics.tsx)が読むので、HttpOnly は付けない
   - 値は 1 だけ。個人を見分ける番号は入れない
   - 期限は400日。のばす仕組みは無い。切れたら、もう一度 /naibu/on を開く */
export const NAIBU_COOKIE = "naibu";
const MAX_AGE = 400 * 24 * 60 * 60;

export const naibuSetCookie = (on: boolean) => `${NAIBU_COOKIE}=${on ? "1" : ""}; Max-Age=${on ? MAX_AGE : 0}; Path=/; Secure; SameSite=Lax`;

/** cookie の文字(document.cookie や、Cookie の頭)に、目印があるか */
export const hasNaibu = (cookie: string | null | undefined) => (cookie ?? "").split(";").some((part) => part.trim() === `${NAIBU_COOKIE}=1`);

/* 3つの住所の HTML。サイトの共通のわく(app/layout.tsx)を通さないので、アクセス解析も広告も動かない。
   ここに <script> や、外からの読みこみを足さないこと。 */
const TEXT = {
  on: { state: "この端末からのアクセスは、数えません。", button: "数えるようにする", to: "/naibu/off" },
  off: { state: "この端末からのアクセスを、数えます。", button: "数えないようにする", to: "/naibu/on" },
};

const page = ({ state, button, to }: (typeof TEXT)["on"]) => `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${state}</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#F4F8F3;color:#22332B;font-family:-apple-system,BlinkMacSystemFont,"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif;line-height:1.7}
main{max-width:480px;margin:0 auto;padding:48px 20px}
h1{margin:0 0 24px;font-size:20px;line-height:1.6}
h1 span{display:inline-block}
button{width:100%;min-height:56px;border:1px solid #2F6B4F;border-radius:8px;background:#2F6B4F;color:#fff;font:inherit;font-size:17px;font-weight:700;cursor:pointer}
button:focus-visible{outline:3px solid #2F6B4F;outline-offset:2px}
</style>
</head>
<body>
<main>
<h1>${state.replace(/、(.*)$/, "、<span>$1</span>")}</h1>
<form action="${to}"><button>${button}</button></form>
</main>
</body>
</html>
`;

const HEADERS = { "X-Robots-Tag": "noindex, nofollow", "Cache-Control": "private, no-store" };

/** set を渡すと、目印を付ける(true)・消す(false)。渡さないと、いまどちらかを見せるだけ */
export function naibuResponse(request: Request, set?: boolean): Response {
  /* ブラウザの先読みでは、付けたり消したりしない(断ると、開いたときに読み直してくれる) */
  const early = ["sec-purpose", "purpose", "x-purpose", "x-moz"].some((name) => /prefetch|prerender|preview/i.test(request.headers.get(name) ?? ""));
  if (early) return new Response(null, { status: 503, headers: HEADERS });

  const on = set ?? hasNaibu(request.headers.get("cookie"));
  return new Response(page(on ? TEXT.on : TEXT.off), {
    headers: { ...HEADERS, "Content-Type": "text/html; charset=utf-8", ...(set === undefined ? {} : { "Set-Cookie": naibuSetCookie(set) }) },
  });
}
