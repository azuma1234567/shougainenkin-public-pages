/* サイトに埋め込む、運営者の動画(YouTube)。どのページにどの動画を出すかも、ここで決める。
   動画を入れかえる・場所を変えるときは、ここだけ直す。
   - id    : YouTube の動画の番号(https://youtu.be/ のうしろ)
   - title : 動画の下に出す題名(YouTube の題名と同じにしておく)
   - thumb : 再生を押す前に出す絵。サイトの中に置く(public/img/videos/。横 960px の webp)。
             YouTube の絵の住所(i.ytimg.com)は使わない。再生を押すまで、YouTube と通信しないため。
             3本はアプリと同じ絵(kokoro-care の assets/images/thumb_*.jpg)、FY1ZFfIi1Ww は YouTube の絵を1枚もらったもの。
   どの動画の下にも VIDEO_NOTE を小さく出す(components/YouTubeLite.tsx)。
   ただし /about は、動画ごとには出さず、動画の並びの下に1回だけ出す。 */
export type Video = { id: string; title: string; thumb: string };

const VIDEOS = {
  lubJSGs24m0: { id: "lubJSGs24m0", title: "自分でも思いがけないところで（親に）伝わってしまった話【当事者の話】", thumb: "/img/videos/lubJSGs24m0.webp" },
  "QgR1x-ZYFOA": { id: "QgR1x-ZYFOA", title: "人の目が気になって足を運ぶのが重かった精神科病院【当事者の話】", thumb: "/img/videos/QgR1x-ZYFOA.webp" },
  "oz-lND4fLCo": { id: "oz-lND4fLCo", title: "実は私は○○だったんです。【当事者が語る。】", thumb: "/img/videos/oz-lND4fLCo.webp" },
  FY1ZFfIi1Ww: { id: "FY1ZFfIi1Ww", title: "【障害年金受給当事者】実際に受給しとんでもないことが発覚しました。", thumb: "/img/videos/FY1ZFfIi1Ww.webp" },
} satisfies Record<string, Video>;

export const VIDEO_NOTE = "個人の体験です。再生すると、YouTubeに接続します。";

/* ページごとの動画 */
export const PAGE_VIDEOS: Record<"about" | "checkHub" | "checkConsult" | "kizuki", Video[]> = {
  /* /about の「運営者が話している動画」 */
  about: [VIDEOS.FY1ZFfIi1Ww, VIDEOS["oz-lND4fLCo"]],
  /* /check(セルフチェックの入口)の、3つのカードの下 */
  checkHub: [VIDEOS["oz-lND4fLCo"]],
  /* /check の3つのチェックの結果の「相談」の枠の中(印刷には出さない) */
  checkConsult: [VIDEOS["QgR1x-ZYFOA"]],
  /* /kizuki(アプリの紹介)の「作った人から」の下 */
  kizuki: [VIDEOS.lubJSGs24m0],
};

/* /about の見出しと前置き */
export const ABOUT_VIDEOS_TITLE = "運営者が話している動画";
export const ABOUT_VIDEOS_LEAD = "運営者が、当事者として自分の体験を話しています。";
