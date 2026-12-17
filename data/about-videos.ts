/* /about に埋め込む、運営者の動画(YouTube)。2026-12-17 に、以前の自己紹介動画(13分15秒の mp4)と入れかえた。
   動画を入れかえるときは、ここだけ直す。
   - id    : YouTube の動画の番号(https://youtu.be/ のうしろ)
   - title : 動画の下に出す題名(YouTube の題名と同じにしておく) */
export const ABOUT_VIDEOS_TITLE = "運営者が話している動画";
export const ABOUT_VIDEOS_LEAD =
  "運営者が、当事者として自分の体験を話しています。個人の体験です。";
export const ABOUT_VIDEOS_NOTICE = "再生すると、YouTubeに接続します。";

export const ABOUT_VIDEOS: { id: string; title: string }[] = [
  { id: "lubJSGs24m0", title: "自分でも思いがけないところで（親に）伝わってしまった話【当事者の話】" },
  { id: "QgR1x-ZYFOA", title: "人の目が気になって足を運ぶのが重かった精神科病院【当事者の話】" },
  { id: "oz-lND4fLCo", title: "実は私は○○だったんです。【当事者が語る。】" },
  { id: "FY1ZFfIi1Ww", title: "【障害年金受給当事者】実際に受給しとんでもないことが発覚しました。" },
];
