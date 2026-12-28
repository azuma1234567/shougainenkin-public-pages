/* llms.txt(監査 §4-6 / T6、docs/seo-2026-09-08-instructions.md §1)。
   収録するのは sitemap と同じ URL 集合。sitemap() をそのまま使うので、ページが増減すれば追随する
   (sitemap から外しているページ = lib/sitemap-excluded.ts のものは、ここにも出ない)。
   題名と説明は、すでにサイトのどこかにある文言だけを使う。ここで新しく書かない。
   効果が実証された仕組みではないが、置く手間が小さいので置いておく。 */
import sitemap from "@/app/sitemap";
import { SITE_URL } from "@/lib/constants";
import { COLUMNS } from "@/lib/columns";
import { HUBS } from "@/lib/hubs";
import { KIZUKI_APP, KIZUKI_PATH } from "@/lib/kizuki/app";
import { HUB_CONTENT } from "@/lib/hub-content";
import { HUB_HINTS, HUB_INDEX } from "@/lib/hub-index";
import { GOKAI } from "@/data/gokai";
import { TOOLS } from "@/data/dougu";
import { MORITA_ARTICLES, moritaPath } from "@/lib/morita";
import { HUB as CHECK_HUB, PAGES as CHECK_PAGES } from "@/data/check/texts";
import { SOUDAN } from "@/data/soudan/texts";
import { NENKIN_PATH } from "@/lib/entrance";
import { NENKIN_APP } from "@/lib/nenkin-app";
import { isTsuinPath, SHOUBYOU, TSUIN_NAME, TSUIN_PAGES } from "@/lib/tsuin";

export const dynamic = "force-static";

/* 一覧・法務のページ。題名は各ページの metadata の title をそのまま写している
   (app/jitsurei/page.tsx の TITLE、app/about/page.tsx の title など)。 */
const STATIC_TITLES: Record<string, string> = {
  /* 2つの入口(2026-12-18 サイト刷新)。トップは頭のサイト名、障害年金の入口はページの見出し */
  "/": "こころチェック",
  [NENKIN_PATH]: "障害年金申請をサポート",
  "/soudan": SOUDAN.title,
  "/jitsurei": "結論が変わった実例｜障害年金の公開裁決例",
  "/columns": "障害年金の申請準備コラム",
  "/about": "運営者情報",
  "/support": "お問い合わせ・サポート",
  "/quality": "情報の作り方と、訂正の記録",
  "/privacy": "プライバシーポリシー",
  "/terms": "利用規約",
  "/ads": "広告掲載について",
  [NENKIN_APP.path]: NENKIN_APP.title,
  "/app/privacy": "アプリのプライバシーポリシー",
  "/app/terms": "アプリの利用規約",
  [KIZUKI_PATH]: `${KIZUKI_APP.name}｜無料のiPhoneアプリ`,
  /* こころのセルフチェック。題名は data/check/texts.ts の title(ページの <title> と同じ) */
  "/check": CHECK_HUB.title,
  ...Object.fromEntries(Object.values(CHECK_PAGES).map((page) => [page.path, page.title])),
};

/* 説明を付けるページ。文は、そのページの下書き(画面)と説明文のまま */
const STATIC_DESCRIPTIONS: Record<string, string> = {
  "/": "早く気づいて、早く相談する。それが、回復へのいちばんの近道です。",
  [NENKIN_PATH]: "通院していて、仕事や生活に支障が続いているときに使える制度です。申請する手順を紹介いたします。",
  "/soudan": SOUDAN.description,
  [NENKIN_APP.path]: NENKIN_APP.description,
  "/check": CHECK_HUB.description,
  ...Object.fromEntries(Object.values(CHECK_PAGES).map((page) => [page.path, page.description])),
};

const toolByPath = new Map(Object.values(TOOLS).map((tool) => [tool.path, tool]));
const columnBySlug = new Map(COLUMNS.map((column) => [column.slug, column]));
const gokaiBySlug = new Map(GOKAI.map((card) => [card.slug, card]));
const hubLabel = new Map(HUBS.map((hub) => [hub.path, hub.label]));
const moritaByPath = new Map(MORITA_ARTICLES.map((a) => [moritaPath(a), a]));
const indexKind = (path: string) => path.slice(1) as keyof typeof HUB_INDEX;

