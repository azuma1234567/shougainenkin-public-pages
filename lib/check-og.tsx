import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { HUB, OG, PAGES } from "@/data/check/texts";
import { CHECK_KINDS, type CheckKind } from "@/lib/check";

/* セルフチェック(/check と3つのチェック)の OGP 画像。作り方は lib/gokai-og.tsx と同じ(同梱フォント・空色×白)。
   出すのは、チェックの名前・時間・「無料・登録なし・答えは送信しません」だけ。障害年金の言葉とサイトの名前は入れない。 */

export const CHECK_OG_SIZE = { width: 1200, height: 630 };
export const CHECK_OG_CONTENT_TYPE = "image/png";
export const CHECK_OG_ALT = OG.alt;

/* 日本語フォントは lib/fonts の同梱のもの(scripts/build-og-font.py)。読み方は lib/gokai-og.tsx と同じ */
const FONT_FAMILY = "Noto Sans JP";
const fontFiles = { 400: "NotoSansJP-Regular.ttf", 700: "NotoSansJP-Bold.ttf" } as const;
let fontsPromise: Promise<{ name: string; data: ArrayBuffer; weight: 400 | 700; style: "normal" }[]> | null = null;
function loadFonts() {
  fontsPromise ??= Promise.all(
    (Object.entries(fontFiles) as [string, string][]).map(async ([weight, file]) => {
      const buffer = await readFile(join(process.cwd(), "lib", "fonts", file));
      return { name: FONT_FAMILY, data: buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) as ArrayBuffer, weight: Number(weight) as 400 | 700, style: "normal" as const };
    }),
  );
  return fontsPromise;
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", background: "#f4f8f3", color: "#22332b", fontFamily: FONT_FAMILY, padding: "44px" }}>
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          border: "4px solid #2f6b4f",
          borderRadius: "28px",
          background: "#ffffff",
          padding: "50px 60px",
          overflow: "hidden",
        }}
      >
        {children}
        <div style={{ display: "flex", alignSelf: "flex-start", padding: "14px 28px", borderRadius: "999px", background: "#e6f0e8", color: "#1f4a36", fontSize: 34, fontWeight: 700 }}>
          {OG.promise}
        </div>
      </div>
    </div>
  );
}

/* 3つのチェックのページ: 名前を大きく、その下に時間 */
export async function checkOgImage(kind: CheckKind) {
  const fonts = await loadFonts();
  const page = PAGES[kind];
  return new ImageResponse(
    (
      <Frame>
        <div style={{ display: "flex", flexDirection: "column", gap: "26px" }}>
          <div style={{ fontSize: 32, fontWeight: 700, color: "#2f6b4f" }}>{HUB.h1}</div>
          <div style={{ fontSize: 80, fontWeight: 700, lineHeight: 1.25 }}>{page.cardName}</div>
          <div style={{ fontSize: 48, fontWeight: 700, color: "#1f4a36" }}>{page.time}</div>
        </div>
      </Frame>
    ),
    { ...CHECK_OG_SIZE, fonts },
  );
}

/* 入口(/check): 名前と、3つのチェックの名前と時間 */
export async function checkHubOgImage() {
  const fonts = await loadFonts();
  return new ImageResponse(
    (
      <Frame>
        <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.25 }}>{HUB.h1}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "8px" }}>
            {CHECK_KINDS.map((kind) => (
              <div key={kind} style={{ display: "flex", alignItems: "baseline", gap: "24px", fontSize: 38 }}>
                <span style={{ fontWeight: 700 }}>{PAGES[kind].cardName}</span>
                <span style={{ color: "#1f4a36" }}>{PAGES[kind].time}</span>
              </div>
            ))}
          </div>
        </div>
      </Frame>
    ),
    { ...CHECK_OG_SIZE, fonts },
  );
}
