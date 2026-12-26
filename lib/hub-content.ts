import { stripCheckedDate } from "@/lib/checked-date";
import { apply2026Amounts } from "@/data/amounts";
import byokiTougou from "@/data/hubs/byoki-tougou.json";
import byokiChiteki from "@/data/hubs/byoki-chiteki.json";
import byokiTenkan from "@/data/hubs/byoki-tenkan.json";
import byokiJinzouTouseki from "@/data/hubs/byoki-jinzou-touseki.json";
import byokiGan from "@/data/hubs/byoki-gan.json";
import byokiShinzou from "@/data/hubs/byoki-shinzou.json";
import byokiTounyou from "@/data/hubs/byoki-tounyou.json";
import byokiShitai from "@/data/hubs/byoki-shitai.json";
import byokiHattatsu from "@/data/hubs/byoki-hattatsu.json";
import byokiTekiouFuan from "@/data/hubs/byoki-tekiou-fuan.json";
import byokiNinchishou from "@/data/hubs/byoki-ninchishou.json";
import byokiKoujinou from "@/data/hubs/byoki-koujinou.json";
import byokiIzon from "@/data/hubs/byoki-izon.json";
import byokiKanzou from "@/data/hubs/byoki-kanzou.json";
import byokiKokyuuki from "@/data/hubs/byoki-kokyuuki.json";
import byokiKetsueki from "@/data/hubs/byoki-ketsueki.json";
import byokiShikaku from "@/data/hubs/byoki-shikaku.json";
import byokiChoukaku from "@/data/hubs/byoki-choukaku.json";
import byokiGengo from "@/data/hubs/byoki-gengo.json";
import byokiNanbyou from "@/data/hubs/byoki-nanbyou.json";
import erabuJibunKaIrai from "@/data/hubs/erabu-jibun-ka-irai.json";
import erabuIraiSubekiCase from "@/data/hubs/erabu-irai-subeki-case.json";
import erabuHiyouSouba from "@/data/hubs/erabu-hiyou-souba.json";
import erabuErabikata from "@/data/hubs/erabu-erabikata.json";
import erabuFushikyuNoAto from "@/data/hubs/erabu-fushikyu-no-ato.json";
import joukyouHatachiMae from "@/data/hubs/joukyou-hatachi-mae.json";
import joukyouHatarakinagara from "@/data/hubs/joukyou-hatarakinagara.json";
import joukyouHitorigurashi from "@/data/hubs/joukyou-hitorigurashi.json";
import joukyouShoubyou from "@/data/hubs/joukyou-shoubyou-teatekin-kara.json";
import joukyou65sai from "@/data/hubs/joukyou-65sai-ijou.json";
import joukyouShufu from "@/data/hubs/joukyou-shufu-mushoku.json";
import joukyouGakusei from "@/data/hubs/joukyou-gakusei.json";
import joukyouKazoku from "@/data/hubs/joukyou-kazoku-ga-tetsudau.json";
import joukyouSeikatsuHogo from "@/data/hubs/joukyou-seikatsu-hogo.json";
import nayamiKoushin from "@/data/hubs/nayami-koushin.json";
import nayamiShikyuuTeishi from "@/data/hubs/nayami-shikyuu-teishi.json";
import nayamiShindansho from "@/data/hubs/nayami-shindansho-komatta.json";
import nayamiShoshinbi from "@/data/hubs/nayami-shoshinbi-karute.json";
import nayamiSokyuu from "@/data/hubs/nayami-sokyuu.json";
import nayamiFushikyu from "@/data/hubs/nayami-fushikyu.json";
import byokiUtsuSoukyoku from "@/data/hubs/byoki-utsu-soukyoku.json";
import okaneIkura from "@/data/hubs/okane-ikura.json";
import okaneZeikin from "@/data/hubs/okane-zeikin.json";
import okaneChousei from "@/data/hubs/okane-chousei.json";

const nayamiFushikyuPublished = {
  ...nayamiFushikyu,
  source: nayamiFushikyu.source
    .replace(
      "★codexが日本年金機構・厚生労働省の公表情報で確認して埋めること。確認できなければ、この項目ごと削る。",
      "地方厚生局の案内では、審査請求書を受け付けてから**概ね3〜4か月**かかっているとされています。ただし、内容によってはそれ以上かかる場合があります。",
    )
    .replace(
      "- 日本年金機構「障害年金の請求手続き(診断書の現症日)」・確認日 2026-08-31",
      "- 日本年金機構「障害年金の請求手続き(診断書の現症日)」・確認日 2026-08-31\n- 九州厚生局「社会保険審査官に対する審査請求に関するよくあるご質問Q&A」・確認日 2026-09-02",
    ),
};

