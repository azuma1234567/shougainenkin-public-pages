// GA4 を動かすのは本番の住所だけ(lib/analytics-host.ts)。
// 実際のページで何も送らないことは scripts/verify-app-store-click.mjs が見る。
import assert from "node:assert/strict";
import { test } from "node:test";
const { isProductionHostname } = await import("../lib/analytics-host.ts");

test("本番の住所(www が付く場合も)では動かす", () => {
  for (const host of ["shougainenkin-note.net", "www.shougainenkin-note.net"]) assert.equal(isProductionHostname(host), true, host);
});

test("プレビュー・ローカル・似た名前の住所では動かさない", () => {
  for (const host of [
    "localhost", "127.0.0.1", "[::1]", "192.168.0.10", "",
    "shougainenkin-public-pages.vercel.app",
    "shougainenkin-public-pages-git-claude-kaizen-kizuki-2026-12-17.vercel.app",
    "preview.shougainenkin-note.net", "shougainenkin-note.net.example.com", "xshougainenkin-note.net",
  ]) assert.equal(isProductionHostname(host), false, host);
});
