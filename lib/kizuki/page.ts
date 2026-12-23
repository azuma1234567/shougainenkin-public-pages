import { readFileSync } from "node:fs";
import path from "node:path";

/* アプリ「こころのストレスチェック・メンタル日記」用の3ページ(/kizuki/support・/kizuki/privacy・/kizuki/terms)。
   アプリの利用者が Safari で開くページなので、サイトの共通のわく(app/layout.tsx)を通さない。
   Route Handler で HTML をそのまま返すことで、次の3つを守る:
   - アクセス解析(components/Analytics.tsx)を動かさない
   - 広告(AdSense)のスクリプトを出さない
   - 障害年金のメニュー・フッターを出さない
   アプリのプライバシーポリシーに「このページでは、アクセス解析と広告を使いません」と書いてある。
   ここに <script> や外部の読み込み(フォント・画像・計測)を足さないこと。
   本文は content/kizuki/*.md。アプリ側の docs の写しで、一字も変えない。 */

export type KizukiPage = "support" | "privacy" | "terms";

const APP_NAME = "こころのストレスチェック・メンタル日記";

const NAV: { page: KizukiPage; label: string }[] = [
  { page: "support", label: "サポート" },
  { page: "privacy", label: "プライバシーポリシー" },
  { page: "terms", label: "利用規約" },
];

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** 文の中の URL とメールアドレスを押せるようにし、**太い字** を太くする。文は変えない。
    [文](/kizuki/…) は、この3ページの中へのリンクにする(文はそのまま出す。サポートページの「4をご覧ください」など)。 */
