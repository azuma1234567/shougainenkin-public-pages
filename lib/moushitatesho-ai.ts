/* 申立書の道具から AI へ頼む所(2026-12-28)。
   - **本人が「同意して、AIに送る」を押すまで、このファイルからは何も送らない。**確認のしくみ(Turnstile)も、そのあとに読みこむ。
   - 送る中身は payloadOf だけで作る。ほかの期間・請求者の欄は、受け取りもしない。
   - 同意の記録は、この端末の中だけ(同意した日時と、文の版)。 */
import { DOUI_VERSION, type Komatta } from "@/data/moushitatesho/ai-doui";
import { askDare, askMotto, kotaeAt, kotaeta, toiOf } from "@/data/moushitatesho/shitsumon";
import { kotaeOf } from "@/data/moushitatesho/tasuke";
import type { MoushitateshoState, Waku } from "@/data/moushitatesho/types";

/* ---- 送る中身 ---- */
/* AI へ渡す答えの見出し。アプリの申立書(statementQuestions.ts の label)と同じ言葉。サーバーの指示の文が「助けてもらったこと」を名前で呼ぶ */
const MIDASHI: Record<string, string> = {
  tsuuin: "通院の間隔", chiryou: "治療と薬", shoujouKotoba: "症状", shigoto: "仕事・学校", ie: "家でのこと", komatta: "生活で困ったこと",
  tasuke: "助けてもらったこと", riyuu: "通えなかった理由", shoujou: "症状の程度", kurashi: "生活や仕事",
};
const DARE_NASHI = "（だれがしたかは書かれていない）";
const owari = (v: string) => (/[。！？!?]$/.test(v) ? v : `${v}。`);

/* 答えを、質問の順に1行ずつ。dareNashi は、だれが助けたかが選ばれていないことを AI に伝える印(人を決めさせないため) */
export function kotaeBun(w: Waku, dareNashi = ""): string {
  const lines = toiOf(w.jushin).flatMap((t) => {
    const k = kotaeAt(w, t.id);
    if (!kotaeta(k)) return [];
    const dare = askDare(t, k) ? t.dare!.options.filter((x) => k.dare?.includes(x)) : null;
    const who = !dare ? "" : dare.length ? `（${dare.join("・")}に）` : dareNashi;
    const motto = askMotto(t, k) ? (k.motto ?? "").trim() : "";
    const said = [k.erabi.length ? `${k.erabi.join("、")}${who}` : "", motto ? kotaeOf(k.hitokoto) : k.hitokoto.trim(), motto].filter(Boolean).join("。");
    return said ? [`${MIDASHI[t.id]}：${owari(said)}`] : [];
  });
  if (w.tashi?.trim()) lines.push(`そのほか：${owari(w.tashi.trim())}`);
  return lines.join("\n");
}

export type Okuru = { doui: string; text: string; from: string; to: string; jushin: boolean; byouin: string; byoumei: string };
const ichigyou = (v: string) => v.replace(/\s*[\r\n]+\s*/g, " ").trim().slice(0, 100);
export const payloadOf = (state: Pick<MoushitateshoState, "byoumei">, w: Waku): Okuru => ({
  doui: DOUI_VERSION, text: kotaeBun(w, DARE_NASHI),
  from: w.from, to: w.to || (w.toFumei ? "" : "現在"), jushin: w.jushin, byouin: w.jushin ? ichigyou(w.kikan) : "", byoumei: ichigyou(state.byoumei),
});
export const AI_TEXT_MAX = 4000;

/* 電話番号・基礎年金番号・マイナンバーらしい数字(つなぎの記号や空白をはさんで、10けた以上つづく数字)。
   日付・金額・薬の量は、間に漢字や「〜」「、」が入るので当たらない。サーバーの lib/web-statement/input.ts と同じ決まり */
export function hasPrivateNumber(text: string): boolean {
  const half = text.normalize("NFKC").replace(/[‐‑‒–—―−ー]/g, "-");
  return [...half.matchAll(/\d(?:[-() ]{0,2}\d){8,}/g)].some(([run]) => run.replace(/\D/g, "").length >= 10);
}
/* 送る前に止める理由。無ければ null */
export const tomeru = (p: Okuru): Komatta | null =>
  hasPrivateNumber([p.text, p.byouin, p.byoumei].join("\n")) ? "bangou" : p.text.length > AI_TEXT_MAX ? "nagai" : null;

/* 上の「だれがしたかは書かれていない」が文に写ってきたら、取り除く(短い答えで、ごくまれに起きる) */
export const withoutHint = (made: string) => made.replace(/[（(]?だれがしたか(?:は|が)書かれていない[）)]?/g, "").trim();

