// 公開前チェックのうち C-6(sitemap の日付が、ページの中身より古くない)だけを見る。
//   npm run check:sitemap-dates
// サーバーも npm install も要らない(git の履歴をぜんぶ取ってあること)。
// GitHub Actions(.github/workflows/sitemap-dates.yml)が、main への push と main 向けのプルリクエストで流す。
import { appendFileSync } from "node:fs";
import { checkSitemapDates } from "./lib/sitemap-dates-check.mjs";

const { stale, missing, staticCount, hubCount } = await checkSitemapDates();
const bad = [...stale, ...missing];
const lines = bad.length === 0
  ? [`○ サイトマップの日付は、ページの中身より古くありません(静的 ${staticCount} 件・ハブ ${hubCount} 件)。`]
  : [
    `× サイトマップの日付が、ページの中身より古いものが ${bad.length} 件あります。`,
    "",
    ...bad.map((l) => `- ${l}`),
    "",
    "直し方: lib/sitemap-static-dates.ts(ハブは data/hubs/*.json の dateModified)の、上のページの日付を、「中身が変わった日」と同じ日にしてください。",
  ];
console.log(lines.join("\n"));
/* GitHub の画面(実行結果の Summary)にも同じ文を出す */
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## サイトマップの日付\n\n${lines.join("\n")}\n`);
if (bad.length) process.exitCode = 1;
