// 画面の確かめ：用紙のライブプレビュー(段階1)。幅 1280/1100/1099/375/768 を通る。確かめに使うのは架空の下書きだけ。
//   node scripts/verify-moushitatesho/gamen/run.cjs live <画面写真を置くフォルダ>   (先に npm run build)
//   node scripts/verify-moushitatesho/gamen/live.cjs <origin> <フォルダ>            (本番などを直接見る)
// 使い方: node miru.cjs <origin> <出力フォルダ>
const { chromium } = require("playwright");
const ORIGIN = process.argv[2], OUT = process.argv[3];
const KEY = "shougainenkin-note:moushitatesho:v3";
const side = (o) => ({ work: null, job: "", commuteMethod: "", commuteHours: "", commuteMinutes: "", daysPrev: "", daysPrevPrev: "", cond: "", reasons: [], reasonsOther: "", daily: {}, sonota: "", ...o });
const W = (id, from, to, jushin, kikan, text) => ({ id, from, to, jushin, kikan, text, work: null });
const SAMPLE = { version: 3, byoumei: "うつ病", hatsubyou: "2017-10", shoshin: "2018-06-12", ninteibi: "2019-12-12",
  waku: [
    W("a", "2017-10", "2018-05", false, "", "職場が変わったころから眠れない日が続き、朝起きられないことが増えた。疲れているだけだと思い、病院には行かなかった。"),
    W("b", "2018-06", "2020-03", true, "みほん内科", "眠れないことと食欲のなさを相談し、月に1回ほど通院した。睡眠の薬を飲んでいた。"),
    W("c", "2020-04", "2023-09", true, "みほんメンタルクリニック", "2週間に1回ほど通院し、薬を飲みながらカウンセリングを受けていた。2021年の春から半年休職した。"),
    W("d", "2023-10", "2024-12", true, "みほんメンタルクリニック", "通院を続けた。"),
    W("e", "2025-01", "2025-06", true, "みほんメンタルクリニック", "通院を続けた。"),
    W("f", "2025-07", "", true, "みほん病院", "転院した。月に1回通院している。"),
  ],
  back: { nintei: side({}), genzai: side({ work: true, job: "事務の補助", cond: "午後になると集中が続かず、帰宅後は横になっている。", daily: { 0: 1, 3: 2 }, sonota: "人の多い場所に行くと動悸がして、買い物は家族に頼むことが多い。" }) },
  techou: null, techouList: [], seikyuusha: { name: "見本 太郎", address: "東京都見本区見本1-2-3", tel: "090-0000-0000" }, moushitateDate: "2026-12-23", daihitsu: null, seikyuuType: null, fontPt: 10.5, updatedAt: "2026-12-23T00:00:00.000Z" };
