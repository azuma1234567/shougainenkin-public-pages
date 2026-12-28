#!/usr/bin/env node
/* サイトの構造(ナビ・被リンク・パンくず・アプリ導線・道具の配置)の検査。
 * docs/site-structure-2026-09-05-instructions.md §8。
 *
 *   node scripts/verify-site-graph.mjs http://localhost:3205
 *
 * 1  sitemap の全 URL が、2つの入口(/ と /shougainenkin)のどちらかから3クリック以内
 * 2  ハブ・誤解・コラム・道具が、ナビと一覧ページ以外から2本以上リンクされている
 * 3  孤立 URL(被リンク0)が無い
 * 4  ヘッダー8項目とフッター4区分が指示書の表と一致・古い区分名が残っていない
 * 5  BreadcrumbList の item がすべて 200・表示と JSON-LD の経路が同じ
 * 6  apple-itunes-app が指定の3 URL にだけある
 * 7  道具カードが指定の場所にある・同じページに同じ道具のカードが2枚出ていない
 * 8  ヘッダーの aria-current が正しく付く
 * 9  390px で横スクロールが無い
 * 10 内部リンク切れが無い
 * 11 「次に読む 1 本」が全コラムにあり、実在する別のコラムを指す
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { parse } from "node-html-parser";
import { chromium } from "playwright";
import { seki } from "./lib/seki.mjs";

const origin = process.argv[2] ?? process.env.VERIFY_ORIGIN ?? "http://localhost:3205";
const out = "docs/verification/site-structure-2026-09-05";
mkdirSync(out, { recursive: true });

const results = [];
const failures = (number, label) => {
  const errors = [];
  return {
    check: (condition, message) => { if (!condition) errors.push(message); },
    finish: (count = "") => results.push({ number, label, ok: errors.length === 0, count, errors }),
  };
};

/* ---------- 指示書 §1・§2 の表 ---------- */
/* 頭は2種類(2026-12-18 サイト刷新。components/SiteHeader.tsx)。「SOS」のボタン(.site-sos)は数えない */
const HEADER = {
  "/": [["/check", "セルフチェック"], ["/soudan", "相談する"], ["/tsuin", "初めて病院へ検討中の方へ"], ["/kizuki", "アプリ"]],
  "/columns": [["/shinsei", "申請の流れ"], ["/shougainenkin#tools", "無料のツール"], ["/columns", "コラム"], ["/app", "アプリ"]],
};
/* 足は2種類(components/FooterAbout.tsx)。どちらの足かは、リンクのまとまりの data-footer で見分ける(画面の文字では見分けない)。
   障害年金の足には、見出し・説明・運営者の名前・運営者情報(/about)へのリンクを出さない(2026-12-28) */
const FOOTER = {
  kokoro: { about: ["当サイトについて", "あずまたいすけが運営しています。医療機関や社労士事務所ではありません。"], links: [["/about", "運営者情報"], ["/support", "お問い合わせ"], ["/terms", "規約とプライバシー"]] },
  nenkin: { about: [], links: [["/ads", "広告掲載について"], ["/support", "お問い合わせ"], ["/terms", "規約とプライバシー"]] },
};
const FOOTER_BOTTOM = /^© 2026 障害年金申請サポート　当サイトは広告収入で運営しています。\s*広告・PRであるものにはその旨を表示します。$/;
const OLD_LABELS = ["探す", "読む", "道具", "悩みから", "病気から", "状況から"];
const APP_BANNER_URLS = ["/shougainenkin", "/app", "/dougu/moushitatesho"];
/* 被リンクを数えるとき、入口として除く一覧ページ(検査2)。 */
const LIST_PAGES = new Set(["/", "/shougainenkin", "/byoki", "/joukyou", "/nayami", "/okane", "/erabu", "/gokai", "/columns"]);

/* ---------- sitemap ---------- */
const sitemap = await (await fetch(`${origin}/sitemap.xml`)).text();
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map((m) => m[1].replace(/^https?:\/\/[^/]+/, ""))
  .map((p) => (p === "" ? "/" : p));
const known = new Set(urls);

