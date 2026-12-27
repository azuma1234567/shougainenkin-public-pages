/* サイトに埋め込む、運営者の動画(YouTube)。どのページにどの動画を出すかも、ここで決める。
   動画を入れかえる・場所を変えるときは、ここだけ直す。
   - id    : YouTube の動画の番号(https://youtu.be/ のうしろ)
   - title : YouTube の題名と同じにしておく控え。サイトの上には、下の VIDEO_CARDS と ABOUT_VIDEOS で、【】の所を除いた題名を必ず付けて出す(2026-12-20)
   - thumb : 再生を押す前に出す絵。サイトの中に置く(public/img/videos/。横 960px の webp と、スマホ用に横 720px の「-720.webp」、
             /about の小さな行用に横 336px の「-336.webp」の3枚組)。
             YouTube の絵の住所(i.ytimg.com)は使わない。再生を押すまで、YouTube と通信しないため。
             3本はアプリと同じ絵(kokoro-care の assets/images/thumb_*.jpg)、FY1ZFfIi1Ww は YouTube の絵を1枚もらったもの。
   どの動画の下にも VIDEO_NOTE を小さく出す(components/YouTubeLite.tsx)。
   ただし /about(小さな行)は、動画ごとには出さず、動画の並びの下に1回だけ出す。 */
/* uploaded・seconds: YouTube で公開されている動画だけに入れる(2026-12-22 に YouTube で確かめた値)。検索エンジンと AI 向けの
   動画の情報(VideoObject。lib/video-jsonld.ts)に使う。限定公開の動画には入れない(検索に出さないため)。 */
export type Video = { id: string; title: string; thumb: string; uploaded?: string; seconds?: number };

const VIDEOS = {
  lubJSGs24m0: { id: "lubJSGs24m0", title: "自分でも思いがけないところで（親に）伝わってしまった話【当事者の話】", thumb: "/img/videos/lubJSGs24m0.webp", uploaded: "2026-12-10T04:24:33-08:00", seconds: 45 },
  "QgR1x-ZYFOA": { id: "QgR1x-ZYFOA", title: "人の目が気になって足を運ぶのが重かった精神科病院【当事者の話】", thumb: "/img/videos/QgR1x-ZYFOA.webp", uploaded: "2026-12-10T01:43:02-08:00", seconds: 79 },
  "oz-lND4fLCo": { id: "oz-lND4fLCo", title: "実は私は○○だったんです。【当事者が語る。】", thumb: "/img/videos/oz-lND4fLCo.webp", uploaded: "2026-12-10T01:26:05-08:00", seconds: 70 },
  FY1ZFfIi1Ww: { id: "FY1ZFfIi1Ww", title: "【障害年金受給当事者】実際に受給しとんでもないことが発覚しました。", thumb: "/img/videos/FY1ZFfIi1Ww.webp" },
} satisfies Record<string, Video>;

export const VIDEO_NOTE = "個人の体験です。再生すると、YouTubeに接続します。";

/* 2026-12-18 サイト刷新のページに出す、枠つきの動画。題名・札・説明は design/site-2026-12/ の下書きのまま
   (題名は、YouTube の題名から【】の所を除いたもの)。 */
export type VideoCard = Video & { label: string; text: string };
const CHECK_VIDEO: VideoCard = {
  ...VIDEOS["oz-lND4fLCo"],
  title: "実は私は○○だったんです。",
  label: "測る前に・運営者の話",
  text: "性格が変わったと思っていたら、○○でした。気づいたきっかけをお話いたします。",
};
export const VIDEO_CARDS = {
  /* トップ(/)と、セルフチェックの入口(/check) */
  top: CHECK_VIDEO,
  check: CHECK_VIDEO,
  /* 相談・受診(/soudan) */
  soudan: {
    ...VIDEOS["QgR1x-ZYFOA"],
    title: "人の目が気になって足を運ぶのが重かった精神科病院",
    label: "受診を迷うときに・運営者の話",
    text: "放っておくと、どうなっていくのか。運営者が、受診するまでのことを話しています。",
  },
  /* はじめて病院に行く人向けのLP(/tsuin)。文は見本のまま。text のうしろに VIDEO_NOTE をつないで、見本の1段落になる */
  tsuin: {
    ...VIDEOS["QgR1x-ZYFOA"],
    title: "人の目が気になって、足を運ぶのが重かった精神科病院",
    label: "受診を迷うときに・運営者の話",
    text: "放っておくと、どうなっていくのか。",
  },
  /* 3つのチェックの結果(目安をこえたときだけ。印刷には出さない) */
  result: {
    ...VIDEOS.lubJSGs24m0,
    title: "自分でも思いがけないところで（親に）伝わってしまった話",
    label: "結果を見たあとに・運営者の話",
    text: "心療内科に行くのが重かった運営者が、足を運ぶきっかけになった話です。",
  },
  /* アプリの紹介(/kizuki)の「作った人から」の下。札は design/site-2026-12/App.html の下書きのまま */
  kizuki: {
    ...VIDEOS.lubJSGs24m0,
    title: "自分でも思いがけないところで（親に）伝わってしまった話",
    label: "作った人の話",
    text: "心療内科に行くのが重かった運営者が、足を運ぶきっかけになった話です。",
  },
  /* 障害年金の申請を検討している人向けのLP(/shougainenkin)。文は見本のまま。text のうしろに VIDEO_NOTE をつないで、見本の1段落になる */
  nenkin: {
    ...VIDEOS.FY1ZFfIi1Ww,
    title: "実際に受給しとんでもないことが発覚しました。",
    label: "申請を考えるときに・運営者の話",
    text: "受給して4年目に分かったこと。",
  },
  /* 受給が始まってから(/jukyuugo) */
  jukyuugo: {
    ...VIDEOS.FY1ZFfIi1Ww,
    title: "実際に受給しとんでもないことが発覚しました。",
    label: "受給が決まったあとに・運営者の話",
    text: "障害年金を受給したときに分かったことを、運営者が話しています。",
  },
} satisfies Record<string, VideoCard>;

/* 運営者情報(/about)の「動画で、経験を話しています」。左に小さな絵を置いた行で並べる。
   札と題名は design/site-2026-12/About.html の下書きのまま。 */
export type VideoRow = Video & { label: string };
export const ABOUT_VIDEOS: VideoRow[] = [
  { ...VIDEOS["oz-lND4fLCo"], title: "実は私は○○だったんです。", label: "気づいたきっかけ" },
  { ...VIDEOS["QgR1x-ZYFOA"], title: "人の目が気になって足を運ぶのが重かった精神科病院", label: "受診するまで" },
  { ...VIDEOS.lubJSGs24m0, title: "自分でも思いがけないところで（親に）伝わってしまった話", label: "まわりに伝わったとき" },
];
