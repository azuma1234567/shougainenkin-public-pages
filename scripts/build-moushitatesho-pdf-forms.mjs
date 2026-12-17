/* 様式の背景SVG(public/forms/moushitatesho/*.svg)を、PDF の描画命令に変えて
   data/moushitatesho/pdf-forms.ts に書き出す。iPhone・iPad で、端末の中で PDF を作るときに使う
   (lib/moushitatesho-pdf.ts)。画像にはしない。線は線のまま、SVG と同じ座標で移す。
     npm run build:moushitatesho:pdf-forms            書き出す
     npm run build:moushitatesho:pdf-forms -- --check SVG と書き出し済みのファイルが合っているかだけ見る
   SVG を差し替えたら、必ず書き出し直すこと。 */
import { readFileSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { parse } from "node-html-parser";

const OUT = "data/moushitatesho/pdf-forms.ts";
const FORMS = { "main-front": "main-1", "main-back": "main-2", "cont-front": "cont-1", "cont-back": "cont-2" };
const PT = 72 / 25.4;
const fail = (m) => { throw new Error(m); };

/* 様式の SVG が使っている命令は M L H V C Z(すべて絶対座標)だけ。ほかが来たら止める。 */
function pathOps(d) {
  const tokens = d.match(/[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) ?? [];
  const out = [];
  let x = "0", y = "0", cmd = "", i = 0;
  const next = () => tokens[i++] ?? fail(`数が足りない: ${d.slice(0, 60)}`);
  while (i < tokens.length) {
    if (/[A-Za-z]/.test(tokens[i])) cmd = tokens[i++];
    if (cmd === "Z") { out.push("h"); cmd = ""; continue; }
    if (cmd === "M") { x = next(); y = next(); out.push(`${x} ${y} m`); cmd = "L"; }
    else if (cmd === "L") { x = next(); y = next(); out.push(`${x} ${y} l`); }
    else if (cmd === "H") { x = next(); out.push(`${x} ${y} l`); }
    else if (cmd === "V") { y = next(); out.push(`${x} ${y} l`); }
    else if (cmd === "C") { const p = Array.from({ length: 6 }, next); [x, y] = [p[4], p[5]]; out.push(`${p.join(" ")} c`); }
    else fail(`使えない命令 ${cmd}: ${d.slice(0, 60)}`);
  }
  return out.join("\n");
}

const rgb = (hex) => {
  const m = /^#([0-9a-f]{6})$/i.exec(hex) ?? fail(`使えない色 ${hex}`);
  return [0, 2, 4].map((k) => +(parseInt(m[1].slice(k, k + 2), 16) / 255).toFixed(4)).join(" ");
};
const CAPS = { butt: 0, round: 1, square: 2 }, JOINS = { miter: 0, round: 1, bevel: 2 };
const KNOWN = new Set(["id", "d", "transform", "fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin",
  "stroke-miterlimit", "fill-rule", "clip-rule", "clip-path", "xlink:href"]);

function convert(file) {
  const root = parse(readFileSync(file, "utf8")).querySelector("svg") ?? fail(`${file}: svg が無い`);
  const byId = new Map(root.querySelectorAll("[id]").map((e) => [e.getAttribute("id"), e]));
  const width = parseFloat(root.getAttribute("width")), height = parseFloat(root.getAttribute("height"));
  const [, , vw, vh] = root.getAttribute("viewBox").split(/\s+/).map(Number);
  const base = root.getAttribute("fill") ?? "#000000";
  const out = [];
  const cm = (t) => {
    if (!t) return "";
    const m = /^matrix\(([^)]*)\)$/.exec(t.trim()) ?? fail(`使えない transform ${t}`);
    return `${m[1].split(/[\s,]+/).join(" ")} cm`;
  };
  const target = (e, name) => byId.get((/#([^)"]+)/.exec(e.getAttribute(name) ?? "") ?? fail(`${name} が読めない`))[1])
    ?? fail(`参照先が無い ${e.getAttribute(name)}`);
  /* use が別の use(同じ形の字)を指すことがある。形そのものまでたどる */
  const shapeOf = (e) => {
    let shape = e;
    while (shape.rawTagName === "use") {
      if (shape !== e && shape.getAttribute("transform")) fail(`${file}: 入れ子の use に transform がある`);
      shape = target(shape, "xlink:href");
    }
    return shape.getAttribute("d") ?? fail(`${file}: 形が無い`);
  };
  const walk = (node, inherited) => {
    for (const e of node.childNodes) {
      if (e.nodeType !== 1) continue;
      const tag = e.rawTagName;
      if (tag === "defs" || tag === "clipPath") continue;
      for (const k of Object.keys(e.attributes)) if (!KNOWN.has(k)) fail(`${file}: 使えない属性 ${tag}@${k}`);
      const at = { ...inherited };
      for (const k of ["fill", "stroke", "fill-rule", "stroke-width", "stroke-linecap", "stroke-linejoin", "stroke-miterlimit"]) {
        if (e.getAttribute(k) != null) at[k] = e.getAttribute(k);
      }
      if (tag === "g") {
        out.push("q");
        if (e.getAttribute("transform")) out.push(cm(e.getAttribute("transform")));
        if (e.getAttribute("clip-path")) {
          /* 切り抜きの形が動かしてあっても、q…Q で座標を戻すと切り抜きまで消えるので、形の座標のほうを動かす */
          const shapes = target(e, "clip-path").childNodes.filter((c) => c.nodeType === 1);
          if (shapes.length !== 1) fail(`${file}: 使えない clipPath`);
          const c = shapes[0], t = c.getAttribute("transform");
          const m = t ? /^matrix\(([^)]*)\)$/.exec(t.trim())[1].split(/[\s,]+/).map(Number) : [1, 0, 0, 1, 0, 0];
          const ops = pathOps(shapeOf(c)).split("\n").map((line) => {
            const p = line.split(" "), op = p.pop(), n = p.map(Number), r = [];
            for (let i = 0; i < n.length; i += 2) {
              r.push(+(m[0] * n[i] + m[2] * n[i + 1] + m[4]).toFixed(3), +(m[1] * n[i] + m[3] * n[i + 1] + m[5]).toFixed(3));
            }
            return [...r, op].join(" ");
          }).join("\n");
          out.push(ops, c.getAttribute("clip-rule") === "evenodd" ? "W* n" : "W n");
        }
        walk(e, at);
        out.push("Q");
        continue;
      }
      if (tag !== "path" && tag !== "use") fail(`${file}: 使えない要素 ${tag}`);
      const d = shapeOf(e);
      if (/^M0 0Z$/.test(d)) continue;          // 空白の字。描くものが無い
      const fill = at.fill, stroke = at.stroke ?? "none";
      const t = cm(e.getAttribute("transform"));
      out.push("q");
      if (t) out.push(t);
      if (fill !== "none" && fill !== base) out.push(`${rgb(fill)} rg`);
      if (stroke !== "none") {
        out.push(`${rgb(stroke)} RG ${at["stroke-width"] ?? 1} w ${CAPS[at["stroke-linecap"] ?? "butt"]} J `
          + `${JOINS[at["stroke-linejoin"] ?? "miter"]} j ${at["stroke-miterlimit"] ?? 4} M`);
      }
      const even = at["fill-rule"] === "evenodd" ? "*" : "";
      out.push(pathOps(d), fill !== "none" && stroke !== "none" ? `B${even}` : fill !== "none" ? `f${even}` : "S", "Q");
    }
  };
  /* PDF は左下が原点。紙の大きさ(mm)ちょうどになるように拡大し、上下を返す */
  out.push("q", `${+(width * PT / vw).toFixed(6)} 0 0 ${-(height * PT / vh).toFixed(6)} 0 ${+(height * PT).toFixed(3)} cm`);
  out.push(`${rgb(base)} rg`);
  walk(root, { fill: base });
  out.push("Q");
  return { width, height, data: deflateSync(Buffer.from(out.join("\n"), "latin1"), { level: 9 }).toString("base64") };
}

const forms = Object.entries(FORMS).map(([kind, name]) => [kind, convert(`public/forms/moushitatesho/${name}.svg`)]);
const text = `/* 自動生成。手で書きかえない。scripts/build-moushitatesho-pdf-forms.mjs が
   public/forms/moushitatesho/*.svg から書き出す(様式の背景を PDF の描画命令にしたもの。deflate + base64)。 */
export type PdfForm = { width: number; height: number; data: string };
export const PDF_FORMS: Record<string, PdfForm> = {
${forms.map(([k, v]) => `  "${k}": { width: ${v.width}, height: ${v.height}, data: "${v.data}" },`).join("\n")}
};
`;
if (process.argv.includes("--check")) {
  if (readFileSync(OUT, "utf8") !== text) fail(`${OUT} が SVG と合っていない。npm run build:moushitatesho:pdf-forms で書き出し直す`);
  console.log("○ 様式の背景SVGと、PDF 用の書き出しが合っている");
} else {
  writeFileSync(OUT, text);
  console.log(`${OUT} ${(text.length / 1024).toFixed(0)}KB(${forms.map(([k, v]) => `${k} ${(v.data.length / 1024).toFixed(0)}KB`).join(" / ")})`);
}