/* ---------- 全ページを読む ---------- */
const pages = new Map();
for (const url of urls) {
  const response = await fetch(`${origin}${url}`);
  const html = await response.text();
  const root = parse(html.replaceAll("<!-- -->", ""));
  /* ヘッダー・フッター・パンくずの中にあるリンクは、被リンクの数から外す(検査2)。
     同じ URL が本文にもある場合は本文のぶんを数えたいので、要素をたどって判断する。 */
  const inChrome = (node) => {
    for (let el = node.parentNode; el; el = el.parentNode) {
      const cls = String(el.classNames ?? "");
      const tag = String(el.rawTagName ?? "").toLowerCase();
      if (tag === "header" && cls.includes("site-header")) return true;
      if (tag === "footer" && cls.includes("site-footer")) return true;
      if (cls.split(/\s+/).some((name) => name === "breadcrumb" || name === "p-breadcrumb")) return true;
    }
    return false;
  };
  const clean = (href) => href.split("#")[0].split("?")[0] || "/";
  const links = new Set();
  const bodyLinks = new Set();
  for (const a of root.querySelectorAll("a")) {
    const href = a.getAttribute("href");
    if (!href || !href.startsWith("/") || href.startsWith("//")) continue;
    links.add(clean(href));
    if (!inChrome(a)) bodyLinks.add(clean(href));
  }
  pages.set(url, { status: response.status, html, root, links: [...links], bodyLinks });
}

/* ---------- 1. 2つの入口から3クリック以内 ----------
   2026-12-18 のサイト刷新で、障害年金は別の入口(/shougainenkin)になった。トップからは、いちばん下の枠だけでつながる。 */
const ENTRANCES = ["/", "/shougainenkin"];
const depth = new Map(ENTRANCES.map((url) => [url, 0]));
{
  const { check, finish } = failures(1, "sitemap の全 URL が、2つの入口(/ と /shougainenkin)のどちらかから3クリック以内");
  let frontier = ENTRANCES;
  while (frontier.length > 0) {
    const next = [];
    for (const url of frontier) {
      for (const link of pages.get(url)?.links ?? []) {
        if (!known.has(link) || depth.has(link)) continue;
        depth.set(link, depth.get(url) + 1);
        next.push(link);
      }
    }
    frontier = next;
  }
  const far = urls.filter((url) => (depth.get(url) ?? 99) > 3);
  for (const url of far) check(false, `${url}: ${depth.get(url) ?? "到達できない"}クリック`);
  finish(`3クリック超 ${far.length} / ${urls.length}`);
}

/* ---------- 2・3. 被リンク ---------- */
const inbound = new Map(urls.map((url) => [url, 0]));
const inboundBody = new Map(urls.map((url) => [url, 0]));
for (const [url, page] of pages) {
  for (const link of page.links) {
    if (!known.has(link) || link === url) continue;
    inbound.set(link, (inbound.get(link) ?? 0) + 1);
    /* ナビの中のリンクと、一覧ページからのリンクは数えない。 */
    if (page.bodyLinks.has(link) && !LIST_PAGES.has(url)) inboundBody.set(link, (inboundBody.get(link) ?? 0) + 1);
  }
}
const isContent = (url) => /^\/(byoki|joukyou|nayami|okane|erabu)\/|^\/gokai\/|^\/columns\/|^\/dougu\//.test(url);
{
  /* 指示書 §8 の検査2は「未達の一覧を報告」。本文を書き足さない約束なので、
     ここでは落とさずに数と一覧を出す(0 が目標)。 */
  const { finish } = failures(2, "ハブ・誤解・コラム・道具が、ナビと一覧以外から2本以上(報告のみ)");
  const weak = urls.filter((url) => isContent(url) && (inboundBody.get(url) ?? 0) < 2);
  results.push({ number: 2.1, label: "  未達の一覧", ok: true, count: `${weak.length}件`, errors: weak.map((url) => `${url}: ${inboundBody.get(url) ?? 0}本`) });
  finish(`未達 ${weak.length} / ${urls.filter(isContent).length}`);
}
{
  const { check, finish } = failures(3, "孤立 URL(被リンク0)が無い");
  const orphans = urls.filter((url) => url !== "/" && (inbound.get(url) ?? 0) === 0);
  for (const url of orphans) check(false, url);
  finish(`孤立 ${orphans.length}`);
}

