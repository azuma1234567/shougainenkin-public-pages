import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { TSUIN_NAME } from "@/lib/entrance";
import { ABOUT_PERSON_ID, ABOUT_PUBLISHER_ID, authorPersonJsonLd, breadcrumbJsonLd, faqJsonLd, pageMetadata } from "@/lib/seo";

/* 通院ガイド(/tsuin とその下、/dougu/shoubyou)。設計は docs/design/tsuin/ の12枚(2026-12-24)。
   入口(/tsuin)は、はじめて心療内科・精神科に行く人向けのLP(2026-12-27。/tsuin/mayou はここにまとめて転送)。
   - 「通院ガイド」は、コードの中だけの呼び名。画面とパンくずに出す名前は、TSUIN_NAME(lib/entrance.ts)
   - 題名(title・og:title・twitter:title)は、うしろにサイトの名前を付けない
   - 確認日・更新日・公開日は画面に出さない(構造化データにだけ入れる)
   - パンくずは構造化データだけ(ホーム > TSUIN_NAME > 各ページ)。画面には「← 一覧にもどる」を出す */
export const TSUIN_PATH = "/tsuin";
export { TSUIN_NAME };
/* 記事3枚(通院歴・診察時間・病名)の構造化データに入れる日付。公開した日 */
export const TSUIN_PUBLISHED = "2026-12-24";

/* 既存のページ(/soudan・/check)から通院ガイドへつなぐ行。題はメニューの名前、説明は前の入口の冒頭の文のまま */
export const TSUIN_ROW = { href: TSUIN_PATH, title: TSUIN_NAME, note: "心療内科・精神科に行こうか考えはじめた時から、長く通う時まで。" };
/* 障害年金の入口(/shougainenkin)から、LPの「もう通っている方へ」の節へつなぐ行。文は、その節の見出しと説明のまま(2026-12-27 運営者の指示) */
export const KAYOU_ROW = { href: `${TSUIN_PATH}#kayotteiru`, title: "もう通っている方へ", note: "通いはじめてから出てくる悩みを、時期ごとにまとめています。" };
/* 「よくある誤解」の会社に知られるカードから、通院ガイドの同じ話題へつなぐ行 */
export const SHIRARERU_ROW = { href: "/tsuin/shirareru", title: "通院は、会社に知られる？", note: "伝わる場面と、伝わらない場面" };

/* 「ほかの無料のツール」と llms.txt で使う、傷病手当金ツールの名前と紹介文(運営者の指定。2026-12-24) */
export const SHOUBYOU = {
  path: "/dougu/shoubyou",
  name: "傷病手当金の目安",
  blurb: "いつまで、いくら受け取れるか。支給がはじまった日と月給を入れると、目安が出ます。",
};

/* 題名と説明文(各ページの metadata と llms.txt で使う)。並びは、悩みの時期の順。
   /tsuin はLPの見本の <title> と説明文のまま(2026-12-27)。9〜12 は設計の <title> と説明文のまま。2〜7 の題名は docs/design/tsuin/README.md の表、説明文は運営者の指定(2026-12-24) */
