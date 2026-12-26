/* 型のページの原稿(docs/hub-genkou/{name}.md)を、data/hubs/{name}.json の本文(source)の形にする。
   scripts/import-hub-content.mjs(作り直す)と scripts/verify-hub-content.mjs(見くらべる)が、同じものを使う。
   文は1字も変えない。書き方だけを、サイトの型に合わせる。 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

export const HUB_GENKOU_NAMES = ["byoki-tougou", "byoki-chiteki", "byoki-tenkan", "byoki-jinzou-touseki", "byoki-gan", "byoki-shinzou", "byoki-tounyou", "byoki-shitai", "byoki-hattatsu", "byoki-tekiou-fuan", "erabu-jibun-ka-irai", "joukyou-hatachi-mae", "joukyou-hatarakinagara", "joukyou-hitorigurashi", "joukyou-shoubyou-teatekin-kara", "nayami-koushin", "nayami-shikyuu-teishi", "nayami-shindansho-komatta", "nayami-shoshinbi-karute", "nayami-sokyuu", "okane-ikura"];

/* 東さんの原稿のまま置いてある2本 */
const AZUMA = new Set(["nayami-shoshinbi-karute", "nayami-koushin"]);

export function hubGenkou(name, root = process.cwd()) {
  const md = readFileSync(resolve(root, `docs/hub-genkou/${name}.md`), "utf8").replace(/\r\n/g, "\n").trim();
  if (!AZUMA.has(name)) return md;
  /* 「よくある質問」: 「**質問**」と答えのあいだの空行を無くし、「**Q. 質問**」にする */
  const [before, after] = md.split("## よくある質問\n");
  const end = after.indexOf("\n## ");
  return `${before}## よくある質問\n${after.slice(0, end).replace(/^\*\*(.+?)\*\*\n\n/gm, "**Q. $1**\n")}${after.slice(end)}`
    /* 「→ 文（/パス）」の行: かっこを半角にし、続けて並ぶときは1行ずつ分ける */
    .replace(/^(→ .+?)（(\/[^）\s]+)）$/gm, "$1($2)")
    .replace(/^(→ .+)\n(?=→ )/gm, "$1\n\n");
}