/* dateModified はハブの最終更新日(YYYY-MM-DD)。sitemap の lastModified と
   画面の「最終更新」に使う(監査 §4-1・§4-2)。data/hubs/*.json が持つ。
   metaTitle は任意。<title> だけを「何が分かるか」にするときに使い、h1・パンくず・一覧は title のまま
   (docs/seo-2026-09-15-instructions.md §1。columns・gokai の metaTitle と同じ)。
   metaDescription も任意。meta description・og:description・Article.description に使う。本文の1行目が短い(80 字未満)
   ハブだけに持たせる。h1 や本文には出さない(docs/seo-aio-2026-09-23-instructions.md §2)。 */
export type HubContent = { title: string; metaTitle?: string; metaDescription?: string; dateModified: string; breadcrumb: string[]; source: string };
import jukyuugoHataraku from "@/data/hubs/jukyuugo-hataraku.json";
import jukyuugoSagyousho from "@/data/hubs/jukyuugo-sagyousho.json";
import jukyuugoNukedasu from "@/data/hubs/jukyuugo-nukedasu.json";
import jukyuugoOkane from "@/data/hubs/jukyuugo-okane.json";
import jukyuugoAGataHeisa from "@/data/hubs/jukyuugo-a-gata-heisa.json";

export const HUB_CONTENT: Record<string, HubContent> = {
  "/byoki/tougou": byokiTougou, "/byoki/chiteki": byokiChiteki, "/byoki/tenkan": byokiTenkan,
  "/byoki/jinzou-touseki": byokiJinzouTouseki, "/byoki/gan": byokiGan, "/byoki/shinzou": byokiShinzou,
  "/byoki/tounyou": byokiTounyou, "/byoki/shitai": byokiShitai,
  "/byoki/hattatsu": byokiHattatsu, "/byoki/tekiou-fuan": byokiTekiouFuan,
  "/byoki/ninchishou": byokiNinchishou, "/byoki/koujinou": byokiKoujinou, "/byoki/izon": byokiIzon,
  "/byoki/kanzou": byokiKanzou, "/byoki/kokyuuki": byokiKokyuuki, "/byoki/ketsueki": byokiKetsueki,
  "/jukyuugo/hataraku": jukyuugoHataraku, "/jukyuugo/sagyousho": jukyuugoSagyousho,
  "/jukyuugo/nukedasu": jukyuugoNukedasu, "/jukyuugo/okane": jukyuugoOkane,
  "/jukyuugo/a-gata-heisa": jukyuugoAGataHeisa,
  "/byoki/shikaku": byokiShikaku, "/byoki/choukaku": byokiChoukaku, "/byoki/gengo": byokiGengo, "/byoki/nanbyou": byokiNanbyou,
  "/erabu/jibun-ka-irai": erabuJibunKaIrai,
  "/erabu/irai-subeki-case": erabuIraiSubekiCase, "/erabu/hiyou-souba": erabuHiyouSouba,
  "/erabu/erabikata": erabuErabikata, "/erabu/fushikyu-no-ato": erabuFushikyuNoAto,
  "/joukyou/hatachi-mae": joukyouHatachiMae,
  "/joukyou/hatarakinagara": joukyouHatarakinagara, "/joukyou/hitorigurashi": joukyouHitorigurashi,
  "/joukyou/shoubyou-teatekin-kara": joukyouShoubyou, "/nayami/koushin": nayamiKoushin,
  "/joukyou/65sai-ijou": joukyou65sai, "/joukyou/shufu-mushoku": joukyouShufu,
  "/joukyou/gakusei": joukyouGakusei, "/joukyou/kazoku-ga-tetsudau": joukyouKazoku,
  "/joukyou/seikatsu-hogo": joukyouSeikatsuHogo,
  "/nayami/shikyuu-teishi": nayamiShikyuuTeishi, "/nayami/shindansho-komatta": nayamiShindansho,
  "/nayami/shoshinbi-karute": nayamiShoshinbi, "/nayami/sokyuu": nayamiSokyuu, "/nayami/fushikyu": nayamiFushikyuPublished,
  "/byoki/utsu-soukyoku": byokiUtsuSoukyoku, "/okane/ikura": okaneIkura,
  "/okane/zeikin": okaneZeikin, "/okane/chousei": okaneChousei,
};
/* 原稿の markdown を描画用に整える。金額トークンを展開し、原稿の書き方「ラベル(/path)」を
   markdown の [ラベル](/path) にする(docs/hub-links-2026-09-07-instructions.md §1)。行ごとに:
   (1) 「→ 」のある行: 既存の規則。1行に2本目が「、」や「/」で続くことがあるので、2本目以降も変換する。
       ラベルに (…) を含む「→ 目の障害(糖尿病網膜症など)(/byoki/shikaku)」も、最後の (/path) をリンクにする。
       すでに markdown の「→ [この事案](/jitsurei?case=…)」(2026-09-08 の第2稿)は二重に包まない
   (2) 箇条書き「- TEXT(/path)」「* TEXT(/path)」と番号つき「N. TEXT(/path)」「N. TEXT(/path)(注記)」:
       行末が (/path) か (/path)(注記) のとき、TEXT 全体をラベルにする(TEXT に (…) や ** があってよい)
   (3) それ以外の文中: 直前の区切り(、 。 「 」 行頭 空白)から ( までをラベルにする
   path は「(/ で始まり ) で終わり、空白と ) を含まない」。すでに markdown 化された ](…) は触らない。
   索引(/jukyuugo)の本文も同じ規則で描く。 */
