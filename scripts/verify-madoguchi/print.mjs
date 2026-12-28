// 実際に印刷して A4 何枚か測る(§8-10)。375px の横スクロール(§8-12)と通信(§8-11)も見る。
//   npm run build && node scripts/verify-madoguchi/print.mjs
import { goukaku } from "../lib/goukaku.mjs";
import { chromium } from "playwright";
import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const PORT = process.env.MADOGUCHI_PORT ?? "3230";
const PY = process.env.PYTHON ?? "python3";
const chrome = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const out = path.join(process.cwd(), "scripts/verify-madoguchi/fixtures/print.json");
const work = mkdtempSync(path.join(tmpdir(), "madoguchi-print-"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const url = `http://127.0.0.1:${PORT}/dougu/madoguchi`;

/* 前回の残骸が同じポートに居ると、古いビルドに繋がって測り間違える。先に落とす。 */
try { execFileSync("bash", ["-c", `lsof -ti tcp:${PORT} | xargs -r kill`], { stdio: "ignore" }); } catch { /* 居なければよい */ }
await sleep(500);
const server = spawn("npm", ["run", "start", "--", "-p", PORT], { cwd: process.cwd(), stdio: "ignore" });
let ready = false;
for (let i = 0; i < 60; i += 1) {
  try { if ((await fetch(url)).ok) { ready = true; break; } } catch { /* まだ */ }
  await sleep(1000);
}
if (!ready) { server.kill("SIGTERM"); throw new Error("検証用サーバーが起動しない"); }

const browser = await chromium.launch({ headless: true, executablePath: chrome, args: ["--font-render-hinting=none"] });

/* 2026-09-06 の刷新で最初の操作は市区町村名の検索欄(B-1-1)。候補から「{都道府県} {市区町村}」を押す。 */
async function pick(page, pref, city) {
  /* ハイドレーション前に打つと onChange が付いておらず候補が出ない。出るまで打ち直す。 */
  for (let i = 0; i < 20; i += 1) {
    await page.fill("#md-search", "");
    await page.fill("#md-search", city);
    await sleep(300);
    if (await page.locator(".md-hits button").count() > 0) break;
  }
  const hit = page.locator(".md-hits button").filter({ hasText: new RegExp(`^${pref} ${city}$`) }).first();
  if (await hit.count() === 0) throw new Error(`候補に ${pref} ${city} が無い`);
  await hit.click();
  await page.locator(".md-office").first().waitFor();
  await sleep(300);
}

async function run(name, { pref, city }) {
  const picked = `${pref} ${city}`;
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(url);
  await page.locator("#md-search").waitFor();
  await sleep(600);
  /* 2026-09-03 の作り直しで、制度と20歳前の設問は消えた。最初の操作は住所だけ(指示書 B-3)。 */
  await pick(page, pref, city);
  await page.emulateMedia({ media: "print" });
  await page.evaluate(() => window.dispatchEvent(new Event("beforeprint")));   // 印刷のときと同じに、折りたたみを全部開く
  await page.evaluate(() => document.fonts?.ready);
  await sleep(300);
  const layout = await page.evaluate((want) => {
    const main = document.querySelector(".md-main");
    const t = main.innerText;
    return {
      contentMm: +(main.getBoundingClientRect().height / (96 / 25.4)).toFixed(1),
      office: /年金事務所|街角の年金相談センター/.test(t),
      yoyaku: t.includes("予約受付専用電話"),
      mochimono: t.includes("行く日の持ち物"),
      ask: t.includes("窓口で聞くこと"),
      say: t.includes("電話で言うこと"),
      kokuminLink: t.includes("国民年金の窓口を検索する"),
      printHead: document.querySelector(".md-printhead")?.offsetParent !== null,
      /* 印刷で消える要素(街角の一覧)は数えない */
      items: [...document.querySelectorAll(".md-office, ul.md-list li")]
        .filter((e) => e.offsetParent !== null)
        .map((e) => e.innerText.replace(/\s+/g, "")).filter(Boolean),
      machikadoOnPrint: [...document.querySelectorAll(".md-screen-only")].some((e) => e.offsetParent !== null),
      /* 紙には選んだ地名だけを出す。選択欄は出さない(仕上げ指示 4)。 */
      pickedOnPrint: t.replace(/\s+/g, " ").includes(want),
      selectsOnPrint: [...document.querySelectorAll(".md-main select")].filter((e) => e.offsetParent !== null).length,
    };
  }, picked);
  const file = path.join(work, `${name}.pdf`);
  await page.pdf({ path: file, format: "A4", printBackground: true, preferCSSPageSize: true, margin: { top: "0", right: "0", bottom: "0", left: "0" } });
  const pdf = JSON.parse(execFileSync(PY, ["-c",
    "import fitz,sys,json,re;d=fitz.open(sys.argv[1]);print(json.dumps({'pages':d.page_count,'text':[re.sub(r'\\s+','',p.get_text()) for p in d]}))", file], { encoding: "utf8" }).trim());
  const splitItems = layout.items.filter((f) => !pdf.text.some((pg) => pg.includes(f))).map((s) => s.slice(0, 24));
  await context.close();
  return { name, pages: pdf.pages, splitItems, itemCount: layout.items.length, ...layout, items: undefined };
}

const cases = [];
cases.push(await run("横浜市南区(厚年と国年で違う)", { pref: "神奈川県", city: "横浜市南区" }));
cases.push(await run("水戸市(分かれる市)", { pref: "茨城県", city: "水戸市" }));
cases.push(await run("東京都新宿区", { pref: "東京都", city: "新宿区" }));

const mobileCtx = await browser.newContext({ viewport: { width: 375, height: 900 } });
const mp = await mobileCtx.newPage();
const network = [];
mp.on("request", (r) => {
  const u = r.url();
  if (/\/_next\/static\//.test(u) || u === url) return;
  network.push({ method: r.method(), url: u, prefetch: /[?&]_rsc=/.test(u) || /\/icon\d*\.png|favicon/.test(u), ads: /googlesyndication\.com|doubleclick\.net|adtrafficquality\.google|google\.com\/recaptcha/.test(u), hasBody: !!r.postData() });
});
await mp.goto(url);
await mp.locator("#md-search").waitFor();
await sleep(600);
await pick(mp, "茨城県", "水戸市");
await sleep(500);
const mobile = await mp.evaluate(() => {
  const de = document.documentElement;
  return { scrollWidth: de.scrollWidth, clientWidth: de.clientWidth,
    overflowing: [...document.querySelectorAll(".md-page *")].filter((el) => el.getBoundingClientRect().right > de.clientWidth + 1).length };
});
await mobileCtx.close();
await browser.close();
server.kill("SIGTERM");

writeFileSync(out, `${JSON.stringify({ generatedAt: new Date().toISOString(), cases, mobile, network }, null, 1)}\n`);
for (const c of cases) console.log(`${c.name}: ${c.pages}ページ / ${c.contentMm}mm / 窓口${c.office} 予約${c.yoyaku} 持ち物${c.mochimono} 聞くこと${c.ask} / 地名${c.pickedOnPrint} 選択欄${c.selectsOnPrint} / 割れた項目 ${c.splitItems.length}`);
console.log(`375px: ${mobile.scrollWidth}/${mobile.clientWidth} はみ出し ${mobile.overflowing}`);
console.log(`通信: 先読み・広告以外 ${network.filter((n) => !n.prefetch && !n.ads).length} / 先読み・アイコン ${network.filter((n) => n.prefetch).length} / 広告(全ページ共通) ${network.filter((n) => n.ads).length}`);
goukaku([
  ...cases.flatMap((c) => [
    [`${c.name}: 紙に出て、項目がページの境目で割れない`, c.pages >= 1 && c.itemCount > 0 && c.splitItems.length === 0],
    [`${c.name}: 窓口・予約・持ち物・聞くことがある`, c.office && c.yoyaku && c.mochimono && c.ask],
    [`${c.name}: 選んだ地名だけが出て、選択欄は出ない`, c.pickedOnPrint && c.selectsOnPrint === 0],
  ]),
  ["375px: 横にはみ出さない", mobile.scrollWidth <= mobile.clientWidth],
  ["先読み・アイコン・広告のほかに、通信が無い", network.filter((n) => !n.prefetch && !n.ads).length === 0],
]);
