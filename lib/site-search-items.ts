/* サイト内検索の一覧。2026-12-18 のサイト刷新で、トップ(今はこころチェックの入口)から、コラムの一覧(/columns)の検索へ移した。
   トップと障害年金の入口の下書き(design/site-2026-12/)には検索の枠が無いため。探せるものは、前のトップの検索と同じ。 */
import type { SearchItem } from "@/components/platform/SiteSearch";
import { COLUMNS } from "@/lib/columns";
import { searchableYomi } from "@/lib/yougo";
import { GOKAI } from "@/data/gokai";
import { YOUGO } from "@/data/yougo";

export const SITE_SEARCH_ITEMS: SearchItem[] = [
  {
    href: "/hajimete",
    title: "障害年金が、ゼロからわかる",
    description: "障害年金の基本と、受給要件をやさしい言葉で確認できます。",
    category: "はじめての方へ",
    keywords: "もらえる 対象 条件 初心者 基礎 厚生",
  },
  {
    href: "/byoki/utsu-soukyoku",
    title: "うつ病・双極性障害の障害年金",
    description: "精神の障害で審査されるポイント、実例、つまずきやすい場面をまとめています。",
    category: "病気から探す",
    keywords: "鬱 うつ 双極 躁うつ 精神 働きながら 日常生活",
  },
  {
    href: "/shinsei",
    title: "障害年金の申請の流れと必要書類",
    description: "初診日の確認から提出、結果が届くまでを8ステップで案内します。",
    category: "申請の流れ",
    keywords: "手続き やり方 必要書類 診断書 申立書 年金事務所",
  },
  {
    href: "/nayami/fushikyu",
    title: "不支給と言われたとき",
    description: "不支給通知を受け取った後の期限と、確認できる選択肢をまとめています。",
    category: "困りごと別",
    keywords: "不服申立て 審査請求 再審査請求 却下 認められない",
  },
  /* 初診日のコラム2本は、このページにまとめた(2026-12-26)。コラムの一覧に出ないので、ここで探せるようにする */
  {
    href: "/nayami/shoshinbi-karute",
    title: "初診日がわからない、カルテがもうないとき",
    description: "いまの病院に聞くことから始めて、初診日を調べて証明するまでの進め方をまとめています。",
    category: "困りごと別",
    keywords: "初診日 わからない 思い出せない カルテ 破棄 廃院 証明できない 診察券 お薬手帳 受診状況等証明書",
  },
  {
    href: "/jitsurei",
    title: "結論が変わった実例",
    description: "公的PDFを確認した実例を、精神・発達、初診日、結論から探せます。",
    category: "実例と数字",
    keywords: "裁決例 容認 棄却 不支給 初診日 原文 PDF",
  },
  {
    href: "/suuji",
    title: "数字で見る障害年金",
    description: "新規裁定、支給割合、病気の種類、更新結果を公的統計から確認できます。",
    category: "実例と数字",
    keywords: "統計 支給率 非該当 更新 再認定 精神障害 件数",
  },
  ...GOKAI.map((card) => ({
    href: `/gokai/${card.slug}`,
    title: card.misconception,
    description: card.truth,
    category: "よくある誤解",
    keywords: `${card.misconception} ${card.truth} ${card.category}`,
  })),
  ...YOUGO.map((item) => ({
    href: `/yougo#${item.slug}`,
    title: item.term,
    description: item.paraphrase,
    category: "用語辞典",
    keywords: `${item.term} ${searchableYomi(item.slug, item.yomi)} ${item.paraphrase}`,
  })),
  ...COLUMNS.map((column) => ({
    href: `/columns/${column.slug}`,
    title: column.metaTitle ?? column.title,
    description: column.description,
    category: `コラム・${column.category}`,
    keywords: column.title,
  })),
];
