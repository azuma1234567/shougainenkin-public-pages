// 検査のブラウザのための、手元の「街」(2026-12-28)。https のプロキシで、ブラウザの通信を全部ここで受ける。
//   shougainenkin-note.net … 手元のサーバー(target)の返事を返す。https なので、Secure の cookie も本物と同じに働く
//   googletagmanager.com   … 本物の gtag.js を返す。GA4 の「家の IP なら内部」の決まりは、Google が gtag.js を渡すときに
//                             true / false を書きこむ形なので、そこを rule で書きかえて「家」と「外」を作り分ける
//   …/g/collect(GA4 の送り先) … 外へは出さず、中身を hits にためる
//   ほか(広告・App Store など)… 空の返事。外へは行かない
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import http from "node:http";
import https from "node:https";
import { tmpdir } from "node:os";
import path from "node:path";

export const SITE = "https://shougainenkin-note.net";

export async function machi(target) {
  const dir = mkdtempSync(path.join(tmpdir(), "naibu-"));
  execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "2", "-subj", "/CN=shougainenkin-note.net", "-keyout", `${dir}/k.pem`, "-out", `${dir}/c.pem`], { stdio: "ignore" });
  const gtag = await (await fetch("https://www.googletagmanager.com/gtag/js?id=G-PHHDYX0H53")).text();
  const RULE = /("function":"__ogt_ip_mark"[^}]*"vtp_ruleResult":)(\["macro",\d+\]|true|false)/g;
  const state = { target, rule: false, hits: [], google: [], gtagHasRule: (gtag.match(RULE) ?? []).length };

  const site = https.createServer({ key: readFileSync(`${dir}/k.pem`), cert: readFileSync(`${dir}/c.pem`) }, (req, res) => {
    const host = (req.headers.host ?? "").replace(/:\d+$/, "");
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => {
      const body = Buffer.concat(chunks);
      if (/google/.test(host)) state.google.push(host + req.url.split("?")[0]);
      if (host === "shougainenkin-note.net") {
        const to = new URL(req.url, state.target);
        const out = (to.protocol === "https:" ? https : http).request(to, { method: req.method, headers: { ...req.headers, host: to.host } }, (back) => { res.writeHead(back.statusCode, back.rawHeaders); back.pipe(res); });
        out.on("error", () => res.writeHead(502).end());
        return out.end(body);
      }
      if (host === "www.googletagmanager.com" && req.url.startsWith("/gtag/js")) {
        res.writeHead(200, { "content-type": "application/javascript; charset=UTF-8" });
        return res.end(gtag.replace(RULE, `$1${state.rule}`));
      }
      /* Safari の形のときは、www.google.com/g/collect へ送る(2026-12-28 に確かめた)。住所の形で受ける */
      if (/\/g\/collect/.test(req.url) || /(^|\.)(google-analytics\.com|analytics\.google\.com)$/.test(host)) {
        const query = new URL(req.url, SITE).searchParams;
        /* 1通に複数のイベントをまとめるときは、本文に1行ずつ入る */
        for (const line of body.toString().split(/\r?\n/).filter((l, i) => l || i === 0)) {
          const p = Object.fromEntries([...query, ...new URLSearchParams(line)]);
          state.hits.push(p);
        }
        return res.writeHead(204, { "access-control-allow-origin": req.headers.origin ?? "*", "access-control-allow-credentials": "true" }).end();
      }
      const js = /\.js(\?|$)/.test(req.url);
      res.writeHead(200, { "content-type": js ? "text/javascript" : "text/html", "access-control-allow-origin": "*" }).end(js ? "" : "<title>外のサイト</title>");
    });
  });
  await new Promise((done) => site.listen(0, "127.0.0.1", done));
  const proxy = http.createServer((_, res) => res.writeHead(204).end());
  proxy.on("connect", (_, socket, head) => {
    const inner = new (socket.constructor)();
    inner.connect(site.address().port, "127.0.0.1", () => { socket.write("HTTP/1.1 200 OK\r\n\r\n"); inner.write(head); inner.pipe(socket).pipe(inner); });
    for (const s of [inner, socket]) s.on("error", () => { inner.destroy(); socket.destroy(); });
  });
  await new Promise((done) => proxy.listen(0, "127.0.0.1", done));
  return { state, port: proxy.address().port, close: () => { proxy.close(); site.close(); proxy.closeAllConnections?.(); site.closeAllConnections(); rmSync(dir, { recursive: true, force: true }); } };
}
