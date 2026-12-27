/* こころチェック側の共通の動き(components/motion/motion.css)の検査: npm run verify:motion -- <origin>
   見るもの: どのページに付いているか、電話番号と SOS が遅れて出ないこと、スクロールしたあとに隠れたままの所が無いこと、
   #… で飛んだ先が見えること、JavaScript なし・対応していないブラウザ・印刷・「動きを減らす」設定で全部見えること、
   質問の画面に付いていないこと、横にはみ出さないこと、レイアウトがずれないこと。広告と解析の通信は止める。 */
import { chromium } from "playwright";

const O = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const TSUIN = ["awanai", "byoumei", "fukushoku", "itsumade", "kyushoku", "seido", "shindansho", "shinsatsu-jikan", "shirareru", "tsuinreki"].map((x) => `/tsuin/${x}`);
const ON = ["/", "/check", "/check/stress", "/check/utsu", "/check/fuan", "/check/jikokouteikan", "/soudan", "/tsuin", ...TSUIN, "/dougu/shoubyou", "/kizuki", "/about", "/support"];
const OFF = ["/terms", "/privacy", "/quality", "/ads", "/ads/sharoushi", "/tokushoho", "/jukyuugo/hataraku", "/columns", "/shinsei", "/app"];
const STOP = /googlesyndication|doubleclick|googletagmanager|google-analytics|a8\.net|rentracks/;
let ok = 0; const ng = [];
const t = (name, pass, x = "") => { if (pass) ok++; else { ng.push(name); console.log("NG", name, typeof x === "string" ? x : JSON.stringify(x).slice(0, 400)); } };

const browser = await chromium.launch();
async function open(path, { w = 390, init, css, ...options } = {}) {
  const c = await browser.newContext({ viewport: { width: w, height: 844 }, ...options });
  await c.route(STOP, (r) => r.abort());
  if (css) await c.route(/\.css(\?|$)/, async (r) => { const res = await r.fetch(); await r.fulfill({ response: res, body: css(await res.text()) }); });
  if (init) await c.addInitScript(init);
  const p = await c.newPage(); await p.goto(O + path, { waitUntil: "load" }); return p;
}
/* うすい・ずれている所。visible: いま画面に見えている所だけ */
const faded = (p, visible) => p.evaluate((visible) => [...document.querySelectorAll("main *")].filter((e) => {
  const s = getComputedStyle(e); if (Number(s.opacity) > 0.99) return false;
  if (e.matches("input, .yt-lite *, .ck-choices *")) return false;
  const r = e.getBoundingClientRect(); return r.height > 0 && (!visible || (r.bottom <= innerHeight && r.top >= 0));
}).map((e) => `${e.tagName}.${e.className}:${getComputedStyle(e).opacity}`), visible);
/* 動きが終わるまで待つ(長くても4秒)。それでも残っている所を返す */
const settled = async (p, visible) => { let f = []; for (let i = 0; i < 20; i++) { f = await faded(p, visible); if (f.length === 0) break; await p.waitForTimeout(200); } return f; };
const frames = (p) => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
const MOVES = "lp-enter|kz-up|kz-up-h1";

