/* iPhone・iPad 用。プレビューに出ている紙から、端末の中で PDF を作る(2026-12-17)。
   iOS の印刷は @page の大きさと余白0に従わず、紙を約88%に縮め、URL と日付を紙の下に刷り込み、
   A3 と A4 を1つの PDF に混ぜられない(iOS 26.3 で確認)。だから印刷を通さず、原寸の PDF を直接作る。
   - 大きさと位置は画面のプレビューと同じ DOM から採る(設計書 §3-3)。縮小はしない。
   - 様式の背景は線のまま(data/moushitatesho/pdf-forms.ts)。利用者の文字は端末の書体で描いて 400dpi の画像にする。
   - 入力はサーバーへ送らない。fetch/XHR/sendBeacon/WebSocket を書かない。 */
import { PDF_FORMS } from "@/data/moushitatesho/pdf-forms";

const PX = 96 / 25.4;          // 1mm = 96/25.4 CSSピクセル
const PT = 72 / 25.4;          // 1mm = 72/25.4 ポイント
const DPI = 400;
const K = DPI / 96;            // CSSピクセル → 画像の画素
const n = (v: number) => String(+v.toFixed(3));

type Box = { x0: number; y0: number; x1: number; y1: number };
type Glyph = { text: string; x: number; y: number };