export function prepareHubSource(source: string): string {
  /* 「確認日 …」は画面に出さない(lib/checked-date.ts)。元の文(HUB_CONTENT)には残す */
  return stripCheckedDate(apply2026Amounts(source))
    .split("\n")
    .map((line) => {
      if (line.includes("→ ")) {
        const first = line.replace(/→ ([^\n]+?)(?<!\])\((\/[^\s)]+)\)/g, "→ [$1]($2)");
        return first.replace(/(^|[、,／/]\s*)([^\n、,／/(\[\]]+)\((\/[^)]+)\)/g, "$1[$2]($3)");
      }
      if (line.includes("](")) return line;
      const item = /^(\s*(?:[-*]|\d+\.) )(.+?)\((\/[^\s)]+)\)(\([^()]*\))?\s*$/.exec(line);
      if (item) {
        const [, head, text, path, note] = item;
        return `${head}[${text}](${path})${note ?? ""}`;
      }
      return line.replace(/(^|[、。「」\s])([^、。「」\s(\[\]]+)\((\/[^\s)]+)\)/g, "$1[$2]($3)");
    })
    .join("\n");
}

/* 原稿の1行目の「## リード(直答)」は、書くときの目印。画面には出さない(2026-12-18)。
   原稿(data/hubs/*.json)には残す: scripts/verify-hub-content.mjs が、この目印の下の1文目の長さを確かめている。 */
export function hubBody(source: string): string {
  return source.replace(/^## リード\(直答\)\n+/m, "");
}

/* 画面では、はじめの「リード(直答)」の段落(最初の ## の前まで)を結論の枠に、残りを本文に分けて出す。文は変えない。
   目印より前に文があれば(更新の結果待ち・初診日の2ページ)、枠の上に出す(intro。2026-12-26) */
export function hubParts(source: string): { intro: string; lead: string; body: string } {
  const mark = source.search(/^## リード\(直答\)$/m);
  const intro = mark > 0 ? source.slice(0, mark).trim() : "";
  const text = hubBody(mark > 0 ? source.slice(mark) : source);
  const at = text.search(/^## /m);
  return at < 0 ? { intro, lead: text, body: "" } : { intro, lead: text.slice(0, at), body: text.slice(at) };
}

export function getHubContent(path: string): HubContent | null {
  const item = HUB_CONTENT[path];
  if (!item) return null;
  return { ...item, source: prepareHubSource(item.source) };
}

// その種類(byoki/nayami/…)のハブ本文に書かれた「確認日 yyyy-mm-dd」の最大値。索引ページの最終更新日に使う。
export function latestHubCheckedDate(kind: string): string {
  const dates = Object.entries(HUB_CONTENT)
    .filter(([path]) => path.startsWith(`/${kind}/`))
    .flatMap(([, item]) => [...item.source.matchAll(/確認日[ :：]*(\d{4}-\d{2}-\d{2})/g)].map((m) => m[1]));
  return dates.sort().at(-1) ?? "2026-09-02";
}

/* ハブの本文から「よくある質問」を取り出す(監査 §4-2)。
   抽出の規則は components/MarkdownArticle.tsx の faqAccordion 分岐と**同じ**にしてある
   (`**Q.` で始まる行が質問、次の空行か次の `**Q.` か `## ` までが答え)。
   画面に出ている Q/A と JSON-LD の Q/A が食い違うと Google のガイドライン違反になるので、
   ここを直すときは MarkdownArticle 側も一緒に直すこと。scripts/verify-hub-content.mjs が
   40本以上のハブで「抽出した question == 画面の summary」を確かめている。 */
export function extractHubFaqs(source: string): { question: string; answer: string }[] {
  const lines = source.split("\n").map((line) => line.trim());
  const faqs: { question: string; answer: string }[] = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index];
    index += 1;
    if (!/^\*\*Q[.．]/.test(line)) continue;
    /* 答えが同じ行に続く形(`**Q. …** 答え`)にも対応する。MarkdownArticle 側と同じ。 */
    const inline = /^\*\*(Q[.．][^*]*?)\*\*\s*(.*)$/.exec(line);
    const question = inline ? inline[1] : line.replace(/^\*\*/, "").replace(/\*\*$/, "");
    const answerLines: string[] = inline && inline[2] ? [inline[2]] : [];
    while (index < lines.length) {
      const next = lines[index];
      if (!next) { index += 1; break; }
      if (/^\*\*Q[.．]/.test(next) || next.startsWith("## ")) break;
      answerLines.push(next);
      index += 1;
    }
    faqs.push({ question: plainText(question), answer: plainText(answerLines.join(" ")) });
  }
  return faqs;
}

/* JSON-LD に入れるのは飾りを落とした素のテキスト。**強調** と [文字](リンク) を外す。 */
export function plainText(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}