async function on(path) {
  for (const w of [390, 1280]) {
    const p = await open(path, { w, init: () => { window.__cls = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__cls += e.value; })).observe({ type: "layout-shift", buffered: true }); } });
    const n = await p.evaluate((MOVES) => {
      const own = document.getAnimations().filter((a) => a.animationName === "lp-enter");
      const moved = (e) => { for (let x = e; x; x = x.parentElement) if (x.getAnimations().some((a) => new RegExp(`^(${MOVES})$`).test(a.animationName ?? ""))) return true; return false; };
      const urgent = [...document.querySelectorAll('a[href^="tel:"], #sos, #sos-young, .site-sos, a[href$="#sos"], a.ts-sos-button')];
      return { top: own.filter((a) => a.timeline === document.timeline).length, scroll: own.filter((a) => a.timeline !== document.timeline).length, urgent: urgent.filter((e) => !e.closest(".ad-frame, .ts-foot, .ts-fold, .lp-links") && moved(e)).map((e) => e.outerHTML.slice(0, 90)) };
    }, MOVES);
    t(`${path} ${w}: いちばん上と、ブロックに動きがある`, n.top >= 3 && n.scroll >= 1, n);
    t(`${path} ${w}: 電話番号と SOS は遅れて出ない`, n.urgent.length === 0, n.urgent);
    await p.waitForTimeout(1200);
    /* ゆっくり送る: 出おわった所(下から 300px より上)に、うすい所が無い */
    const low = await p.evaluate(async () => {
      const bad = [], seen = new Set(); scrollTo({ top: 0, behavior: "instant" }); const all = document.getAnimations().filter((a) => a.animationName === "lp-enter" && a.timeline !== document.timeline).map((a) => a.effect.target);
      const below = all.filter((e) => e.getBoundingClientRect().top > innerHeight).length;
      for (let y = 0; y <= document.documentElement.scrollHeight; y += 200) {
        scrollTo({ top: y, behavior: "instant" }); await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        for (const e of all) { const r = e.getBoundingClientRect(), o = Number(getComputedStyle(e).opacity); if (o < 0.99) seen.add(e); if (r.height > 0 && r.top < innerHeight - 160 && r.bottom > 0 && o < 0.99) bad.push(`${e.className}@${y}:${o}`); }
      }
      return { bad, seen: seen.size, all: all.length, below };
    });
    t(`${path} ${w}: 送ったあとに、うすいままの所が無い`, low.bad.length === 0, low.bad);
    t(`${path} ${w}: 画面の下にあるブロックは、入るときに動く`, low.below === 0 || low.seen >= 1, low);
    /* いっきにいちばん下へ・上へ */
    for (const y of [1e6, 0]) { await p.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), y); await frames(p); const f = await p.evaluate(() => document.getAnimations().filter((a) => a.animationName === "lp-enter").map((a) => a.effect.target).filter((e) => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight - 160 && Number(getComputedStyle(e).opacity) < 0.99; }).map((e) => e.className)); t(`${path} ${w}: いっきに送っても、すぐ見える(${y ? "下" : "上"}へ)`, f.length === 0, f); }
    const end = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, cls: window.__cls }));
    t(`${path} ${w}: 横にはみ出さず、レイアウトもずれない`, end.over <= 0 && end.cls < 0.01, end);
    await p.emulateMedia({ media: "print" }); await frames(p); t(`${path} ${w}: 印刷で全部見える`, (await faded(p, false)).length === 0, await faded(p, false));
    await p.context().close();
  }
  /* #… で飛んだ先: 見出しが画面の中にあって、うすくない。止めた画面で飛んだときと、位置もほぼ同じ */
  const list = await open(path); const ids = await list.evaluate(() => [...new Set([...document.querySelectorAll("main [id]")].filter((e) => e.matches("section, h2, h3, details, .ckh-sheet, .lp-rv, .ts-card") && !e.closest("svg, form, .ck-ask")).map((e) => e.id))]); await list.context().close();
  const [a, z] = [await open(path), await open(path, { reducedMotion: "reduce" })];
  /* なめらかに送る途中を見ないように、いっきに飛ばす */
  for (const p of [a, z]) await p.addStyleTag({ content: "html { scroll-behavior: auto !important }" });
  for (const id of ids) {
    const at = async (p) => { await p.evaluate((id) => { scrollTo({ top: 0, behavior: "instant" }); history.replaceState(null, "", location.pathname); location.hash = id; }, id); await frames(p); await frames(p);
      /* 折りたたみが開く動き(0.28秒)が終わるのを、長くても1秒待つ */
      await p.waitForFunction((id) => { for (let x = document.getElementById(id); x; x = x.parentElement) if (Number(getComputedStyle(x).opacity) < 0.99) return false; return true; }, id, { timeout: 1000 }).catch(() => {});
      return p.evaluate((id) => { const e = document.getElementById(id); let o = 1; for (let x = e; x; x = x.parentElement) o *= Number(getComputedStyle(x).opacity); return { top: Math.round(e.getBoundingClientRect().top), o, h: innerHeight }; }, id); };
    const m = await at(a), s = await at(z);
    t(`${path}#${id}: 飛んだ先が見える`, m.o > 0.99 && m.top >= 0 && m.top < m.h && Math.abs(m.top - s.top) <= 16, { m, s });
  }
  await a.context().close();
  t(`${path}: 動きを減らす設定で、動かず全部見える`, (await faded(z, false)).length === 0 && (await z.evaluate(() => document.getAnimations().filter((x) => /^(lp-|kz-)/.test(x.animationName ?? "")).length)) === 0);
  await z.context().close();
  /* JavaScript なし: いちばん下まで送っても隠れた所が無い。対応していないブラウザ: はじめから全部見える */
  const nojs = await open(path, { javaScriptEnabled: false }); const noj = await settled(nojs, true); t(`${path}: JavaScript なしで、いちばん上が見える`, noj.length === 0, noj); await nojs.context().close();
  const old = await open(path, { css: (s) => s.replace(/@supports\s*\(animation-timeline:\s*view\(\)\)/g, "@supports (animation-timeline: nai())") }); const o = await settled(old, false); t(`${path}: 対応していないブラウザで、全部見える`, o.length === 0, o); await old.context().unrouteAll({ behavior: "ignoreErrors" }); await old.context().close();
}
async function off(path) {
  const p = await open(path); const n = await p.evaluate(() => document.getAnimations().filter((a) => a.animationName === "lp-enter").length + document.querySelectorAll(".mv").length);
  t(`${path}: 付けていない`, n === 0, String(n)); await p.context().close();
}
/* 質問の画面と結果: 質問には付かず、結果は今ある動きだけ(二重に動かない) */
async function check(kind) {
  const p = await open(`/check/${kind}`);
  /* 画面が動き出す(React がつながる)前に押さない */
  const ready = (sel) => p.waitForFunction((sel) => { const e = document.querySelector(sel); return e && Object.keys(e).some((k) => k.startsWith("__reactProps")); }, sel);
  await ready(".ck-tool input");
  if (kind === "stress") { await p.locator(".ck-work .ck-choices label").first().click(); await p.waitForTimeout(300); }
  t(`/check/${kind}: 質問の画面に付いていない`, await p.evaluate(() => !document.querySelector(".ck-ask .lp-rv, .ck-ask .mv, .ck-ask [class*='lp-e'], .mv .ck-ask, .lp-rv .ck-ask")));
  for (const q of await p.locator(".ck-ask fieldset").all()) await q.locator(".ck-choices label").last().click();
  await p.locator(".ck-submit").click(); await p.locator(".ck-result").waitFor();
  const r = await p.evaluate((MOVES) => { const re = new RegExp(`^(${MOVES})$`); const hit = (e) => e.getAnimations().filter((a) => re.test(a.animationName ?? "")).length; return { twice: [...document.querySelectorAll(".ck-result *")].filter((e) => hit(e) > 1).length, tel: [...document.querySelectorAll('.ck-result a[href^="tel:"]')].filter((e) => { for (let x = e; x; x = x.parentElement) if (hit(x)) return true; return false; }).length, lp: document.querySelectorAll(".ck-result .lp-rv, .ck-result [class*='lp-e']").length }; }, MOVES);
  t(`/check/${kind}: 結果は、二重に動かず、電話番号は遅れない`, r.twice === 0 && r.tel === 0 && r.lp === 0, r);
  await p.waitForTimeout(2600); await p.evaluate(() => scrollTo({ top: 1e6, behavior: "instant" })); await p.waitForTimeout(1200);
  t(`/check/${kind}: 結果のあとに、うすいままの所が無い`, (await faded(p, true)).length === 0, await faded(p, true)); await p.context().close();
}
const jobs = [...ON.map((x) => () => on(x)), ...OFF.map((x) => () => off(x)), ...["stress", "utsu", "fuan", "jikokouteikan"].map((x) => () => check(x))];
await Promise.all([0, 1, 2, 3, 4].map(async () => { for (let j; (j = jobs.shift()); ) await j().catch((e) => t(String(e).slice(0, 300), false)); }));
await browser.close();
console.log(`motion: ${ok} / ${ok + ng.length} 合格`); process.exitCode = ng.length ? 1 : 0;
