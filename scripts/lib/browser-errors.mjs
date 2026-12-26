// 画面の確かめで、ブラウザの欄(コンソールのエラー・ページのエラー・読みこめなかったファイル)に出たものを仕分ける。
// 決まり(README.md「ブラウザのエラーの見方」、2026-12-24):
//   ng  … 不合格。自分のサイトのコードが出したエラー、読みこめなかった自分のファイル、止められた(blocked)もの。
//   ad  … 不合格にしない。外の広告の枠の中が出した Report Only の知らせ。ただし、出たら毎回、全文を記録に残す。
//   ask … 迷うもの(出どころが分からない、Report Only でない、など)。止めて、運営者に聞く。
//          Google の広告の通信(pagead2.googlesyndication.com)が途中で切れたもの(ERR_ABORTED)だけは、名前で外す(2026-12-26)。
//          ほかの通信の失敗は、広告のものでも外さない。
// 渡すもの: { text: 文の全文, url: 出どころ(コンソールの location.url など。分からなければ ""), kind: "console" | "pageerror" | "requestfailed" }
const AD_HOSTS = /(^|\.)(googlesyndication\.com|doubleclick\.net|google\.com|googleadservices\.com|adtrafficquality\.google|gstatic\.com)$/;
const host = (u) => { try { return new URL(u).hostname; } catch { return ""; } };

export function classifyBrowserError({ text = "", url = "", kind = "console" }, origin) {
  const own = host(origin);
  const mentionsOwn = (own && text.includes(own)) || /\/_next\//.test(text) || (own && host(url) === own) || /\/_next\//.test(url);
  if (kind === "pageerror" && (!url || mentionsOwn)) return "ng";
  if (mentionsOwn) return "ng";
  if (kind === "requestfailed" && host(url) === "pagead2.googlesyndication.com" && /\bERR_ABORTED\b/.test(text)) return "ad";
  const reportOnly = /report[- ]only/i.test(text);
  if (!reportOnly && /\bblocked\b|refused to|ERR_BLOCKED/i.test(text)) return "ng";
  if (reportOnly && url && AD_HOSTS.test(host(url))) return "ad";
  return "ask";
}

/* まとめて仕分ける。stop が true なら、そこで止める(ng か ask が1つでもある)。 */
export function sortBrowserErrors(list, origin) {
  const out = { ng: [], ad: [], ask: [] };
  for (const e of list) out[classifyBrowserError(e, origin)].push(e);
  return { ...out, stop: out.ng.length > 0 || out.ask.length > 0 };
}