/* ---- この端末の中の記録 ---- */
const KEY_DOUI = "shougainenkin-note:moushitatesho:ai-doui", KEY_KAGI = "shougainenkin-note:moushitatesho:ai-kaisuu";
const read = <T,>(key: string): T | null => { try { return JSON.parse(localStorage.getItem(key) ?? "null") as T | null; } catch { return null; } };
const write = (key: string, v: unknown) => { try { localStorage.setItem(key, JSON.stringify(v)); return true; } catch { return false; } };
export type Doui = { version: string; at: string };
export const douiZumi = () => read<Doui>(KEY_DOUI)?.version === DOUI_VERSION;
export const saveDoui = () => write(KEY_DOUI, { version: DOUI_VERSION, at: new Date().toISOString() } satisfies Doui);
export const torikesu = () => { try { localStorage.removeItem(KEY_DOUI); } catch { /* 読めない端末には、記録も無い */ } };

/* 回数を数えるための、でたらめな番号。はじめて送るときに作る。名前とも下書きとも結びつかない */
type Kaisuu = { kagi: string; nokori?: number; tsuki?: string };
const tsuki = () => new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 7);
const kaisuu = (): Kaisuu => { const v = read<Kaisuu>(KEY_KAGI); if (v?.kagi) return v; const made = { kagi: crypto.randomUUID() }; write(KEY_KAGI, made); return made; };
/* 今月あと何回か。まだ分からなければ null */
export const nokoriKaisuu = (): number | null => { const v = read<Kaisuu>(KEY_KAGI); return v?.tsuki === tsuki() && typeof v.nokori === "number" ? v.nokori : null; };

/* ---- 人の操作かどうかの確認(Cloudflare Turnstile) ---- */
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
const AI_URL = process.env.NEXT_PUBLIC_MOUSHITATE_AI_URL || "https://server-lime-phi-79.vercel.app/api/web/statement";
type Turnstile = { render: (el: HTMLElement, o: Record<string, unknown>) => string; remove: (id: string) => void };
let script: Promise<Turnstile> | null = null;
const loadTurnstile = () => (script ??= new Promise<Turnstile>((ok, no) => {
  const s = document.createElement("script");
  s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; s.async = true;
  s.onload = () => { const t = (window as unknown as { turnstile?: Turnstile }).turnstile; if (t) ok(t); else no(new Error("hito")); };
  s.onerror = () => { script = null; s.remove(); no(new Error("tsuushin")); };
  document.head.append(s);
}));
/* 1回送るごとに、新しい印をもらう(印は1回しか使えない)。ふつうは何も出ない。確かめが要るときだけ、place に箱が出る */
async function hitoNoShirushi(place: HTMLElement, signal: AbortSignal): Promise<string> {
  const t = await loadTurnstile();
  return new Promise((ok, no) => {
    let id = "";
    const end = (run: () => void) => { clearTimeout(timer); signal.removeEventListener("abort", stop); try { if (id) t.remove(id); } catch { /* もう無い */ } run(); };
    const stop = () => end(() => no(new Error("yameta")));
    const timer = setTimeout(() => end(() => no(new Error("hito"))), 60_000);
    signal.addEventListener("abort", stop, { once: true });
    if (signal.aborted) { stop(); return; }
    id = t.render(place, {
      sitekey: SITE_KEY, action: "moushitate-ai", appearance: "interaction-only", language: "ja", retry: "never", size: "flexible",
      callback: (token: string) => end(() => ok(token)),
      "error-callback": () => { end(() => no(new Error("hito"))); return true; },
      "timeout-callback": () => end(() => no(new Error("hito"))),
    });
  });
}

/* ---- 送る ---- */
export type Dekita = { bun: string; kiken: boolean; nokori: number };
const RIYUU: Record<string, Komatta> = { tanmatsu: "tanmatsu", moto: "moto", zentai: "zentai", bangou: "bangou", hito: "hito", tomatteiru: "tomatteiru", kazoerarenai: "tomatteiru", shippai: "shippai" };
/* 失敗は、理由の名前(Komatta か "yameta")を message に入れた Error で返す */
export async function tsunagu(p: Okuru, place: HTMLElement, signal: AbortSignal): Promise<Dekita> {
  if (!douiZumi()) throw new Error("doui");
  const why = tomeru(p);
  if (why) throw new Error(why);
  const token = await hitoNoShirushi(place, signal), { kagi } = kaisuu();
  let res: Response;
  try {
    res = await fetch(AI_URL, { method: "POST", signal, credentials: "omit", referrerPolicy: "origin", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...p, kagi, token }) });
  } catch { throw new Error(signal.aborted ? "yameta" : "tsuushin"); }
  const data = (await res.json().catch(() => ({}))) as { bun?: unknown; kiken?: unknown; nokori?: unknown; error?: unknown };
  if (signal.aborted) throw new Error("yameta");
  if (!res.ok) {
    if (data.error === "tanmatsu") write(KEY_KAGI, { kagi, nokori: 0, tsuki: tsuki() });
    throw new Error(RIYUU[String(data.error)] ?? "shippai");
  }
  const bun = typeof data.bun === "string" ? withoutHint(data.bun) : "";
  if (!bun) throw new Error("shippai");
  const nokori = typeof data.nokori === "number" ? data.nokori : 0;
  write(KEY_KAGI, { kagi, nokori, tsuki: tsuki() });
  return { bun, kiken: data.kiken === true, nokori };
}
