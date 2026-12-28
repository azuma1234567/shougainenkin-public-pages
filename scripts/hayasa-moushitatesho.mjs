// 申立書の道具のページの速さを、2つのサーバー(変える前・変えた後)で交互に測ってくらべる(2026-12-28)。
//   node scripts/hayasa-moushitatesho.mjs http://localhost:3362 http://localhost:3361 [回数=7]
// スマホの遅い回線のまね: 下り 1.6Mbps・往復 150ms・CPU 4分の1(Lighthouse のスマホと同じ値)。毎回、何も覚えていないブラウザで開く。
// 外のサイト(広告・計測)は、日によって変わるので止める。操作への反応は、Event Timing の duration(押してから次に描くまで)。
import { chromium } from "playwright";
const [before, after, times = "7"] = process.argv.slice(2), PATH = "/dougu/moushitatesho";
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH });
const mid = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
async function one(origin) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await context.route((u) => u.hostname !== "localhost", (r) => r.abort());
  const page = await context.newPage(); page.setDefaultTimeout(12000); const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable"); await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.addInitScript(() => {
    window.__s = { lcp: 0, cls: 0, ev: [] };
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__s.lcp = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__s.cls += e.value; }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.interactionId) window.__s.ev.push(e.duration); }).observe({ type: "event", buffered: true, durationThreshold: 16 });
  });
  await page.goto(origin + PATH, { waitUntil: "load" }); await page.waitForTimeout(1200);
  const { lcp, cls } = await page.evaluate(() => window.__s);
  const act = async (run) => { await page.evaluate(() => { window.__s.ev = []; }); await run(); await page.waitForTimeout(450); return page.evaluate(() => Math.max(0, ...window.__s.ev)); };
  const next = () => page.locator(".mt-next").tap(), out = {};
  out["はじめる"] = await act(() => page.getByRole("button", { name: "はじめる", exact: true }).tap());
  await page.waitForTimeout(1500);
  out["傷病名を打つ"] = await act(() => page.getByLabel("傷病名(診断書に書かれている名前)").pressSequentially("utsu", { delay: 60 }));
  out["次へ(2/5)"] = await act(next);
  const month = page.locator('input[type="month"]').first(); await month.fill("2020-04"); await page.waitForTimeout(300);
  out["2/5で押す"] = await act(() => page.locator(".mt-check input").first().tap({ force: true }));
  out["次へ(3/5)"] = await act(next);
  out["3/5で選ぶ"] = await act(() => page.locator(".mt-choices input").nth(1).tap({ force: true }));
  out["3/5で打つ"] = await act(() => page.locator(".mt-screen textarea").first().pressSequentially("nemurenai", { delay: 60 }));
  out["次へ(4/5)"] = await act(next);
  out["ずれの合計(全部の操作のあと)"] = await page.evaluate(() => window.__s.cls);
  await context.close(); return { "LCP(ms)": lcp, "CLS": cls, ...out };
}
const all = { before: [], after: [] };
await one(before).catch(() => {}); await one(after).catch(() => {}); // 1回目はサーバーの準備のぶん。数えない
for (let i = 0; i < Number(times); i += 1) for (const [k, o] of i % 2 ? [["after", after], ["before", before]] : [["before", before], ["after", after]]) all[k].push(await one(o));
await browser.close();
const show = (v) => (v < 5 && v !== 0 ? v.toFixed(4) : String(Math.round(v)));
console.log("項目 | 前(中央) | 後(中央) | 前(最小〜最大) | 後(最小〜最大)");
for (const key of Object.keys(all.before[0])) { const [b, a] = [all.before, all.after].map((l) => l.map((x) => x[key])); console.log([key, show(mid(b)), show(mid(a)), `${show(Math.min(...b))}〜${show(Math.max(...b))}`, `${show(Math.min(...a))}〜${show(Math.max(...a))}`].join(" | ")); }