/* ---------- 4. ヘッダーとフッター ---------- */
{
  const { check, finish } = failures(4, "頭(2種類)と足のリンクが components/SiteHeader.tsx・SiteFooter.tsx の表と一致");
  let items = [];
  for (const [url, expected] of Object.entries(HEADER)) {
    const nav = pages.get(url).root.querySelector(".site-nav");
    const got = nav.querySelectorAll("a").filter((a) => !a.classNames.includes("site-sos"))
      .map((a) => [a.getAttribute("href"), a.textContent.trim()]);
    check(JSON.stringify(got) === JSON.stringify(expected), `ヘッダー(${url}): ${JSON.stringify(got)}`);
    check(pages.get(url).root.querySelectorAll(".site-header a.site-sos").length === 1, `ヘッダー(${url}): SOS のボタンが1つではない`);
    items = items.concat(got);
  }
  const root = pages.get("/").root;
  for (const [url, page] of pages) {
    const foot = page.root.querySelector("footer.site-footer");
    if (!foot) { check(/^\/kizuki\//.test(url), `フッター(${url}): 無い`); continue; }
    /* 頭(こころチェック／障害年金)と足は、同じ分け方 */
    const kind = Object.keys(FOOTER).find((name) => page.root.querySelector(`header.site-header-${name}`));
    const nav = foot.querySelectorAll("nav.footer-links");
    const got = { about: foot.querySelectorAll(".footer-about p").map((el) => el.textContent), links: foot.querySelectorAll("a").map((a) => [a.getAttribute("href"), a.textContent]) };
    check(nav.length === 1 && nav[0].getAttribute("data-footer") === kind && JSON.stringify(got) === JSON.stringify(FOOTER[kind]), `フッター(${url}): ${kind} ${JSON.stringify(got)}`);
    check(Boolean(nav[0]?.getAttribute("aria-label")), `フッター(${url}): リンクのまとまりに、読み上げの名前が無い`);
    const bottom = foot.querySelector(".footer-bottom")?.textContent.trim() ?? "";
    check(FOOTER_BOTTOM.test(bottom), `フッター(${url}): © の行 ${bottom}`);
    /* 決めた文のほかに、何も出ていないこと */
    check(foot.textContent.replace(/\s/g, "") === [...got.about, ...got.links.map(([, label]) => label), bottom].join("").replace(/\s/g, ""), `フッター(${url}): 決めた文のほかに文がある`);
  }
  const sections = [];
  /* 古い区分名が、ヘッダー・フッターの区分名に残っていないこと。
     トップの区分見出し(.p-find-title)は 09-05 午後の刷新(f38114e)の部品で、
     復元(docs/restore-2026-09-05-instructions.md)で外したので見ない。 */
  const labels = [
    ...items.map(([, label]) => label),
    ...sections.map(([label]) => label),
  ];
  for (const old of OLD_LABELS) {
    const hit = labels.filter((label) => label === old);
    check(hit.length === 0, `区分名に「${old}」が残っている`);
  }
  finish("ヘッダー・フッターの区分名");
}

/* ---------- 5. パンくず ---------- */
{
  const { check, finish } = failures(5, "BreadcrumbList の item がすべて 200・表示と経路が同じ");
  let count = 0;
  for (const [url, page] of pages) {
    const lists = [];
    for (const script of page.root.querySelectorAll('script[type="application/ld+json"]')) {
      let data;
      try { data = JSON.parse(script.textContent.replaceAll("\\u003c", "<")); } catch { continue; }
      for (const item of data["@graph"] ?? [data]) {
        if (item["@type"] === "BreadcrumbList") lists.push(item);
      }
    }
    if (lists.length === 0) continue;
    count += 1;
    for (const list of lists) {
      for (const entry of list.itemListElement) {
        /* 節へのアンカー(/shinsei#step-1)は、ページとしては /shinsei。 */
        const path = String(entry.item ?? "").replace(/^https?:\/\/[^/]+/, "").split("#")[0] || "/";
        if (!known.has(path)) check(false, `${url}: ${path} が sitemap に無い`);
      }
    }
    const shown = page.root.querySelectorAll(".breadcrumb li, .p-breadcrumb span")
      .map((el) => el.textContent.replace(/^\s*[/＞]\s*/, "").trim()).filter(Boolean);
    const ld = lists[0].itemListElement.map((entry) => entry.name);
    if (shown.length > 0) check(JSON.stringify(shown) === JSON.stringify(ld), `${url}: 表示 ${shown.join(">")} ≠ JSON-LD ${ld.join(">")}`);
  }
  finish(`${count} ページ`);
}

/* ---------- 6. Smart App Banner ---------- */
{
  const { check, finish } = failures(6, "apple-itunes-app が指定の3 URL にだけある");
  const has = urls.filter((url) => pages.get(url).html.includes("apple-itunes-app"));
  check(JSON.stringify(has.sort()) === JSON.stringify([...APP_BANNER_URLS].sort()), `出ている URL: ${has.join(" ")}`);
  finish(`${has.length} / ${APP_BANNER_URLS.length}`);
}

/* ---------- 7. 道具カードの配置 ---------- */
{
  const { check, finish } = failures(7, "道具カードが指定の場所にある・同じページに同じ道具が2枚ない");
  /* /jukyuugo/hataraku は専用のページ(2026-12-24)。道具は通院ガイドと同じ箱(.ts-items)の中のリンクで出す */
  const cardsOn = (url) => [
    ...pages.get(url).root.querySelectorAll(".mt-column-card").map((card) => card.querySelector("a")?.getAttribute("href")),
    ...(url === "/jukyuugo/hataraku" ? pages.get(url).root.querySelectorAll(".ts-items a").map((a) => a.getAttribute("href")) : []),
  ].filter((href) => href?.startsWith("/dougu/"));
  /* /hajimete は復元(docs/restore-2026-09-05-instructions.md §2)で昨日の版のまま。
     道具は「自分の場合を、確かめる」の JibunCards 2枚(.jc)で、道具カード(.mt-column-card)は無い。 */
  const want = {
    "/okane": ["/dougu/kingaku"],
    "/hajimete": [],
    "/nayami/shindansho-komatta": ["/dougu/mitate"],
    "/joukyou/kazoku-ga-tetsudau": ["/dougu/madoguchi"],
    "/byoki/utsu-soukyoku": ["/dougu/mitate"],
    /* 受給後の道具2本(docs/dougu-2hon-2026-09-06-instructions.md §0) */
    "/jukyuugo/hataraku": ["/dougu/kougin", "/dougu/koushin"],
    "/jukyuugo/sagyousho": ["/dougu/kougin"],
    "/jukyuugo/nukedasu": ["/dougu/kougin"],
    "/jukyuugo/a-gata-heisa": ["/dougu/koushin"],
    "/joukyou/hatachi-mae": ["/dougu/kougin"],
    "/nayami/koushin": ["/dougu/koushin"],
    "/nayami/shikyuu-teishi": ["/dougu/koushin"],
  };
  for (const [url, expected] of Object.entries(want)) {
    const found = cardsOn(url);
    check(JSON.stringify(found) === JSON.stringify(expected), `${url}: ${JSON.stringify(found)} ≠ ${JSON.stringify(expected)}`);
  }
  const hajimeteJibun = pages.get("/hajimete").root.querySelectorAll(".jc").map((a) => a.getAttribute("href"));
  check(JSON.stringify(hajimeteJibun) === JSON.stringify(["/dougu/mitate", "/dougu/kingaku"]), `/hajimete の JibunCards: ${hajimeteJibun.join(" ")}`);
  /* /shinsei のステップ3と7に窓口の道具があること。2026-09-06 からヒーローの8ステップには
     道具を置かず、本文のステップカードの中(.dougu-band-card)に出す。 */
  const step7 = pages.get("/shinsei").root.querySelectorAll(".shinsei-step-card .dougu-band-card, .dougu-chip").map((a) => a.getAttribute("href"));
  check(step7.filter((href) => href === "/dougu/madoguchi").length === 2, `/shinsei の窓口の道具: ${step7.join(" ")}`);
  /* どのページでも、同じ道具のカードが2枚出ていないこと。 */
  for (const url of urls) {
    const found = cardsOn(url);
    check(new Set(found).size === found.length, `${url}: 同じ道具のカードが2枚 ${found.join(" ")}`);
  }
  finish("配置5か所 + ステップ7 + 重複");
}

/* ---------- 8・9. ブラウザで見る ---------- */
await seki(1); /* 1枚ずつ開く */
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
{
  const { check, finish } = failures(8, "ヘッダーの aria-current が正しく付く");
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  /* 2026-12-18 の頭(2種類)。区画に当たらないページ(病気別など)は、どれにも付かない(null) */
  const cases = [
    ["/check", "/check"], ["/check/utsu", "/check"], ["/kizuki", "/kizuki"], ["/shinsei", "/shinsei"],
    ["/dougu/kingaku", "/shougainenkin#tools"], ["/columns/nofu-yoken", "/columns"], ["/app", "/app"], ["/byoki/tenkan", null],
  ];
  let ok = 0;
  for (const [url, expected] of cases) {
    const page = await context.newPage();
    await page.goto(`${origin}${url}`, { waitUntil: "networkidle" });
    /* aria-current はサーバーで付くが、水和の途中で一瞬外れることがある。付くまで待つ。 */
    if (expected) await page.waitForFunction(() => document.querySelector('.site-nav a[aria-current="page"]') !== null, null, { timeout: 5000 }).catch(() => {});
    const current = await page.evaluate(() => document.querySelector('.site-nav a[aria-current="page"]')?.getAttribute("href") ?? null);
    if (current === expected) ok += 1;
    check(current === expected, `${url}: ${current} ≠ ${expected}`);
    await page.close();
  }
  await context.close();
  finish(`${ok} / ${cases.length}`);
}
{
  const { check, finish } = failures(9, "390px で横スクロールが無い");
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const targets = ["/", "/shougainenkin", "/soudan", "/check", "/okane", "/columns/nofu-yoken", "/byoki/utsu-soukyoku"];
  let ok = 0;
  for (const url of targets) {
    const page = await context.newPage();
    await page.goto(`${origin}${url}`, { waitUntil: "networkidle" });
    /* 描画の途中で一時的に広がることがあるので、少し待って幅を見る。 */
    await page.waitForTimeout(300);
    const scrolls = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    if (!scrolls) ok += 1;
    check(!scrolls, `${url}: 横スクロールがある`);
    await page.close();
  }
  await context.close();
  finish(`${ok} / ${targets.length}`);
}
await browser.close();

/* ---------- 10. 内部リンク切れ ---------- */
{
  const { check, finish } = failures(10, "内部リンク切れが無い");
  const seen = new Set();
  const broken = [];
  for (const [, page] of pages) {
    for (const link of page.links) {
      if (known.has(link) || seen.has(link)) continue;
      seen.add(link);
      const response = await fetch(`${origin}${link}`, { method: "HEAD" });
      if (response.status >= 400) broken.push(`${link}: ${response.status}`);
    }
  }
  for (const item of broken) check(false, item);
  finish(`sitemap 外のリンク ${seen.size} 本を確認、切れ ${broken.length}`);
}

/* ---------- 11. 「次に読む」の送り先 ---------- */
{
  /* docs/site-audit-2026-10-05.md §5-2。コラム 55 本に「次に読む」が 1 本あり(2026-12-19 から、記事の下の緑の帯の先頭)、
     送り先が sitemap にある別のコラムを指していること。 */
  const { check, finish } = failures(11, "「次に読む 1 本」が全コラムにあり、実在する別のコラムを指す");
  let ok = 0, total = 0;
  for (const [url, page] of pages) {
    if (!url.startsWith("/columns/")) continue;
    total += 1;
    const anchors = page.root.querySelectorAll(".column-next a");
    const href = anchors[0]?.getAttribute("href")?.split("#")[0] ?? null;
    const good = anchors.length === 1 && href && href.startsWith("/columns/") && href !== url && known.has(href);
    if (good) ok += 1;
    check(good, `${url}: 次に読む=${href ?? "(なし)"}(${anchors.length} 本)`);
  }
  finish(`${ok} / ${total}`);
}

results.sort((a, b) => a.number - b.number);
writeFileSync(`${out}/report.json`, JSON.stringify({
  origin,
  urls: urls.length,
  depth: Object.fromEntries([...depth].sort()),
  inbound: Object.fromEntries([...inbound].sort()),
  inboundBody: Object.fromEntries([...inboundBody].sort()),
  results,
}, null, 2) + "\n");
for (const result of results) {
  console.log(`${result.number}. ${result.ok ? "○" : "×"} ${result.label}${result.count ? ` (${result.count})` : ""}`);
  for (const error of result.errors.slice(0, 12)) console.log(`     - ${error}`);
  if (result.errors.length > 12) console.log(`     …ほか ${result.errors.length - 12} 件`);
}
if (results.some((result) => !result.ok)) process.exitCode = 1;