(async () => {
  const b = await chromium.launch(); const out = [];
  const errs = [];
  const open = async (w, h, o = {}) => {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w < 500 ? 2 : 1, hasTouch: w < 800, reducedMotion: o.reduced ? "reduce" : "no-preference" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errs.push({ kind: "pageerror", text: e.message, url: "" })); p.on("console", (m) => { if (m.type() === "error") errs.push({ kind: "console", text: m.text(), url: m.location().url || "" }); }); p.on("requestfailed", (q) => { if (q.url().startsWith(ORIGIN) && !/ERR_ABORTED/.test(q.failure()?.errorText ?? "")) errs.push({ kind: "requestfailed", text: `読みこめなかった: ${q.url()} ${q.failure()?.errorText ?? ""}`, url: q.url() }); });
    await p.addInitScript(([k, v]) => { if (!sessionStorage.getItem("seeded")) { localStorage.setItem(k, JSON.stringify(v)); sessionStorage.setItem("seeded", "1"); } }, [KEY, SAMPLE]);
    await p.goto(ORIGIN + "/dougu/moushitatesho", { waitUntil: "networkidle" });
    return p;
  };
  const start = async (p) => { await p.getByRole("button", { name: "続きから" }).click(); await p.waitForTimeout(700); };
  const next = async (p, n = 1) => { for (let i = 0; i < n; i++) { await p.locator(".mt-bar .mt-next").click(); await p.waitForTimeout(500); } };
  const over = (p) => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  const shot = (p, name) => p.screenshot({ path: `${OUT}/${name}.png` });
  const say = (k, v) => { out.push(`${k}: ${typeof v === "string" ? v : JSON.stringify(v)}`); };

  /* はじめの画面では読み込まない */
  { const p = await open(1280, 800); const reqs = []; p.on("request", (r) => reqs.push(r.url()));
    say("step0 用紙の部品", await p.evaluate(() => document.querySelectorAll(".mt-lp-view,.mt-lp-panel,.mt-lp-crop,.mt-paper").length));
    await start(p); await p.waitForTimeout(800);
    say("はじめたあとに読んだもの", reqs.filter((u) => /forms\/moushitatesho|MoushitateshoLive|Sheet/.test(u)).map((u) => u.split("/").slice(-1)[0].slice(0, 50)));
    /* パソコン */
    say("1280 step1 横はみ出し", await over(p));
    say("1280 step1 用紙", await p.evaluate(() => { const e = document.querySelector(".mt-lp-paper").getBoundingClientRect(), bar = document.querySelector(".mt-bar").getBoundingClientRect(), pr = document.querySelector(".mt-progress").getBoundingClientRect(), l = document.querySelector(".mt-lp-paper").getBoundingClientRect(), f = document.querySelector(".mt-screen").getBoundingClientRect(); return { paper: [Math.round(e.left), Math.round(e.top), Math.round(e.width), Math.round(e.height)], progressBottom: Math.round(pr.bottom), linksBottom: Math.round(l.bottom), barTop: Math.round(bar.top), formWidth: Math.round(f.width), sheet: document.querySelector(".mt-lp-panel [data-sheet]")?.dataset.sheet, hidden: document.querySelector(".mt-lp-paper").getAttribute("aria-hidden") }; }));
    await p.getByLabel("傷病名(診断書に書かれている名前)").focus(); await p.waitForTimeout(350);
    say("1280 傷病名の枠", await p.evaluate(() => document.querySelector(".mt-lp-panel .mt-lp-frame")?.getAttribute("style")));
    await shot(p, "1280-step1");
    await next(p, 2);  // step3 期間1
    await next(p, 2);  // 期間3
    await p.getByLabel(/この期間のようす/).click(); await p.keyboard.type("家では横になっていることが多かった。"); await p.waitForTimeout(500);
    say("1280 期間3 枠", await p.evaluate(() => document.querySelector(".mt-lp-panel .mt-lp-frame")?.getAttribute("style")));
    say("1280 期間3 紙の字", await p.evaluate(() => [...document.querySelectorAll('.mt-lp-panel [data-field="期間の状況"]')].map((e) => e.textContent.slice(-20))));
    say("1280 切り出しは無い", await p.locator(".mt-lp-crop").count());
    await shot(p, "1280-step3");
    /* 長い文を打つ(重くないか) */
    const t0 = Date.now(); await p.keyboard.type("あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほ".repeat(8), { delay: 0 }); const ms = Date.now() - t0; await p.waitForTimeout(400);
    say("1280 240字を打つ時間(ms)", ms);
    say("1280 収まりませんが出る", await p.locator(".mt-warn").count());
    /* 大きく見る */
    const y0 = await p.evaluate(() => scrollY);
    await p.locator(".mt-lp-paper").click(); await p.waitForTimeout(500);
    say("1280 大きく見る", await p.evaluate(() => { const s = document.querySelector(".mt-lp-zoom-scroll"), f = document.querySelector(".mt-lp-zoom .mt-lp-frame").getBoundingClientRect(), c = document.querySelector(".mt-lp-zoom-bar button").getBoundingClientRect(); return { scrollTop: Math.round(s.scrollTop), frame: [Math.round(f.left), Math.round(f.top), Math.round(f.width), Math.round(f.height)], inView: f.top >= 50 && f.top < innerHeight - 50, close: [Math.round(c.left), Math.round(c.top)], focus: document.activeElement.textContent, htmlOverflow: getComputedStyle(document.documentElement).overflow, label: document.querySelector(".mt-lp-zoom").getAttribute("aria-label") }; }));
    await shot(p, "1280-zoom");
    await p.keyboard.press("Escape"); await p.waitForTimeout(300);
    say("1280 閉じたあと", await p.evaluate((y0) => ({ zoom: document.querySelectorAll(".mt-lp-zoom").length, focus: document.activeElement.tagName, sameScroll: Math.abs(scrollY - y0) < 2, lock: document.documentElement.className }), y0));
    /* かくす・出す */
    await p.getByRole("button", { name: "用紙をかくす" }).click(); await p.waitForTimeout(300);
    say("1280 かくした", await p.evaluate(() => { const f = document.querySelector(".mt-screen").getBoundingClientRect(); return { panel: document.querySelectorAll(".mt-lp-panel").length, form: [Math.round(f.left), Math.round(f.width)], centered: Math.abs((f.left + f.right) / 2 - innerWidth / 2) < 9, focus: document.activeElement.textContent, saved: localStorage.getItem("shougainenkin-note:moushitatesho:paper-hidden"), v3HasKey: /paper|hidden/.test(localStorage.getItem("shougainenkin-note:moushitatesho:v3")) }; }));
    await shot(p, "1280-hidden");
    await p.reload({ waitUntil: "networkidle" }); await start(p);
    say("1280 開き直しても、かくしたまま", await p.evaluate(() => ({ panel: document.querySelectorAll(".mt-lp-panel").length, show: !!document.querySelector(".mt-lp-tools") })));
    await p.getByRole("button", { name: "用紙を出す" }).click(); await p.waitForTimeout(400);
    say("1280 出した", await p.evaluate(() => ({ panel: document.querySelectorAll(".mt-lp-panel").length, focus: document.activeElement.textContent, saved: localStorage.getItem("shougainenkin-note:moushitatesho:paper-hidden") })));
    /* 期間6(続紙)と、裏 */
    await next(p, 2); await next(p, 5); await p.waitForTimeout(400);
    say("1280 期間6の紙", await p.evaluate(() => ({ title: document.querySelector(".mt-kicker")?.textContent, cap: document.querySelector(".mt-lp-panel .mt-lp-cap").textContent, sheet: document.querySelector(".mt-lp-panel [data-sheet]")?.dataset.sheet })));
    await shot(p, "1280-period6");
    await next(p, 1); await p.waitForTimeout(400);
    await p.locator('fieldset.mt-q').nth(1).locator("label").nth(1).click(); await p.waitForTimeout(400);
    say("1280 いまの生活", await p.evaluate(() => ({ cap: document.querySelector(".mt-lp-panel .mt-lp-cap").textContent, sheet: document.querySelector(".mt-lp-panel [data-sheet]")?.dataset.sheet, frame: document.querySelector(".mt-lp-panel .mt-lp-frame")?.getAttribute("style") })));
    await shot(p, "1280-step4");
    await next(p, 3); await p.waitForTimeout(400);
    say("1280 印刷の画面に用紙は無い", await p.evaluate(() => ({ title: document.querySelector(".mt-title").textContent, panel: document.querySelectorAll(".mt-lp-panel,.mt-lp-tools").length })));
    await p.context().close(); }

  /* 1100 ちょうど・1099 */
  for (const w of [1100, 1099]) { const p = await open(w, 760); await start(p); await next(p, 2);
    say(`${w} step3`, await p.evaluate(() => ({ over: document.documentElement.scrollWidth - document.documentElement.clientWidth, panel: document.querySelectorAll(".mt-lp-panel").length, crop: document.querySelectorAll(".mt-lp-crop").length, paperW: Math.round(document.querySelector(".mt-lp-paper")?.getBoundingClientRect().width ?? 0), form: Math.round(document.querySelector(".mt-screen").getBoundingClientRect().width) })));
    await shot(p, `${w}-step3`); await p.context().close(); }

  /* スマホ・タブレット */
  for (const [w, h] of [[375, 740], [768, 1024]]) {
    const p = await open(w, h); await start(p);
    say(`${w} step1`, await p.evaluate(() => ({ over: document.documentElement.scrollWidth - document.documentElement.clientWidth, link: document.querySelector(".mt-lp-tools")?.textContent, linkH: Math.round(document.querySelector(".mt-lp-tools button")?.getBoundingClientRect().height ?? 0), panel: document.querySelectorAll(".mt-lp-panel").length, crop: document.querySelectorAll(".mt-lp-crop").length, titleTop: Math.round(document.querySelector(".mt-title").getBoundingClientRect().top) })));
    await shot(p, `${w}-step1`);
    await next(p, 1);
    say(`${w} step2`, await p.evaluate(() => ({ over: document.documentElement.scrollWidth - document.documentElement.clientWidth, link: document.querySelector(".mt-lp-tools")?.textContent, crop: document.querySelectorAll(".mt-lp-crop").length })));
    await next(p, 1); await next(p, 2); await p.waitForTimeout(1500);   // 期間3
    const pos = () => p.evaluate(() => { const r = (s) => { const e = document.querySelector(s); return e ? Math.round(e.getBoundingClientRect().top + scrollY) : null; }; return { crop: r(".mt-lp-crop"), meter: r(".mt-meter"), hosp: r(".mt-q input[placeholder]"), docH: document.documentElement.scrollHeight }; });
    const before = await pos();
    say(`${w} 期間3`, await p.evaluate(() => { const c = document.querySelector(".mt-lp-crop"), w = document.querySelector(".mt-lp-window").getBoundingClientRect(), m = document.querySelector(".mt-lp-more button").getBoundingClientRect(); return { over: document.documentElement.scrollWidth - document.documentElement.clientWidth, crops: document.querySelectorAll(".mt-lp-crop").length, tools: document.querySelectorAll(".mt-lp-tools").length, cropH: Math.round(c.getBoundingClientRect().height), window: [Math.round(w.width), Math.round(w.height)], linkH: Math.round(m.height), order: [...c.parentElement.children].map((e) => e.className.split(" ")[0]).join(" > "), hidden: document.querySelector(".mt-lp-window").getAttribute("aria-hidden"), tabindex: document.querySelector(".mt-lp-window").getAttribute("tabindex") }; }));
    /* 欄から欄へ続けてタップしても、ずれない */
    const moves = [];
    for (const f of [() => p.getByLabel("病院の名前").tap(), () => p.getByLabel(/この期間のようす/).tap(), () => p.getByLabel("病院の名前").tap(), () => p.getByLabel(/この期間のようす/).tap()]) { await f(); await p.waitForTimeout(350); moves.push(JSON.stringify(await pos()) === JSON.stringify(before) ? true : JSON.stringify(await pos()) + " vs " + JSON.stringify(before)); }
    say(`${w} 続けてタップしても場所が同じ`, moves);
    await p.keyboard.type("家では横になっていることが多かった。"); await p.waitForTimeout(500);
    say(`${w} 切り出しの字`, await p.evaluate(() => document.querySelector('.mt-lp-crop [data-field="期間の状況"]')?.textContent.slice(-18)));
    await p.evaluate(() => { const e = document.querySelector(".mt-lp-crop"); scrollTo(0, e.getBoundingClientRect().top + scrollY - 330); }); await p.waitForTimeout(200);
    await shot(p, `${w}-step3`);
    /* 用紙ぜんたい */
    const y0 = await p.evaluate(() => scrollY);
    await p.locator(".mt-lp-window").tap(); await p.waitForTimeout(600); const yOpen = await p.evaluate(() => scrollY);
    say(`${w} 用紙ぜんたい`, await p.evaluate(() => { const s = document.querySelector(".mt-lp-zoom-scroll"), f = document.querySelector(".mt-lp-zoom .mt-lp-frame").getBoundingClientRect(), c = document.querySelector(".mt-lp-zoom-bar button").getBoundingClientRect(), t = document.querySelector('.mt-lp-zoom [data-field="期間の状況"]'); return { scroll: [Math.round(s.scrollLeft), Math.round(s.scrollTop)], canScroll: [s.scrollWidth > s.clientWidth, s.scrollHeight > s.clientHeight], frame: [Math.round(f.left), Math.round(f.top), Math.round(f.width), Math.round(f.height)], frameInView: f.left >= 0 && f.right <= innerWidth + 1 && f.top > c.bottom && f.top < innerHeight * 0.6, fontPx: +(parseFloat(getComputedStyle(t).fontSize) * (f.width / (parseFloat(document.querySelector(".mt-lp-zoom .mt-lp-frame").style.width) * 96 / 25.4))).toFixed(1), close: [Math.round(c.left), Math.round(c.top), Math.round(c.width), Math.round(c.height)], focus: document.activeElement.textContent, bodyOverflow: getComputedStyle(document.body).overflow }; }));
    await shot(p, `${w}-zoom`);
    await p.evaluate(() => { const s = document.querySelector(".mt-lp-zoom-scroll"); s.scrollTop += 400; s.scrollLeft += 100; }); await p.waitForTimeout(100);
    say(`${w} 動かしても閉じるは同じ所`, await p.evaluate(() => { const c = document.querySelector(".mt-lp-zoom-bar button").getBoundingClientRect(); return [Math.round(c.left), Math.round(c.top), scrollY]; }));
    await p.locator(".mt-lp-zoom-bar button").tap(); await p.waitForTimeout(300);
    say(`${w} 閉じたあと`, await p.evaluate((y0) => ({ zoom: document.querySelectorAll(".mt-lp-zoom").length, focus: document.activeElement.tagName + ":" + (document.activeElement.closest("label")?.querySelector(".mt-label")?.firstChild?.textContent ?? ""), sameScroll: Math.abs(scrollY - y0) < 2 ? true : scrollY + " vs " + y0 }), yOpen));
    /* いまの生活 */
    await next(p, w === 375 ? 4 : 4); await p.waitForTimeout(400);
    say(`${w} いまの生活`, await p.evaluate(() => ({ title: document.querySelector(".mt-title").textContent.slice(0, 8), over: document.documentElement.scrollWidth - document.documentElement.clientWidth, crops: [...document.querySelectorAll(".mt-lp-crop")].map((c) => [c.previousElementSibling?.querySelector(".mt-label")?.textContent.slice(0, 12), Math.round(c.getBoundingClientRect().height), c.querySelector(".mt-slot-text")?.textContent.slice(0, 8)]), tools: document.querySelectorAll(".mt-lp-tools").length })));
    await p.evaluate(() => { const e = document.querySelector(".mt-lp-crop"); scrollTo(0, e.getBoundingClientRect().top + scrollY - 330); }); await p.waitForTimeout(200);
    await shot(p, `${w}-step4`);
    await next(p, 1); say(`${w} 1年6か月`, await p.evaluate(() => ({ link: document.querySelector(".mt-lp-tools")?.textContent, crop: document.querySelectorAll(".mt-lp-crop").length })));
    await next(p, 1); say(`${w} 請求者`, await p.evaluate(() => ({ title: document.querySelector(".mt-title").textContent, link: document.querySelector(".mt-lp-tools")?.textContent, crop: document.querySelectorAll(".mt-lp-crop").length, over: document.documentElement.scrollWidth - document.documentElement.clientWidth })));
    await p.getByLabel("氏名", { exact: true }).tap(); await p.waitForTimeout(200);
    await p.locator(".mt-lp-tools button").tap(); await p.waitForTimeout(500);
    say(`${w} 請求者から用紙`, await p.evaluate(() => { const f = document.querySelector(".mt-lp-zoom .mt-lp-frame")?.getBoundingClientRect(); return { label: document.querySelector(".mt-lp-zoom-bar span").textContent, frameInView: !!f && f.top > 50 && f.top < innerHeight - 40 && f.left >= 0 && f.left < innerWidth }; }));
    await shot(p, `${w}-zoom-seikyuusha`);
    await p.context().close();
  }

  /* 375 でキーボードが出た状態(見える高さが縮んだ状態で代用) */
  { const p = await open(375, 740); await start(p); await next(p, 4);
    await p.getByLabel(/この期間のようす/).tap(); await p.setViewportSize({ width: 375, height: 400 }); await p.waitForTimeout(300);
    await p.keyboard.type("あ"); await p.waitForTimeout(400);
    say("375 キーボード(高さ400)", await p.evaluate(() => { const a = document.activeElement.getBoundingClientRect(), pr = document.querySelector(".mt-progress").getBoundingClientRect(), bar = document.querySelector(".mt-bar").getBoundingClientRect(), n = document.querySelector(".mt-next").getBoundingClientRect(); return { field: document.activeElement.tagName, caretAreaVisible: a.bottom > pr.bottom + 20 && a.top < bar.top - 20, fieldTopBottom: [Math.round(a.top), Math.round(a.bottom)], progressBottom: Math.round(pr.bottom), barTop: Math.round(bar.top), nextVisible: n.top >= 0 && n.bottom <= innerHeight, over: document.documentElement.scrollWidth - document.documentElement.clientWidth }; }));
    await shot(p, "375-keyboard");
    await p.getByLabel("病院の名前").tap(); await p.waitForTimeout(300);
    say("375 キーボード 病院の名前へ", await p.evaluate(() => { const a = document.activeElement.getBoundingClientRect(), pr = document.querySelector(".mt-progress").getBoundingClientRect(), bar = document.querySelector(".mt-bar").getBoundingClientRect(); return { visible: a.top >= pr.bottom - 1 && a.bottom <= bar.top + 1, top: Math.round(a.top), bottom: Math.round(a.bottom) }; }));
    await p.context().close(); }

  /* 動きを減らす */
  { const p = await open(1280, 800, { reduced: true }); await start(p); await p.getByLabel("傷病名(診断書に書かれている名前)").focus(); await p.waitForTimeout(300);
    say("動きを減らす", await p.evaluate(() => { const f = getComputedStyle(document.querySelector(".mt-lp-frame")), l = getComputedStyle(document.querySelector(".mt-lp-view > .mt-lp-layer")); return { frameTransition: f.transitionDuration + " / " + f.transitionProperty, layerAnimation: l.animationName }; }));
    await p.context().close(); }
  { const p = await open(1280, 800); await start(p); await p.getByLabel("傷病名(診断書に書かれている名前)").focus(); await p.waitForTimeout(300);
    say("動きあり(くらべる用)", await p.evaluate(() => { const f = getComputedStyle(document.querySelector(".mt-lp-frame")), l = getComputedStyle(document.querySelector(".mt-lp-view > .mt-lp-layer")); return { frameTransition: f.transitionDuration, layerAnimation: l.animationName, frameBg: f.backgroundColor, frameBorder: f.borderTopWidth + " " + f.borderTopColor }; }));
    await p.context().close(); }
  { /* ブラウザの欄。決まりは README.md「ブラウザのエラーの見方」。仕分けは scripts/lib/browser-errors.mjs */
    const { sortBrowserErrors } = await import(require("node:url").pathToFileURL(require("node:path").join(__dirname, "../../lib/browser-errors.mjs")).href);
    const seen = new Set(), list = errs.filter((e) => { const k = e.kind + e.text + e.url; if (seen.has(k)) return false; seen.add(k); return true; });
    const r = sortBrowserErrors(list, ORIGIN);
    say("エラー", r.stop ? "あり(下に全文)" : "なし");
    for (const [k, label] of [["ng", "不合格"], ["ask", "迷うもの(止めて聞く)"], ["ad", "広告の枠の Report Only(不合格にしない。全文を記録)"]]) for (const e of r[k]) say(`ブラウザの欄・${label}`, e);
    if (r.stop) process.exitCode = 1; }
  console.log(out.join("\n")); console.log(`くらべた回数 ${out.length}`); await b.close();
})().catch((e) => { console.error("NG", e); process.exit(1); });
