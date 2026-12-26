/* ブラウザの欄に出たものの仕分け(scripts/lib/browser-errors.mjs)。決まりは README.md「ブラウザのエラーの見方」。 */
import assert from "node:assert/strict";
import test from "node:test";
import { classifyBrowserError, sortBrowserErrors } from "../scripts/lib/browser-errors.mjs";

const O = "https://shougainenkin-note.net";
const AD = "Framing 'https://www.google.com/' violates the following report-only Content Security Policy directive: \"frame-ancestors 'self'\". The violation has been logged, but no further action has been taken.\n";

test("広告の枠の中の Report Only は、不合格にしない", () => {
  assert.equal(classifyBrowserError({ text: AD, url: "https://googleads.g.doubleclick.net/pagead/ads?x=1" }, O), "ad");
  assert.equal(classifyBrowserError({ text: AD, url: "https://tpc.googlesyndication.com/safeframe/1-0-40/html/container.html" }, O), "ad");
});

test("出どころが分からない Report Only は、迷うもの(止めて聞く)", () => {
  assert.equal(classifyBrowserError({ text: AD, url: "" }, O), "ask");
  assert.equal(classifyBrowserError({ text: AD, url: "https://example.com/x.js" }, O), "ask");
});

test("自分のサイトのもの・止められたものは、不合格", () => {
  assert.equal(classifyBrowserError({ text: "TypeError: x is not a function", url: `${O}/_next/static/chunks/a.js` }, O), "ng");
  assert.equal(classifyBrowserError({ text: "boom", kind: "pageerror" }, O), "ng");
  assert.equal(classifyBrowserError({ text: `Failed to load resource: ${O}/img/a.png`, url: "" }, O), "ng");
  assert.equal(classifyBrowserError({ text: "Refused to frame 'https://www.google.com/' because it violates frame-ancestors", url: "https://googleads.g.doubleclick.net/" }, O), "ng");
  assert.equal(classifyBrowserError({ text: `[Report Only] Refused to load ${O}/_next/static/a.js`, url: "https://googleads.g.doubleclick.net/" }, O), "ng");
});

test("広告の通信の中断は、pagead2.googlesyndication.com の ERR_ABORTED だけ外す", () => {
  const cut = { text: "net::ERR_ABORTED", url: "https://pagead2.googlesyndication.com/pagead/ping?e=1", kind: "requestfailed" };
  assert.equal(classifyBrowserError(cut, O), "ad");
  assert.equal(classifyBrowserError({ ...cut, text: "net::ERR_FAILED" }, O), "ask");
  assert.equal(classifyBrowserError({ ...cut, text: "net::ERR_BLOCKED_BY_CLIENT" }, O), "ng");
  assert.equal(classifyBrowserError({ ...cut, url: "https://googleads.g.doubleclick.net/pagead/ping" }, O), "ask");
  assert.equal(classifyBrowserError({ ...cut, url: "https://pagead2.googlesyndication.com.example.com/ping" }, O), "ask");
  assert.equal(classifyBrowserError({ ...cut, url: `${O}/_next/static/a.js` }, O), "ng");
});

test("Report Only でない外のエラーは、迷うもの", () => {
  assert.equal(classifyBrowserError({ text: "Uncaught ReferenceError: q is not defined", url: "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js" }, O), "ask");
});

test("1つでも不合格か迷うものがあれば止める。広告の知らせだけなら止めない", () => {
  assert.equal(sortBrowserErrors([{ text: AD, url: "https://googleads.g.doubleclick.net/" }], O).stop, false);
  assert.equal(sortBrowserErrors([{ text: AD, url: "https://googleads.g.doubleclick.net/" }, { text: AD, url: "" }], O).stop, true);
});
