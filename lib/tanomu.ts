/* 「部分的に社労士に頼む」のカードの決まり(画面の部品からも、検査からも使う。検査は tests/tanomu.test.mjs)。 */
import { BAMEN, BAMEN_IDS, MURYOU_SAKI, NAYAMI_KIJI, SHURUI_IDS, TANOMU_KIJI, type Bamen, type Shurui } from "@/data/tanomu";
import { TANOMU_SAKI, type TanomuSaki } from "@/data/tanomu-saki";

/* そのコラムで、下から出すもの */
export type Shita = { dasu: "tanomu"; bamen: Bamen } | { dasu: "nayami" } | { dasu: "nashi" };
export function shitaFor(slug: string): Shita {
  const bamen = BAMEN_IDS.find((id) => TANOMU_KIJI[id].includes(slug));
  if (bamen) return { dasu: "tanomu", bamen };
  return { dasu: NAYAMI_KIJI.includes(slug) ? "nayami" : "nashi" };
}

/* その場面に出す行。順は SHURUI_IDS のまま */
export const gyouFor = (bamen: Bamen): { shurui: Shurui; text: string }[] =>
  SHURUI_IDS.flatMap((shurui) => { const text = BAMEN[bamen].gyou[shurui]; return text ? [{ shurui, text }] : []; });

/* その場面・その頼み方で出す先。0件なら、カードは「システム開発中」の形になる */
export const sakiFor = (bamen: Bamen, shurui: Shurui, all: readonly TanomuSaki[] = TANOMU_SAKI): TanomuSaki[] =>
  all.filter((saki) => saki.dasu && saki.shurui === shurui && (saki.bamen === "all" || saki.bamen.includes(bamen)));

/* 順番を入れかえる(どの並びも同じ確からしさ)。もとの並びは変えない */
export function shuffled<T>(list: readonly T[], random: () => number = Math.random): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/* jun: 一覧の中で、何番目に出ているか(1から) */
export const junOf = (list: readonly { id: string }[], id: string): number => list.findIndex((saki) => saki.id === id) + 1;

const UTM = "utm_source=shougainenkin-note&utm_medium=referral&utm_campaign=tanomu";

/* 出すときの住所。事務所のサイトだけ、どこから来たかの印を付ける(? があれば & でつなぎ、# の前に入れる) */
export function sakiHref({ url, okiba }: Pick<TanomuSaki, "url" | "okiba">): string {
  if (okiba !== "jimusho") return url;
  const at = url.indexOf("#");
  const [page, hash] = at < 0 ? [url, ""] : [url.slice(0, at), url.slice(at)];
  const joint = !page.includes("?") ? "?" : /[?&]$/.test(page) ? "" : "&";
  return `${page}${joint}${UTM}${hash}`;
}

/* 出している先の「確かめた日」のうち、いちばん古い年月を「2026年10月」の形で */
export function oldestMonth(all: readonly Pick<TanomuSaki, "kakunin" | "dasu">[] = TANOMU_SAKI): string {
  const oldest = all.filter((saki) => saki.dasu).map((saki) => saki.kakunin).sort()[0];
  if (!oldest) return "";
  const [y, m] = oldest.split("-").map(Number);
  return `${y}年${m}月`;
}

/* 「先に、無料で聞ける所を見る」の行き先(開いている記事と同じなら、もう1つのほう) */
export const muryouHref = (slug: string): string => `/columns/${MURYOU_SAKI[0] === slug ? MURYOU_SAKI[1] : MURYOU_SAKI[0]}`;