export const TSUIN_PAGES: Record<string, { title: string; description: string }> = {
  "/tsuin": {
    title: "はじめての心療内科・精神科｜行くべきか迷ったら。行く基準、予約、当日の流れ",
    description: "心療内科・精神科に、はじめて行く人へ。「甘えかもしれない」「予約の電話が怖い」「親に言えない」。行く前に引っかかることと、がまんを続けるとどうなるか、当日の流れをまとめました。",
  },
  "/tsuin/tsuinreki": {
    title: "精神科・心療内科の通院歴はバレる？保険に入れない？住宅ローン・就職への影響",
    description: "精神科・心療内科の通院歴が影響するのは、新しく保険に入るときと住宅ローンを組むとき。就職で会社に伝わることはありません。保険の告知、団信、ワイド団信、フラット35まで、公的な資料をもとに説明します。",
  },
  "/tsuin/shinsatsu-jikan": {
    title: "精神科の診察時間が5分なのはなぜ？カウンセリングとの違い",
    description: "精神科・心療内科の診察は、2回目から約8割が5〜10分で終わります。短い理由を国の資料から説明し、診察とカウンセリングの違い、無料で話せる窓口をまとめました。",
  },
  "/tsuin/byoumei": {
    title: "精神科・心療内科で病名（診断名）を教えてくれないのはなぜ？3つの理由",
    description: "精神科や心療内科で病名を教えてくれないのは、隠しているのではなく、まだ決められないことがほとんどです。厚生労働省の説明と、3つの理由、あとから病名が変わるわけをまとめました。",
  },
  "/tsuin/itsumade": {
    title: "心療内科・精神科はいつまで通う？薬が怖い、意味ないと感じたとき",
    description: "心療内科・精神科にいつまで通うのか、薬が怖い、通いはじめて悪くなった気がする、通う意味がない気がする。通院中によくある不安に、短く答えます。",
  },
  "/tsuin/seido": {
    title: "精神科・心療内科に通院している人が使える4つの制度｜自立支援医療・傷病手当金・手帳・障害年金",
    description: "精神科・心療内科に通院している人が使える4つの制度。医療費が1割になる自立支援医療、傷病手当金、手帳、障害年金を、いつから使えるかと一緒にまとめました。",
  },
  "/tsuin/kyushoku": {
    title: "適応障害・うつで休職を考えたとき｜診断書が出たその日から休める",
    description: "適応障害やうつで休職を考えたときの流れ。診断書が出たらその日から休めること、会社とのやりとり、休んでいる間のお金、復職までを、状況ごとにまとめました。",
  },
  /* 休職のあとの道(2026-12-24 に足した。広告のあるページ。題名と説明文は運営者の指定) */
  "/tsuin/fukushoku": {
    title: "休職のあと、元の働き方に戻るのが怖いとき｜リワークと就労移行支援",
    description: "休んだあと、いきなり元どおりに戻るのが怖い人へ。休職中か退職後かで分かれる道と、無料で使える窓口をまとめました。",
  },
  "/tsuin/shindansho": {
    title: "心療内科・精神科で診断書をもらうには｜休職、傷病手当金、障害年金",
    description: "心療内科・精神科で診断書をもらうときに知っておくこと。休職、傷病手当金、障害年金で、書いてもらう紙がちがいます。費用と、もらったあとの注意もまとめました。",
  },
  "/dougu/shoubyou": {
    title: "傷病手当金はいつまで・いくら？日付と月給で目安を計算",
    description: "傷病手当金は、いつまで、いくら受け取れるか。支給がはじまった日と月給を入れると、終わる日と1日あたりの目安が出ます。入力は送信しません。",
  },
  "/tsuin/shirareru": {
    title: "心療内科・精神科の通院は会社にバレる？伝わる場面と伝わらない場面",
    description: "心療内科・精神科の通院は、会社にバレるのか。病院から連絡がいくことはありません。医療費のお知らせ、傷病手当金、自立支援医療など、伝わる場面を分けて説明します。",
  },
  "/tsuin/awanai": {
    title: "心療内科・精神科が合わないとき｜病院を変える前に知っておくこと",
    description: "心療内科・精神科が合わないと感じたら、病院や先生は変えてかまいません。先生と合わない、良くならない、通うのが大変。状況ごとの動き方と、変える前に知っておくことをまとめました。",
  },
};

/* 通院ガイドのページか(頭・足・llms.txt・公開前の検査で使う) */
export const isTsuinPath = (path: string) => path === TSUIN_PATH || path.startsWith(`${TSUIN_PATH}/`) || path === "/dougu/shoubyou";

export function tsuinMetadata({ title, description, path }: { title: string; description: string; path: string }): Metadata {
  const url = `${SITE_URL}${path}`;
  const base = pageMetadata({ title, description, path, absoluteTitle: true });
  return {
    ...base,
    openGraph: { ...base.openGraph, title, description, type: "website", siteName: SITE_NAME, url, locale: "ja_JP" },
    twitter: { ...base.twitter, title, description },
  };
}

const HOME = { name: "ホーム", path: "/" };
const GUIDE = { name: TSUIN_NAME, path: TSUIN_PATH };
const bare = <T extends { "@context": string }>({ "@context": _c, ...rest }: T) => rest;

export type TsuinFaq = { q: string; a: string[] };

/* 1ページに1つの構造化データ。パンくずは全ページ、FAQ は質問の形のページだけ、Article は記事3枚だけ */
export function tsuinJsonLd({ path, name, faqs, article, video = [] }: {
  path: string;
  /* パンくずのいちばん下の名前(ページの見出し)。入口では渡さない */
  name?: string;
  faqs?: TsuinFaq[];
  article?: { headline: string; description: string };
  /* 動画の情報(lib/video-jsonld.ts が作ったもの) */
  video?: Record<string, unknown>[];
}) {
  const url = `${SITE_URL}${path}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      ...(article ? [{
        "@type": "Article",
        "@id": `${url}#article`,
        url,
        headline: article.headline,
        description: article.description,
        datePublished: TSUIN_PUBLISHED,
        dateModified: TSUIN_PUBLISHED,
        inLanguage: "ja",
        author: { "@id": ABOUT_PERSON_ID },
        publisher: { "@id": ABOUT_PUBLISHER_ID },
        mainEntityOfPage: url,
      }] : []),
      bare(breadcrumbJsonLd(name ? [HOME, GUIDE, { name, path }] : [HOME, GUIDE])),
      /* 質問と答えは、画面の文のまま(答えは段落をそのままつなぐ) */
      ...(faqs && faqs.length > 0 ? [bare(faqJsonLd(faqs.map((f) => ({ question: f.q, answer: f.a.join("") }))))] : []),
      ...video,
      ...(article ? [authorPersonJsonLd] : []),
    ],
  };
}
