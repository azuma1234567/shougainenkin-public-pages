// 画面の確かめ：見本で試す(段階2)。下書きが変わらないこと、端末に何も残らないこと、印刷への道が無いこと。
//   node scripts/verify-moushitatesho/gamen/run.cjs mihon <画面写真を置くフォルダ>  (先に npm run build)
const { chromium } = require("playwright");
const fs = require("fs"); const O = process.argv[2], OUT = process.argv[3], KEY = "shougainenkin-note:moushitatesho:v3", URL_ = O + "/dougu/moushitatesho";
const src = fs.readFileSync(__dirname + "/live.cjs", "utf8"); const SAMPLE = eval("(() => {" + src.slice(src.indexOf("const side ="), src.indexOf("(async () =>")) + "; return SAMPLE; })()");
const RAW = JSON.stringify({ ...SAMPLE, byoumei: "じぶんの下書き", updatedAt: "2026-12-20T01:02:03.000Z" });
(async () => {
  const b = await chromium.launch(); const out = [], errs = []; const say = (k, v) => out.push(`${k}: ${typeof v === "string" ? v : JSON.stringify(v)}`);
  const open = async (w, h, seed, url = URL_) => { const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: w < 500 ? 2 : 1 }); const p = await ctx.newPage();
    p.on("pageerror", (e) => errs.push({ kind: "pageerror", text: e.message, url: "" })); p.on("console", (m) => { if (m.type() === "error") errs.push({ kind: "console", text: m.text(), url: m.location().url || "" }); }); p.on("requestfailed", (q) => { if (q.url().startsWith(O) && !/ERR_ABORTED/.test(q.failure()?.errorText ?? "")) errs.push({ kind: "requestfailed", text: `読みこめなかった: ${q.url()} ${q.failure()?.errorText ?? ""}`, url: q.url() }); });
    if (seed) await p.addInitScript(([k, v]) => { if (!sessionStorage.getItem("s")) { localStorage.setItem(k, v); sessionStorage.setItem("s", "1"); } }, [KEY, RAW]);
    await p.goto(url, { waitUntil: "networkidle" }); return p; };
  const store = (p) => p.evaluate(() => ({ keys: Object.keys(localStorage).sort(), all: JSON.stringify(Object.entries(localStorage).sort()), name: window.name }));
  const next = async (p, n = 1) => { for (let i = 0; i < n; i++) { /* 印刷の前の「診断書と見比べる」(2026-12-26)には、下の帯の「次へ」が無い */ const go = p.getByRole("button", { name: "印刷へ進む", exact: true }); await ((await go.count()) ? go : p.locator(".mt-bar .mt-next")).click(); await p.waitForTimeout(450); } };
  const info = (p) => p.evaluate(() => ({ title: document.querySelector(".mt-title")?.textContent, kicker: document.querySelector(".mt-kicker")?.textContent ?? "", warn: [...document.querySelectorAll(".mt-step .mt-warn")].map((e) => e.textContent.slice(0, 30)), insatsu: document.querySelectorAll('a[href$="/dougu/moushitatesho/insatsu"]').length, status: document.querySelector(".mt-progress [role=status]")?.textContent, bar: document.querySelector(".mt-bar p")?.textContent ?? document.querySelector(".mt-quiet")?.textContent, over: document.documentElement.scrollWidth - document.documentElement.clientWidth }));

  /* 1. 下書きがある人 */
  { const p = await open(1280, 800, true); const s0 = await store(p);
    say("はじめの画面", await p.evaluate(() => ({ resume: !!document.querySelector(".mt-resume"), mihon: document.querySelector(".mt-mihon")?.textContent, linkH: Math.round(document.querySelector(".mt-mihon button").getBoundingClientRect().height) })));
    await p.screenshot({ path: OUT + "/1280-hajime.png" });
    await p.getByRole("button", { name: "見本で試す" }).click(); await p.waitForTimeout(700);
    say("見本 手順1", { ...(await info(p)), byoumei: await p.getByLabel("傷病名(診断書に書かれている名前)").inputValue(), note: await p.locator(".mt-mihon-note").textContent(), paper: await p.evaluate(() => document.querySelector('.mt-lp-panel [data-field="傷病名"]')?.textContent) });
    await p.screenshot({ path: OUT + "/1280-mihon-step1.png" });
    await p.getByLabel("傷病名(診断書に書かれている名前)").fill("うつ病(打ち直し)"); await p.waitForTimeout(1500);
    say("打ち直すと用紙に入る", await p.evaluate(() => document.querySelector('.mt-lp-panel [data-field="傷病名"]')?.textContent));
    say("打ち直したあと、端末とタブは同じ", JSON.stringify(await store(p)) === JSON.stringify(s0));
    /* 全部の画面を通る */
    const seen = []; let warns = 0, ins = 0, notes = 0;
    for (let i = 0; i < 12; i++) { const x = await info(p); seen.push(`${x.kicker}${x.title}`); warns += x.warn.length; ins += x.insatsu; if (i > 0) notes += await p.locator(".mt-mihon-note").count(); if (x.status !== "見本を表示中です。保存されません見本を閉じる") say("帯の文がちがう", x); if (!/見本を閉じる/.test(x.bar)) say("下の帯がちがう", x); if (i === 3) await p.screenshot({ path: OUT + "/1280-mihon-step3.png" }); if (x.title === "印刷") break; await next(p); }
    say("通った画面", seen); say("「この枠に収まりません」などの赤い知らせの数", warns); say("印刷プレビューへのリンクの数", ins);
    say("印刷の画面", await p.evaluate(() => ({ lead: document.querySelectorAll(".mt-screen .mt-lead").length, rows: [...document.querySelectorAll(".mt-done li")].map((e) => e.textContent), note: document.querySelector(".mt-mihon-note")?.textContent, buttons: [...document.querySelectorAll(".mt-screen button, .mt-screen a")].map((e) => e.textContent.slice(0, 16)), files: document.querySelectorAll('input[type=file]').length, folds: document.querySelectorAll(".mt-screen .mt-folds").length, focus: document.activeElement.textContent })));
    await p.screenshot({ path: OUT + "/1280-mihon-insatsu.png" });
    say("最後まで見たあと、端末とタブは同じ", JSON.stringify(await store(p)) === JSON.stringify(s0));
    /* 閉じる */
    await p.locator(".mt-progress").getByRole("button", { name: "見本を閉じる" }).click(); await p.waitForTimeout(600);
    say("閉じたあと", await p.evaluate(() => ({ resume: !!document.querySelector(".mt-resume"), step: document.querySelectorAll(".mt-step").length, note: document.querySelector(".mt-resume-note")?.textContent })));
    await p.waitForTimeout(1200);
    const s1 = await store(p); say("閉じたあと、下書きは1バイトも同じ(保存の時刻も)", s1.all === s0.all && s1.name === s0.name && (await p.evaluate((k) => localStorage.getItem(k), KEY)) === RAW);
    await p.getByRole("button", { name: "続きから" }).click(); await p.waitForTimeout(500);
    say("続きからで開くのは自分の下書き", await p.getByLabel("傷病名(診断書に書かれている名前)").inputValue());
    /* もう一度見本 → 自分の分を書きはじめる */
    await p.goto(URL_ + "?mihon=1", { waitUntil: "networkidle" }); await p.waitForTimeout(500);
    for (let i = 0; i < 12; i++) { if ((await info(p)).title === "印刷") break; await next(p); }
    await p.getByRole("button", { name: "自分の分を書きはじめる" }).click(); await p.waitForTimeout(600);
    say("自分の分を書きはじめる(下書きあり)", { byoumei: await p.getByLabel("傷病名(診断書に書かれている名前)").inputValue(), status: (await info(p)).status, url: p.url().replace(O, "") });
    /* 見本のあと /insatsu を直接 */
    await p.goto(URL_ + "?mihon=1", { waitUntil: "networkidle" }); await p.waitForTimeout(400);
    await p.goto(URL_ + "/insatsu", { waitUntil: "networkidle" }); await p.waitForTimeout(1200);
    say("/insatsu を直接(下書きあり)", await p.evaluate(() => ({ url: location.pathname, mihon: /みほん内科|うつ病/.test(document.body.innerText) && !/じぶんの下書き/.test(document.body.innerText), own: document.querySelector('[data-field="傷病名"]')?.textContent })));
    await p.context().close(); }

  /* 2. 下書きが無い人。?mihon=1 で開く(375 と 1280) */
  for (const [w, h] of [[375, 740], [1280, 800]]) { const p = await open(w, h, false, URL_ + "?mihon=1"); await p.waitForTimeout(500);
    say(`${w} ?mihon=1`, { ...(await info(p)), byoumei: await p.getByLabel("傷病名(診断書に書かれている名前)").inputValue(), canonical: await p.evaluate(() => document.querySelector('link[rel=canonical]')?.href), robots: await p.evaluate(() => document.querySelector('meta[name=robots]')?.content ?? "(なし)"), start: await p.evaluate(() => getComputedStyle(document.querySelector(".mt-start .kz-button, .mt-start .mt-ask") ?? document.body).display) });
    await p.screenshot({ path: `${OUT}/${w}-mihon-step1.png` });
    if (w === 375) { await next(p, 2); await p.waitForTimeout(600); const el = p.getByLabel(/この期間のようす/); await el.click(); await p.keyboard.press("End"); await p.keyboard.type("(試し)"); await p.waitForTimeout(500);
      say("375 切り出しに入る", await p.evaluate(() => document.querySelector('.mt-lp-crop [data-field="期間の状況"]')?.textContent.includes("(試し)")));
      await p.evaluate(() => { const e = document.querySelector(".mt-lp-crop"); scrollTo(0, e.getBoundingClientRect().top + scrollY - 330); }); await p.waitForTimeout(200); await p.screenshot({ path: `${OUT}/375-mihon-step3.png` });
      for (let i = 0; i < 12; i++) { if ((await info(p)).title === "印刷") break; await next(p); } await p.screenshot({ path: `${OUT}/375-mihon-insatsu.png` }); say("375 印刷 横はみ出し", (await info(p)).over); }
    say(`${w} 見本の間、端末とタブは空`, await store(p));
    if (w === 1280) { await p.goto(URL_ + "/insatsu", { waitUntil: "networkidle" }); await p.waitForTimeout(1200); say("/insatsu を直接(下書きなし)", await p.evaluate(() => ({ url: location.pathname, mihon: /みほん内科/.test(document.body.innerText) }))); await p.goto(URL_ + "?mihon=1", { waitUntil: "networkidle" }); await p.waitForTimeout(400); }
    await p.locator(".mt-bar, .mt-quiet").getByRole("button", { name: "見本を閉じる" }).click(); await p.waitForTimeout(500);
    say(`${w} 閉じたあと`, { url: p.url().replace(O, ""), start: await p.getByRole("button", { name: "はじめる" }).count(), store: await store(p) });
    if (w === 375) await p.screenshot({ path: `${OUT}/375-hajime.png` });
    await p.reload({ waitUntil: "networkidle" }); say(`${w} 読みこみ直すと`, { step: await p.locator(".mt-step").count(), start: await p.getByRole("button", { name: "はじめる" }).count() });
    if (w === 1280) { await p.goto(URL_ + "?mihon=1", { waitUntil: "networkidle" }); for (let i = 0; i < 12; i++) { if ((await info(p)).title === "印刷") break; await next(p); } await p.getByRole("button", { name: "自分の分を書きはじめる" }).click(); await p.waitForTimeout(500);
      say("自分の分を書きはじめる(下書きなし)", { byoumei: await p.getByLabel("傷病名(診断書に書かれている名前)").inputValue(), status: (await info(p)).status, url: p.url().replace(O, "") }); }
    await p.context().close(); }

  /* 3. 「この端末に残さない」を選んでいる人 */
  { const p = await open(1280, 800, false); await p.getByRole("button", { name: "はじめる" }).click(); await p.waitForTimeout(400);
    await p.getByLabel("傷病名(診断書に書かれている名前)").fill("のこさない人"); await p.waitForTimeout(900);
    for (let i = 0; i < 12; i++) { if ((await info(p)).title === "印刷") break; await next(p); }
    await p.getByText("保存について").click(); await p.waitForTimeout(300);
    await p.getByLabel("共用のパソコンなので、この端末に残さない").check(); await p.getByRole("button", { name: "消して、残さない" }).click(); await p.waitForTimeout(500);
    say("残さないを選んだ直後", await store(p));
    for (let i = 0; i < 12; i++) { if (await p.locator(".mt-step").count() === 0) break; await p.getByRole("button", { name: "戻る" }).first().click(); await p.waitForTimeout(350); }
    await p.getByRole("button", { name: "見本で試す" }).click(); await p.waitForTimeout(500);
    await p.getByLabel("傷病名(診断書に書かれている名前)").fill("打ち直し"); await p.waitForTimeout(1300);
    await p.getByRole("button", { name: "用紙をかくす" }).click(); await p.waitForTimeout(300); await p.getByRole("button", { name: "用紙を出す" }).click(); await p.waitForTimeout(300);
    say("残さない人：見本の間", await store(p));
    await p.locator(".mt-progress").getByRole("button", { name: "見本を閉じる" }).click(); await p.waitForTimeout(1300);
    say("残さない人：閉じたあと", await store(p)); await p.context().close(); }

  /* 4. 下書きあり・見本で用紙をかくす → 端末に書かない */
  { const p = await open(1280, 800, true, URL_ + "?mihon=1"); await p.waitForTimeout(400); const s0 = await store(p);
    await p.getByRole("button", { name: "用紙をかくす" }).click(); await p.waitForTimeout(400);
    say("見本で用紙をかくしても、端末は同じ", JSON.stringify(await store(p)) === JSON.stringify(s0)); await p.context().close(); }
  { const strip = (h) => h.replace(/<script[^>]*>[\s\S]*?<\/script>/g, "").replace(/<link[^>]*>/g, (m) => /canonical/.test(m) ? m : "");
    const A = strip(await (await fetch(URL_)).text()), B = strip(await (await fetch(URL_ + "?mihon=1")).text());
    const P = strip(await (await fetch("https://shougainenkin-note.net/dougu/moushitatesho")).text());
    const text = (h) => h.replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, "\n").split("\n").map((s) => s.trim()).filter(Boolean);
    const pa = text(P), aa = text(A); const added = aa.filter((l) => !pa.includes(l)), gone = pa.filter((l) => !aa.includes(l));
    say("サーバーが出す HTML：?mihon=1 とパラメータ無しが同じ", A === B);
    say("本番の今の HTML とくらべて、増えた文", added); say("減った文", gone);
    const sm = await (await fetch(O + "/sitemap.xml")).text(); say("サイトマップに mihon", /mihon/.test(sm)); }
  { /* ブラウザの欄。決まりは README.md「ブラウザのエラーの見方」。仕分けは scripts/lib/browser-errors.mjs */
    const { sortBrowserErrors } = await import(require("node:url").pathToFileURL(require("node:path").join(__dirname, "../../lib/browser-errors.mjs")).href);
    const seen = new Set(), list = errs.filter((e) => { const k = e.kind + e.text + e.url; if (seen.has(k)) return false; seen.add(k); return true; });
    const r = sortBrowserErrors(list, O);
    say("エラー", r.stop ? "あり(下に全文)" : "なし");
    for (const [k, label] of [["ng", "不合格"], ["ask", "迷うもの(止めて聞く)"], ["ad", "広告の枠の Report Only(不合格にしない。全文を記録)"]]) for (const e of r[k]) say(`ブラウザの欄・${label}`, e);
    if (r.stop) process.exitCode = 1; }
  console.log(out.join("\n")); console.log(`くらべた回数 ${out.length}`); await b.close();
})().catch((e) => { console.log("NG", e.message.slice(0, 600)); process.exit(1); });