/* ---- PDF の部品を番号つきで貯める ---- */
class Pdf {
  private objects: (string | Uint8Array)[][] = [];
  add(...parts: (string | Uint8Array)[]) { this.objects.push(parts); return this.objects.length; }
  set(id: number, ...parts: (string | Uint8Array)[]) { this.objects[id - 1] = parts; }
  stream(dict: string, data: Uint8Array) {
    return this.add(`<< ${dict} /Length ${data.length} >>\nstream\n`, data, "\nendstream");
  }
  blob(root: number, info: number) {
    const enc = new TextEncoder();
    const out: Uint8Array[] = [];
    let size = 0;
    const push = (v: string | Uint8Array) => { const b = typeof v === "string" ? enc.encode(v) : v; out.push(b); size += b.length; };
    push("%PDF-1.4\n"); push(new Uint8Array([0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a]));
    const at = this.objects.map((parts, i) => { const start = size; push(`${i + 1} 0 obj\n`); parts.forEach(push); push("\nendobj\n"); return start; });
    const xref = size;
    push(`xref\n0 ${at.length + 1}\n0000000000 65535 f \n${at.map((v) => `${String(v).padStart(10, "0")} 00000 n \n`).join("")}`);
    push(`trailer\n<< /Size ${at.length + 1} /Root ${root} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(out as BlobPart[], { type: "application/pdf" });
  }
}

const fromBase64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const utf16 = (s: string) => `<FEFF${[...Array(s.length).keys()].map((i) => s.charCodeAt(i).toString(16).padStart(4, "0")).join("")}>`;

/* PDF の RunLengthDecode。CompressionStream の無い古い iOS でも同じ PDF になるように、これだけを使う。 */
function runLength(src: Uint8Array) {
  const out = new Uint8Array(src.length + Math.ceil(src.length / 128) + 1);
  let o = 0, i = 0;
  while (i < src.length) {
    let run = 1;
    while (run < 128 && i + run < src.length && src[i + run] === src[i]) run += 1;
    if (run > 1) { out[o++] = 257 - run; out[o++] = src[i]; i += run; continue; }
    const start = i;
    while (i < src.length && i - start < 128 && !(src[i] === src[i + 1] && src[i] === src[i + 2])) i += 1;
    out[o++] = i - start - 1;
    out.set(src.subarray(start, i), o);
    o += i - start;
  }
  out[o++] = 128;
  return out.slice(0, o);
}

/* 1文字ずつ(絵文字や結合文字はまとめて)区切る */
function graphemes(text: string) {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    return [...new Intl.Segmenter("ja", { granularity: "grapheme" }).segment(text)].map((s) => s.segment);
  }
  return Array.from(text);
}

/* 画面の文字を、折り返しも字の位置もそのまま読み取って画像にする。単位は紙の左上からの CSS ピクセル。 */
function drawText(el: HTMLElement, sheet: DOMRect, scale: number) {
  const cs = getComputedStyle(el);
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("canvas が使えない");
  const size = parseFloat(cs.fontSize);
  const font = `${cs.fontStyle} ${cs.fontWeight} ${size}px ${cs.fontFamily}`;
  ctx.font = font;
  const m = ctx.measureText("永");
  const up = m.fontBoundingBoxAscent, down = m.fontBoundingBoxDescent;

  const rel = (r: DOMRect): Box => ({
    x0: (r.left - sheet.left) / scale, y0: (r.top - sheet.top) / scale,
    x1: (r.right - sheet.left) / scale, y1: (r.bottom - sheet.top) / scale,
  });
  const glyphs: Glyph[] = [];
  const ink: Box = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    let at = 0;
    for (const g of graphemes(node.nodeValue ?? "")) {
      range.setStart(node, at);
      range.setEnd(node, at += g.length);
      if (!g.trim()) continue;
      const rects = [...range.getClientRects()];
      const r = rects.reverse().find((v) => v.width > 0) ?? rects[0];
      if (!r) continue;
      const b = rel(r);
      glyphs.push({ text: g, x: b.x0, y: (b.y0 + b.y1 + up - down) / 2 });
      ink.x0 = Math.min(ink.x0, b.x0); ink.y0 = Math.min(ink.y0, b.y0);
      ink.x1 = Math.max(ink.x1, b.x1); ink.y1 = Math.max(ink.y1, b.y1);
    }
  }
  if (!glyphs.length) return null;

  /* 字は行の箱から少しはみ出すことがある。枠に入りきらない分は、画面と同じく描かない(overflow:hidden) */
  const pad = size * 0.25;
  const slot = cs.overflowX === "hidden" ? rel(el.getBoundingClientRect()) : null;
  const box: Box = {
    x0: Math.max(ink.x0 - pad, slot?.x0 ?? -Infinity), y0: Math.max(ink.y0 - pad, slot?.y0 ?? -Infinity),
    x1: Math.min(ink.x1 + pad, slot?.x1 ?? Infinity), y1: Math.min(ink.y1 + pad, slot?.y1 ?? Infinity),
  };
  const w = Math.ceil((box.x1 - box.x0) * K), h = Math.ceil((box.y1 - box.y0) * K);
  if (w <= 0 || h <= 0) return null;
  canvas.width = w; canvas.height = h;
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, w, h);
  ctx.setTransform(K, 0, 0, K, -box.x0 * K, -box.y0 * K);
  ctx.font = font; ctx.fillStyle = "#000"; ctx.textBaseline = "alphabetic";
  for (const g of glyphs) ctx.fillText(g.text, g.x, g.y);
  const rgba = ctx.getImageData(0, 0, w, h).data;
  /* 16階調の灰色。1バイトに2画素を詰める(紙は無彩色。絵文字の色もここで落ちる) */
  const gray = new Uint8Array(Math.ceil(w / 2) * h).fill(255);
  for (let row = 0, i = 0; row < h; row += 1) {
    const line = row * Math.ceil(w / 2);
    for (let col = 0; col < w; col += 1, i += 4) {
      const v = Math.round((rgba[i] * 0.299 + rgba[i + 1] * 0.587 + rgba[i + 2] * 0.114) / 17);
      gray[line + (col >> 1)] &= col % 2 ? 0xf0 | v : (v << 4) | 0x0f;
    }
  }
  canvas.width = canvas.height = 0;            // iOS は canvas の合計メモリに上限がある。すぐ返す
  return { data: runLength(gray), w, h, x: box.x0 / PX, y: box.y0 / PX };
}

/* 様式1枚 → PDF の部品1つ。単位は mm(左上が原点)で受け、pt(左下が原点)で書く。 */
async function addSheet(pdf: Pdf, sheet: HTMLElement) {
  const kind = sheet.dataset.sheet ?? "";
  const form = PDF_FORMS[kind];
  if (!form) throw new Error(`様式が無い: ${kind}`);
  const rect = sheet.getBoundingClientRect();
  const scale = rect.width / (form.width * PX);     // 画面の見本は縮めてある。割り戻して原寸にする
  const H = form.height;
  const bbox = `/BBox [0 0 ${n(form.width * PT)} ${n(H * PT)}]`;
  const ops = ["/Form Do"];
  const xobjects = [`/Form ${pdf.stream(`/Type /XObject /Subtype /Form ${bbox} /Filter /FlateDecode`, fromBase64(form.data))} 0 R`];

  /* 楕円。線1本、塗らない。座標は mm のまま style と viewBox に入っている */
  sheet.querySelectorAll<SVGSVGElement>(".mt-slot-circle").forEach((svg) => {
    const e = svg.querySelector("ellipse");
    if (!e) return;
    const get = (k: string) => Number(e.getAttribute(k));
    const x = (parseFloat(svg.style.left) + get("cx")) * PT, y = (H - parseFloat(svg.style.top) - get("cy")) * PT;
    const rx = get("rx") * PT, ry = get("ry") * PT, c = 0.5522847;
    const p = (...v: number[]) => v.map(n).join(" ");
    ops.push(`q 0 G ${n(get("stroke-width") * PT)} w ${p(x + rx, y)} m`,
      `${p(x + rx, y + c * ry, x + c * rx, y + ry, x, y + ry)} c`, `${p(x - c * rx, y + ry, x - rx, y + c * ry, x - rx, y)} c`,
      `${p(x - rx, y - c * ry, x - c * rx, y - ry, x, y - ry)} c`, `${p(x + c * rx, y - ry, x + rx, y - c * ry, x + rx, y)} c`, "s Q");
  });

  let i = 0;
  for (const el of sheet.querySelectorAll<HTMLElement>(".mt-slot-text,.mt-slot-digits")) {
    const img = drawText(el, rect, scale);
    if (!img) continue;
    const mm = 25.4 / DPI, w = img.w * mm, h = img.h * mm;
    /* 白は透かす(様式の線を白で消さない) */
    const id = pdf.stream(`/Type /XObject /Subtype /Image /Width ${img.w} /Height ${img.h} /ColorSpace /DeviceGray `
      + "/BitsPerComponent 4 /Mask [15 15] /Filter /RunLengthDecode", img.data);
    xobjects.push(`/T${i} ${id} 0 R`);
    ops.push(`q ${n(w * PT)} 0 0 ${n(h * PT)} ${n(img.x * PT)} ${n((H - img.y - h) * PT)} cm /T${i} Do Q`);
    i += 1;
    await new Promise((r) => setTimeout(r));      // 画面を固めない
  }
  return pdf.stream(`/Type /XObject /Subtype /Form ${bbox} /Resources << /XObject << ${xobjects.join(" ")} >> >>`,
    new TextEncoder().encode(ops.join("\n")));
}

/* プレビューの紙1枚(.mt-preview-stage の子)= PDF の1ページ。A4分割の半分も、A3 と A4 の混在も、見えているとおりに出る。 */
export async function buildMoushitateshoPdf(stage: HTMLElement): Promise<Blob> {
  await document.fonts?.ready;
  const pdf = new Pdf();
  const pages = pdf.add("");                     // 中身は最後に入れる
  const sheets = new Map<string, number>();      // A4分割では同じ紙が上下2回出る。1回だけ作って使い回す
  const kids: number[] = [];
  for (const page of Array.from(stage.children)) {
    const sheet = page.matches("[data-sheet]") ? (page as HTMLElement) : page.querySelector<HTMLElement>("[data-sheet]");
    if (!sheet) continue;
    const form = PDF_FORMS[sheet.dataset.sheet ?? ""];
    const key = sheet.outerHTML;
    const id = sheets.get(key) ?? await addSheet(pdf, sheet);
    sheets.set(key, id);
    const s = sheet.getBoundingClientRect(), p = page.getBoundingClientRect();
    const toMm = (v: number) => Math.round((v / (s.width / form.width)) * 10) / 10;
    const w = toMm(p.width), h = toMm(p.height);
    const content = `q 1 0 0 1 ${n(toMm(s.left - p.left) * PT)} ${n((h - toMm(s.top - p.top) - form.height) * PT)} cm /Sheet Do Q`;
    kids.push(pdf.add(`<< /Type /Page /Parent ${pages} 0 R /MediaBox [0 0 ${n(w * PT)} ${n(h * PT)}] `
      + `/Resources << /XObject << /Sheet ${id} 0 R >> >> /Contents ${pdf.stream("", new TextEncoder().encode(content))} 0 R >>`));
  }
  pdf.set(pages, `<< /Type /Pages /Count ${kids.length} /Kids [${kids.map((k) => `${k} 0 R`).join(" ")}] >>`);
  /* 印刷するときの初期値を「拡大縮小しない」にする */
  const root = pdf.add(`<< /Type /Catalog /Pages ${pages} 0 R /ViewerPreferences << /PrintScaling /None >> /Lang (ja) >>`);
  return pdf.blob(root, pdf.add(`<< /Title ${utf16("病歴・就労状況等申立書")} >>`));
}