/* 1行分の「題名」と「説明」を、既にある文言から引く。見つからなければ説明なし。 */
function entryFor(path: string): { title: string; description?: string } {
  /* 通院ガイド。題名と説明は各ページの metadata と同じ(lib/tsuin.ts)。傷病手当金ツールだけは、一覧用の名前と紹介文 */
  if (path === SHOUBYOU.path) return { title: SHOUBYOU.name, description: SHOUBYOU.blurb };
  const tsuin = TSUIN_PAGES[path];
  if (tsuin) return tsuin;
  const tool = toolByPath.get(path);
  if (tool) return { title: tool.name, description: tool.blurb };

  const hub = HUB_CONTENT[path];
  if (hub) return { title: hub.title, description: HUB_HINTS[path] };

  if (path.startsWith("/columns/")) {
    const column = columnBySlug.get(path.slice("/columns/".length));
    if (column) return { title: column.title, description: column.description };
  }
  /* 森田療法の区画。題名と説明は lib/morita.ts のもの(STATIC_TITLES には書かない) */
  const morita = moritaByPath.get(path);
  if (morita) return { title: morita.title, description: morita.description };
  if (path.startsWith("/gokai/")) {
    const card = gokaiBySlug.get(path.slice("/gokai/".length));
    if (card) return { title: card.misconception, description: card.truth };
  }
  if (!path.includes("/", 1) && HUB_INDEX[indexKind(path)]) {
    const spec = HUB_INDEX[indexKind(path)];
    return { title: spec.title, description: spec.description };
  }
  const staticTitle = STATIC_TITLES[path];
  if (staticTitle) return { title: staticTitle, description: STATIC_DESCRIPTIONS[path] };

  return { title: hubLabel.get(path) ?? path };
}

const line = (path: string) => {
  const { title, description } = entryFor(path);
  return `- [${title}](${SITE_URL}${path === "/" ? "" : path})${description ? `: ${description}` : ""}`;
};

export function GET() {
  const paths = sitemap().map((entry) => String(entry.url).replace(SITE_URL, "") || "/");
  const pick = (test: (path: string) => boolean) => paths.filter(test).map(line);

  /* sitemap の URL を、どれかの節に必ず1回だけ入れる(節に当てはまらないものは「主要ページ」へ)。 */
  const isTool = (path: string) => toolByPath.has(path);
  const isHub = (path: string) => !isTool(path) && Boolean(HUB_CONTENT[path]);
  const isGokaiCard = (path: string) => path.startsWith("/gokai/");
  const isColumn = (path: string) => path.startsWith("/columns/");
  /* こころチェックの入口側(トップ・セルフチェック・相談・受診・アプリの紹介・運営者情報) */
  const isKokoro = (path: string) => path === "/" || path === "/soudan" || path === "/about" || path === KIZUKI_PATH || path === "/check" || path.startsWith("/check/");
  const isTsuin = (path: string) => isTsuinPath(path);
  const isMain = (path: string) => !isKokoro(path) && !isTsuin(path) && !isTool(path) && !isHub(path) && !isGokaiCard(path) && !isColumn(path);

  const body = `# 障害年金申請サポート

> 入口が2つあるサイトです。
> 「こころチェック」は、ストレス・うつ・不安のセルフチェックと、相談・受診の案内です。点数は診断ではありません。
> 「障害年金申請サポート」は、障害年金について、公的資料の出典と確認日をつけて説明しています。
> 公開されている裁決例の原文つきの実例と、自分の場合を確かめる機能を置いています。
> 社労士事務所などの一覧は、おすすめや保証ではありません。

障害年金のページには、その記述の出典(法令・厚生労働省・日本年金機構の公表資料)と確認日を書いています。
金額は令和8年度の年金額です。制度は変わるため、最後は年金事務所で確認してください。

## こころチェック

${pick(isKokoro).join("\n")}

## ${TSUIN_NAME}

${pick(isTsuin).join("\n")}

## 障害年金申請サポートの主要ページ

${pick(isMain).join("\n")}

## 機能(入力はブラウザの中だけで処理します。申立書の道具でAIを使うときだけ、同意のうえで、答えを外部に送ります)

${pick(isTool).join("\n")}

## 病気・状況・困りごと・お金から探す

${pick(isHub).join("\n")}

## よくある誤解

${pick(isGokaiCard).join("\n")}

## 記事

${pick(isColumn).join("\n")}

## 一覧

- [sitemap.xml](${SITE_URL}/sitemap.xml)
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
