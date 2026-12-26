import { plainText } from "@/lib/hub-content";
import { HUB_NUMBERS } from "@/data/hub-numbers";
import { apply2026Amounts } from "@/data/amounts";

/* 病気・状況・悩み・お金・頼み方・受給後のページの原稿を、画面の部品に分ける(2026-12-19。design/site-2026-12/Disease.html)。
   変えるのは、並べる順番と見た目だけ。文は1字も変えない(scripts では、前の版と1字ずつくらべて確かめる)。
   - 「つまずいたところ」の章は、1つずつ枠にする
   - 「次の一歩」(「今日、ひとつだけするなら」も同じ)の章は、本文の下の緑の帯へ。その中の「関連コラム」は行、「しんどくなったら」は枠にする
   - 「出典」は、本文のいちばん後ろ */

export type HubLink = { href: string; title: string; note?: string };
export type HubPart =
  | { kind: "text"; source: string }
  | { kind: "stumble"; intro: string; items: string[] };
export type HubLayout = {
  parts: HubPart[];
  /* 目次に使う、画面と同じ順番の原稿 */
  outline: string;
  next: { heading: string; blocks: { go: boolean; source: string }[]; related: string; columns: HubLink[] | null; columnsSource: string; tired: string } | null;
};

const ONLY_LINK = /^→ \[[^\]]+\]\([^)\s]+\)$/;

/* ### で始まる小さな章を取り出す。見つからなければ空 */
function takeSub(source: string, heading: string): [rest: string, body: string] {
  const at = source.search(new RegExp(`^### ${heading}[ \\t]*$`, "m"));
  if (at < 0) return [source, ""];
  const after = source.slice(at).replace(/^.*\n?/, "");
  const end = after.search(/^### /m);
  return [source.slice(0, at) + (end < 0 ? "" : after.slice(end)), (end < 0 ? after : after.slice(0, end)).trim()];
}

/* つまずきの章を、1つずつに分ける。題の書き方は「### 題」「**題。** 文」「- **題。** 文」の3つ */
function stumbleItems(body: string): { intro: string; items: string[] } | null {
  const marks = [/^### /, /^\*\*[^*]+\*\*/, /^- \*\*[^*]+\*\*/];
  const lines = body.split("\n");
  for (const mark of marks) {
    const heads = lines.flatMap((line, i) => (mark.test(line) ? [i] : []));
    if (heads.length < 2) continue;
    const items = heads.map((from, n) => lines.slice(from, heads[n + 1] ?? lines.length).join("\n").replace(/^- /, "").replace(/\n---\s*$/, "").trim())
      .map((item) => item.replace(/^(\*\*[^*]+\*\*)\s*(?=\S)/, "$1\n\n"));
    return { intro: lines.slice(0, heads[0]).join("\n").trim(), items };
  }
  return null;
}

export function hubLayout(body: string): HubLayout {
  const sections = body.split(/^(?=## )/m).filter((section) => section.trim());
  const headingOf = (section: string) => /^## (.*)/.exec(section)?.[1].trim() ?? "";
  const main: string[] = [];
  let sources = "";
  let next = "";
  for (const section of sections) {
    const heading = headingOf(section);
    if (/(?:次の一歩|今日、ひとつだけするなら)$/.test(heading)) next = section;
    else if (heading.startsWith("出典")) sources += section;
    else main.push(section);
  }

  const parts: HubPart[] = [];
  for (const section of main) {
    const heading = headingOf(section);
    const items = /つまずいた/.test(heading) ? stumbleItems(section.replace(/^.*\n/, "")) : null;
    const last = parts.at(-1);
    if (items) parts.push({ kind: "text", source: `## ${heading}\n\n${items.intro}\n` }, { kind: "stumble", ...items });
    else if (last?.kind === "text") last.source += section;
    else parts.push({ kind: "text", source: section });
  }

  let layoutNext: HubLayout["next"] = null;
  if (next) {
    const heading = headingOf(next);
    let rest = next.replace(/^.*\n/, "");
    let columnsSource: string, tired: string, sub: string;
    [rest, columnsSource] = takeSub(rest, "関連コラム");
    [rest, tired] = takeSub(rest, "しんどくなったら");
    [rest, sub] = takeSub(rest, "出典");
    if (sub) sources += `## 出典\n${sub}\n`;
    const related = /^関連: .*$/m.exec(rest)?.[0] ?? "";
    if (related) rest = rest.replace(related, "");
    /* 行き先だけの行(→ …)は、枠の中で1行ずつ大きく出す */
    const blocks: { go: boolean; source: string }[] = [];
    for (const line of rest.split("\n")) {
      const go = ONLY_LINK.test(line.trim());
      const last = blocks.at(-1);
      if (last && !go && !last.go) last.source += `\n${line}`;
      else if (line.trim() && line.trim() !== "---") blocks.push({ go, source: line });
    }
    const rows = columnsSource.split("\n").filter((line) => line.trim()).map((line) => /^- \[([^\]]+)\]\((\/[^)\s]+)\)(.*)$/.exec(line.trim()));
    const columns = rows.length > 0 && rows.every((row) => row) ? rows.map((row) => ({ title: row![1], href: row![2], note: row![3].trim() || undefined })) : null;
    layoutNext = { heading, blocks, related, columns, columnsSource, tired };
  }

  if (sources) parts.push({ kind: "text", source: sources });
  return { parts, outline: [...main, sources, next.replace(/^### [\s\S]*/m, "")].join("\n"), next: layoutNext };
}

/* 大事な数字2つ(data/hub-numbers.ts)。数字も説明も、そのページの文のまま。
   本文が変わって合わなくなったら、ビルドで止める(古い数字だけが大きく残るのを防ぐ) */
export function hubNumbers(path: string, source: string): { value: string; label: string }[] {
  const flat = (text: string) => plainText(text).replace(/[\s|]+/g, "");
  const body = flat(source);
  return (HUB_NUMBERS[path] ?? []).map(([value, label]) => {
    const item = { value: apply2026Amounts(value), label: apply2026Amounts(label) };
    for (const text of [item.value, item.label]) if (!body.includes(flat(text))) throw new Error(`${path}: 大きく出す数字の文が、本文にありません: ${text}`);
    return item;
  });
}