function inline(text: string): string {
  const pattern = /\[([^\]\n]+)\]\((\/kizuki\/(?:support|privacy|terms)(?:#[a-z0-9-]+)?)\)|https?:\/\/[A-Za-z0-9._~\/-]+|[A-Za-z0-9._-]+@[A-Za-z0-9.-]+/g;
  let html = "";
  let from = 0;
  for (const match of text.matchAll(pattern)) {
    const found = match[0];
    const index = match.index ?? 0;
    html += bold(text.slice(from, index));
    if (match[1] !== undefined && match[2] !== undefined) {
      html += `<a href="${escapeHtml(match[2])}">${bold(match[1])}</a>`;
    } else {
      const href = found.includes("@") ? `mailto:${found}` : found;
      html += `<a href="${escapeHtml(href)}">${escapeHtml(found)}</a>`;
    }
    from = index + found.length;
  }
  return html + bold(text.slice(from));
}

function bold(text: string): string {
  return text
    .split("**")
    .map((part, i) => (i % 2 === 1 ? `<strong>${escapeHtml(part)}</strong>` : escapeHtml(part)))
    .join("");
}

const cells = (line: string) =>
  line
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());

/** Markdown の形の本文を HTML にする。行のはじめの記号を、見出しや箇条書きの形に置きかえるだけ。 */
export function renderBody(source: string): string {
  const out: string[] = [];
  let paragraph: string[] = [];
  let list: { tag: "ul" | "ol"; items: string[] } | null = null;
  let table: { header: string[]; rows: string[][] } | null = null;

  const flush = () => {
    if (paragraph.length > 0) {
      out.push(`<p>${paragraph.map(inline).join("<br>")}</p>`);
      paragraph = [];
    }
    if (list) {
      out.push(`<${list.tag}>${list.items.map((item) => `<li>${inline(item)}</li>`).join("")}</${list.tag}>`);
      list = null;
    }
    if (table) {
      const head = table.header.map((cell) => `<th scope="col">${inline(cell)}</th>`).join("");
      const rows = table.rows
        .map((row) => `<tr>${row.map((cell, i) => (i === 0 ? `<th scope="row">${inline(cell)}</th>` : `<td>${inline(cell)}</td>`)).join("")}</tr>`)
        .join("");
      out.push(`<table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table>`);
      table = null;
    }
  };

  for (const line of source.split("\n")) {
    const numbered = /^(\d+)\. (.*)$/.exec(line);
    if (line.trim() === "") {
      flush();
    } else if (line.startsWith("### ")) {
      flush();
      out.push(`<h3>${inline(line.slice(4))}</h3>`);
    } else if (line.startsWith("## ")) {
      flush();
      /* 「## 4. …」のような番号つきの見出しには、リンクの行き先(id="s4")を付ける。文は変えない */
      const number = /^(\d+)\. /.exec(line.slice(3))?.[1];
      out.push(`<h2${number ? ` id="s${number}"` : ""}>${inline(line.slice(3))}</h2>`);
    } else if (line.startsWith("# ")) {
      flush();
      out.push(`<h1>${inline(line.slice(2))}</h1>`);
    } else if (line.startsWith("- ")) {
      if (list?.tag !== "ul") {
        flush();
        list = { tag: "ul", items: [] };
      }
      list.items.push(line.slice(2));
    } else if (numbered) {
      if (list?.tag !== "ol") {
        flush();
        list = { tag: "ol", items: [] };
      }
      list.items.push(numbered[2]);
    } else if (line.startsWith("|")) {
      if (/^\|[-| ]+\|$/.test(line)) {
        // 表の見出しと中身を分ける線。出さない。
      } else if (table) {
        table.rows.push(cells(line));
      } else {
        flush();
        table = { header: cells(line), rows: [] };
      }
    } else {
      if (list || table) flush();
      paragraph.push(line);
    }
  }
  flush();
  return out.join("\n");
}

/* 色と文字の大きさは、サイトの文書のページ(components/doc/doc.css)に合わせる。見出しの明朝は、端末に入っている書体だけを使う(書体を読みに行かない)。 */
const STYLE = `
:root{color-scheme:light}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:#F4F8F3;color:#22332B;font-family:-apple-system,BlinkMacSystemFont,"Hiragino Sans","Hiragino Kaku Gothic ProN","Noto Sans JP",sans-serif;font-size:16px;line-height:1.8}
.wrap{max-width:760px;margin:0 auto;padding:32px 20px 48px}
.app{margin:0;font-size:13px;color:#52665B}
h1{margin:8px 0 20px;font-family:"Noto Serif JP","Hiragino Mincho ProN","Yu Mincho",serif;font-size:28px;line-height:1.5}
h2{margin:28px 0 8px;font-size:19px;line-height:1.6}
h3{margin:24px 0 6px;font-size:17px;line-height:1.6}
p{margin:14px 0}
h2+p,h3+p{margin-top:8px}
ul,ol{margin:14px 0;padding-left:1.5em}
li{margin:8px 0}
li::marker{color:#2F6B4F}
a{color:#2F6B4F;overflow-wrap:anywhere;text-underline-offset:3px}
table{width:100%;margin:16px 0;border-collapse:collapse;font-size:14px;line-height:1.7;background:#fff}
th,td{padding:10px 12px;border:1px solid #D5E3D8;text-align:left;vertical-align:top}
thead th{background:#E6F0E8}
tbody th{width:34%;font-weight:700;background:#E6F0E8}
.version{margin:12px 0 0;padding:10px 14px;border:1px solid #D5E3D8;border-radius:8px;background:#fff;font-size:14px}
nav{margin-top:40px;padding-top:20px;border-top:1px solid #D5E3D8;font-size:14px}
nav ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:0 20px}
nav li{margin:0;padding:9px 0}
nav a{display:inline-block;margin:-9px 0;padding:9px 0}
@media (max-width:480px){
table,thead,tbody,tr,th,td{display:block;width:100%}
table{background:none}
thead{display:none}
tr{margin:12px 0;border:1px solid #D5E3D8;border-radius:8px;overflow:hidden;background:#fff}
th,td{border:0}
tbody th{width:100%}
}
`;

/** 3ページ共通の HTML。スクリプトも、外からの読み込みも入れない。 */
export function renderPage(page: KizukiPage, title: string, bodyHtml: string): string {
  const nav = NAV.map((item) =>
    item.page === page
      ? `<li aria-current="page">${escapeHtml(item.label)}</li>`
      : `<li><a href="/kizuki/${item.page}">${escapeHtml(item.label)}</a></li>`,
  ).join("");
  return `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta name="format-detection" content="telephone=no">
<title>${escapeHtml(title)}｜${escapeHtml(APP_NAME)}</title>
<style>${STYLE}</style>
</head>
<body>
<div class="wrap">
<p class="app">${escapeHtml(APP_NAME)}</p>
<main>
${bodyHtml}
</main>
<nav aria-label="このアプリのページ"><ul>${nav}</ul></nav>
</div>
</body>
</html>
`;
}

/* 利用規約とプライバシーポリシーの、次の版(2027年1月6日から)。
   それまでは、今の版(content/kizuki/<page>.md)を /kizuki/<page> に残し、次の版(<page>-2027-01-06.md)は /kizuki/<page>/2027-01-06 で見られるようにする。
   どちらのページにも、いちばん上に、もう一方への1行を出す。1月6日にやることは docs/kizuki-2027-01-06.md。 */
export const NEXT_VERSION = "2027-01-06";
const NEXT_PAGES: KizukiPage[] = ["privacy", "terms"];
const VERSION_NOTE = {
  current: { text: "2027年1月6日から、新しい版に変わります。", link: "新しい版を見る" },
  next: { text: "2027年1月6日からの版です。それまでは、今の版が使われます。", link: "今の版を見る" },
};

export function readKizukiContent(page: KizukiPage, version: "current" | "next" = "current"): string {
  const file = version === "next" ? `${page}-${NEXT_VERSION}.md` : `${page}.md`;
  return readFileSync(path.join(process.cwd(), "content", "kizuki", file), "utf8");
}

/** 本文のファイル(content/kizuki/<page>.md)から、ページの応答を作る。 */
export function kizukiResponse(page: KizukiPage, version: "current" | "next" = "current"): Response {
  const source = readKizukiContent(page, version);
  const title = /^# (.*)$/m.exec(source)?.[1] ?? APP_NAME;
  let body = renderBody(source);
  if (NEXT_PAGES.includes(page)) {
    const note = VERSION_NOTE[version];
    const href = version === "next" ? `/kizuki/${page}` : `/kizuki/${page}/${NEXT_VERSION}`;
    body = `<p class="version">${escapeHtml(note.text)}<a href="${href}">${escapeHtml(note.link)}</a></p>\n${body}`;
  }
  return new Response(renderPage(page, title, body), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
