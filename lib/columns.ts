import type { Metadata } from "next";
import {
  CLUSTERS,
  clusterPillarSlug,
  getCluster,
  type Cluster,
  type ClusterId,
} from "@/lib/clusters";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { ABOUT_PERSON_ID, ABOUT_PUBLISHER_ID, authorPersonJsonLd, faqJsonLd } from "@/lib/seo";
import { COLUMN_HUB_ASSIGNMENTS, HUBS, type HubRole } from "@/lib/hubs";
import { NENKIN_ROOT } from "@/lib/entrance";

// コラム記事のメタデータ。一覧・sitemap・JSON-LDで共通利用する。
// slugは計測用キャンペーンリンクのctにも使うため変更しないこと。

// 表示軸は、トップの8ステップ(申請の旅の地図)と1:1で対応させる。
// 別の分類軸を増やすと、読者に地図の読み替えを強いることになる。
export type ColumnCategory =
  | "申請の前に"
  | "初診日"
  | "納付要件"
  | "相談・進め方"
  | "必要書類・提出"
  | "診断書 — 主治医に伝える"
  | "申立書"
  | "結果を待つ・不支給のとき"
  | "受給が始まってから";

// 同一ページ内のアンカー用のid(日本語をURLのフラグメントに出さないため)。
// idは表示名を変えても据え置く。既存の内部リンク・外部からの参照を壊さないため。
export const CATEGORY_ANCHORS: Record<ColumnCategory, string> = {
  申請の前に: "columns-cat-seido",
  初診日: "columns-cat-shoshinbi",
  納付要件: "columns-cat-nofu",
  "相談・進め方": "columns-cat-soudan",
  "必要書類・提出": "columns-cat-shorui",
  "診断書 — 主治医に伝える": "columns-cat-shindansho",
  申立書: "columns-cat-moushitatesho",
  "結果を待つ・不支給のとき": "columns-cat-shinsa",
  受給が始まってから: "columns-cat-jukyugo",
};

// コラム一覧で見出しを出す順序。申請の旅の順番そのもの。
export const CATEGORY_ORDER: ColumnCategory[] = [
  "申請の前に",
  "初診日",
  "納付要件",
  "相談・進め方",
  "必要書類・提出",
  "診断書 — 主治医に伝える",
  "申立書",
  "結果を待つ・不支給のとき",
  "受給が始まってから",
];

// カテゴリ見出しの下に出す1行説明。トップの8ステップとの対応を明記して、
// サイトとアプリが同じ地図を見せている状態を保つ。
export const CATEGORY_LEADS: Record<ColumnCategory, string> = {
  申請の前に:
    "対象になるのか、いくらもらえるのか。申請を考えはじめた人が最初に読むところ。",
  初診日: "ステップ1|最初に受診した日を確認し、証明する。",
  納付要件: "ステップ2|保険料の納付状況を確認する。",
  "相談・進め方": "ステップ3|年金事務所への相談と、無理のない進め方。",
  "必要書類・提出": "ステップ4・7|書類をそろえて、提出する。",
  "診断書 — 主治医に伝える":
    "ステップ5|ふだんの生活の実態を、主治医にありのままに伝える。",
  申立書: "ステップ6|病歴・就労状況等申立書を作る。",
  "結果を待つ・不支給のとき":
    "ステップ8|審査の見られ方、結果が届くまで、不支給だったときの道。",
  受給が始まってから: "更新・支給停止・額改定。受給してからの手続き。",
};

// 「途中から来た人」のためのショートカット。段階(カテゴリ)でも
// テーマ(クラスタ)でもなく、読者自身の言葉から記事1本へ直接つなぐ。
// コラム一覧とトップで同じデータを使う。8本より増やさないこと
// (増やすとただの一覧になり、ショートカットでなくなる)。
export const WORRY_SHORTCUTS: { label: string; slug: string }[] = [
  {
    label: "初診日がわからない・昔の病院がもうない",
    slug: "shoshinbi-wakaranai",
  },
  {
    label: "診断書が実態より軽く書かれた",
    slug: "shindansho-jittai-chigau",
  },
  {
    label: "診断書を書いてもらえない",
    slug: "shindansho-kaitekurenai",
  },
  {
    label: "働きながらの申請が不安",
    slug: "hatarakinagara",
  },
  {
    label: "一人暮らしだと不利になる?",
    slug: "hitorigurashi-furi",
  },
  {
    label: "不支給になった・年金が止まった",
    slug: "fushikyuu-shinsa-seikyu",
  },
  {
    label: "この病名でも対象になる?",
    slug: "taishou-shoubyou-kyoukai",
  },
  {
    label: "申請がしんどくて、進まない",
    slug: "shinsei-shindoi",
  },
];

/* コラム原稿の正本は docs/columns-rewrite-2026-09-03/articles/<slug>.md。scripts/import-columns.mjs がそこだけを読んで
   content/columns/<slug>.ts(lead・本文・FAQ)を生成する。ここ(COLUMNS)は title・metaTitle・description・棚割りの側。
   ほかのフォルダにあるコラム原稿(取り込み前の控え)を直しても、サイトには反映されない。 */
export type Column = {
  lead?: string[];
  slug: string;
  title: string;
  // 検索結果用の短いtitle(全角32文字前後)。未指定ならtitleを使う。
  // h1・一覧・パンくずの表示はtitleのまま変えない。
  metaTitle?: string;
  description: string;
  datePublished: string; // YYYY-MM-DD
  dateModified: string; // YYYY-MM-DD
  // 記事がいちばん強く属するトピッククラスタ。親ページ導線・パンくず・関連記事の
  // 優先順位に使う。新しい記事を足すときは必ず指定する(lib/clusters.ts を参照)。
  primaryCluster: ClusterId;
  // 併せて関連づけるクラスタ。柱ページの記事一覧や関連記事の2番手として使う。
  secondaryClusters?: ClusterId[];
  // 申請のどの段階の話か(コラム一覧・トップの索引の見出し)。
  // クラスタとは別の軸なので、両方を持つ。
  category: ColumnCategory;
  // カテゴリ節の中での表示順(小さいほど上)。
  // 未指定の記事は指定済みの記事より後ろに回り、その中では公開日の新しい順になる。
  // 「読む順」が意味を持つ大きなカテゴリにだけ付ける。
  // 将来の記事を間に挟めるよう、10刻みで付けること。
  orderInCategory?: number;
  hubPrimary: string;
  hubSecondary: string[];
  role: HubRole;
  mergeCandidate: string | null;
  // 本文に成果報酬型の広告(アフィリエイト広告)を含む記事は true にする。
  // ColumnArticle がリードの直後に「※本ページにはアフィリエイト広告(PR)を含みます」を
  // 自動で出す。景表法のステマ規制は、記事ごとに・目立つ位置での表示を求めている。
  // リンクを1本でも入れたらここを true にすること(あとから足したときの付け忘れが一番危ない)。
  affiliate?: boolean;
  // 「次に読む 1 本」(結論の箱の直後に 1 行で出す。docs/site-audit-2026-10-05.md §2・§5-2)。
  // この記事を読み終えた人の次の動作で手で選ぶ。無ければ page.tsx の relatedSlugs[0] を使う。
  nextSlug?: string;
  // 結論の箱のすぐ下に 1 行で出す、同じ記事の中の節へのリンク。検索で来た人の一部だけに当てはまる答えが
  // 記事の後ろのほうにあるときに使う。hash は見出しの id(components/MarkdownArticle.tsx の headingId)。
  jumpLink?: { label: string; hash: string };
};

// 第3弾の記事は一覧で分散表示できるよう、公開日を1本ずつ管理する。
const NEW_COLUMN_DATES = {
  "ninteibi-jigojusho": "2026-07-18",
  "shindansho-kakunin": "2026-07-17",
  "techou-to-nenkin": "2026-07-16",
  "shoubyou-teatekin": "2026-07-15",
  "hattatsu-shougai": "2026-07-14",
  "hatachi-mae": "2026-07-13",
  "fushikyuu-shinsa-seikyu": "2026-07-12",
} as const;

const BASE_COLUMNS: Omit<Column, "hubPrimary" | "hubSecondary" | "role" | "mergeCandidate">[] = [
  {
    slug: "shakaiteki-chiyu",
    title:
      "社会的治癒 — 昔の通院があっても、初診日が動くことがある",
    metaTitle: "障害年金の社会的治癒｜初診日が動く条件と整理のしかた",
    description:
      "社会的治癒は、治療が必要なくなり相当期間ふつうに社会生活を送れていた場合に、再発後の受診を新たな初診日として扱う考え方です。法律に明文の定義がないこと、年数の基準がないこと、見られる3つのポイント、初診日が動くと納付要件や基礎・厚生の別がどう変わるか、申立書と添付資料での主張のしかた、主張しないほうがよい場合まで解説します。",
    datePublished: "2026-08-27",
    dateModified: "2026-12-24",
    primaryCluster: "conditions",
    secondaryClusters: ["application"],
    category: "初診日",
    orderInCategory: 50,
  },
  {
    slug: "hikazei-shuunyuu",
    title:
      "障害年金は非課税 — でも「収入ゼロ扱い」ではありません",
    metaTitle: "障害年金は非課税(所得税・住民税なし)｜年金だけなら確定申告は不要。健康保険の扶養では収入に数える",
    description:
      "障害年金に所得税・住民税はかかりません。ただし健康保険の被扶養者の認定では収入に数えます。130万円と180万円の線引き、令和8年度の年金額を当てた早見表、扶養から外れたときに連鎖する国保切替えと自立支援医療の変更、生活保護や年金生活者支援給付金での扱いの違いまで整理しました。",
    datePublished: "2026-08-27",
    dateModified: "2026-12-24",
    primaryCluster: "application",
    secondaryClusters: ["conditions"],
    category: "受給が始まってから",
    orderInCategory: 20,
  },
  {
    slug: "jukyuugo-tetsuduki",
    title:
      "障害年金が決まったあとの手続きリスト — 年金証書が届いた日から動き出すもの",
    metaTitle: "障害年金が決まったら｜年金証書が届いた後にやる手続き（給付金・法定免除・扶養・手帳）",
    description:
      "障害年金の受給が決まったあとに必要な手続きを一覧化。請求しないと受け取れない年金生活者支援給付金(令和8年度 1級 月7,025円・2級 月5,620円)、国民年金保険料の法定免除と老齢基礎年金への影響、健康保険の扶養の確認、20歳前傷病の所得制限、年金証書で申請できる障害者手帳、初回振込までの流れまで。",
    datePublished: "2026-08-27",
    dateModified: "2026-12-24",
    primaryCluster: "application",
    secondaryClusters: ["conditions"],
    category: "受給が始まってから",
    orderInCategory: 10,
  },
  {
    slug: "kiso-kousei-chigai",
    title:
      "障害基礎年金と障害厚生年金の違い — 初診日の1日で、生涯数百万円が変わる",
    metaTitle: "障害基礎年金と障害厚生年金の違い｜初診日で決まる仕組み",
    description:
      "障害年金の入口は「初診日にどの年金制度に加入していたか」だけで決まります。3級・障害手当金・配偶者加給がある障害厚生年金と、子の加算がある障害基礎年金の違い、退職日と初診日の1日差で生涯数百万円変わる仕組み、第3号被保険者の不利、3級の人の65歳の壁まで、令和8年度の金額で解説します。",
    datePublished: "2026-08-14",
    dateModified: "2026-12-24",
    primaryCluster: "conditions",
    secondaryClusters: ["application"],
    category: "申請の前に",
    orderInCategory: 70,
  },
  {
    slug: "ikura-moraeru",
    title:
      "障害年金はいくらもらえる? — 令和8年度の金額と、初回入金までの流れ",
    metaTitle: "障害年金はいくらもらえる?｜令和8年度の金額と初回入金",
    description:
      "令和8年度の障害基礎年金は1級1,059,125円、2級847,300円。子の加算・配偶者加給・3級の最低保障・障害手当金・生活者支援給付金までを実際の数字で整理し、モデルケース3人分の試算、初回入金までの4〜5か月の流れ、遡及でまとまった額が入ったときの扱い、非課税と扶養の誤解まで解説します。",
    datePublished: "2026-08-14",
    dateModified: "2026-12-24",
    primaryCluster: "application",
    secondaryClusters: ["conditions"],
    category: "申請の前に",
    orderInCategory: 50,
  },
  {
    slug: "daisansha-shomei",
    title:
      "第三者証明 — 初診日をどうしても証明できないときの、最後の受け皿",
    metaTitle: "障害年金の第三者証明｜初診日が証明できないときの書き方",
    description:
      "カルテ廃棄や廃院で初診日の証明が取れないときに使う「初診日に関する第三者からの申立書」。20歳以降は2通以上と参考資料が必要で単独では通らないこと、医療従事者なら1通で足りること、「いつ知ったか」の5年ルール、頼み方の文例、書き方の良い例と悪い例までまとめました。",
    datePublished: "2026-08-14",
    dateModified: "2026-12-24",
    primaryCluster: "conditions",
    secondaryClusters: ["application"],
    category: "初診日",
    orderInCategory: 40,
  },
  {
    slug: "gaku-kaitei-seikyuu",
    title:
      "額改定請求 — 症状が重くなったときに、等級を上げてもらう手続き",
    metaTitle: "障害年金の額改定請求｜1年待機ルールと却下のリスク",
    description:
      "額改定請求は原則1年待機で、例外の27項目に精神障害は1つも含まれません。認められても増額は請求月の翌月分からで遡及なし、却下されると原則1年ロック、永久認定が有期認定に変わるリスクも。更新と同時に出す定石、3級から2級に必要な変化、65歳の期限まで解説します。",
    datePublished: "2026-08-14",
    dateModified: "2026-12-24",
    primaryCluster: "application",
    secondaryClusters: ["medical-certificate"],
    category: "受給が始まってから",
    orderInCategory: 40,
  },
  {
    slug: "shikyuu-teishi-fukkatsu",
    title:
      "障害年金が止まったら — 支給停止の原因と、復活させる手続き",
    metaTitle: "障害年金の支給停止｜止まる原因と復活の手続き",
    description:
      "更新で止まる人は統計上1000人に4人程度。支給停止・一時差し止め・失権の違い、支給停止事由消滅届で最大5年さかのぼれる仕組み、審査請求との使い分け、20歳前傷病の所得制限、そして3級相当にも該当しないまま3年と65歳で失権する「戻せない一線」までまとめました。",
    datePublished: "2026-08-14",
    dateModified: "2026-12-22",
    primaryCluster: "application",
    secondaryClusters: ["conditions"],
    category: "受給が始まってから",
    orderInCategory: 50,
  },
  {
    slug: "shinsei-shindoi",
    title:
      "障害年金の申請がしんどい — 疲れ果てないための「小分け」の進め方",
    metaTitle: "障害年金の申請がしんどい｜疲れ果てない小分けの進め方",
    description:
      "障害年金の申請は、電話・外出・待ち時間・診断書の費用が重なり、体調に波がある人ほど消耗します。しんどさの正体を7つに分解し、期限のあるもの・ないものの区別、工程別の消耗マップ、実際に完走した人たちのペース配分、止まってからの再開の仕方までまとめました。",
    datePublished: "2026-08-13",
    dateModified: "2026-12-24",
    primaryCluster: "application",
    secondaryClusters: ["mental"],
    category: "相談・進め方",
    orderInCategory: 10,
  },
  {
    slug: "shinsa-shikumi-nintei-i",
    title:
      "障害年金の審査は誰がどう行う? — 認定医が見ているポイントと、厳しくなった審査の実際",
    metaTitle: "障害年金の審査は誰がどう行う?｜認定医が見るポイントと最新傾向",
    description:
      "障害年金の審査は、会ったことのない認定医が書類だけで行います。非該当の割合は令和6年度が13.0%(精神障害は12.1%)、令和7年度は10.6%。目安表に当てはまっても不支給になる理由、認定医が実際に見ている7つのポイント、就労の見られ方、落ちたあとにできること、提出前の最終チェックまで、わかりやすく解説します。",
    datePublished: "2026-08-13",
    dateModified: "2026-12-24",
    primaryCluster: "application",
    secondaryClusters: ["medical-certificate", "mental"],
    category: "結果を待つ・不支給のとき",
    orderInCategory: 10,
  },
  {
    slug: "teishutsusaki-yuusou",
    title:
      "障害年金の書類を年金事務所へ郵送する — 宛名の書き方・送り方・送付状",
    metaTitle:
      "障害年金の書類を年金事務所へ郵送｜封筒の宛名は「御中」・簡易書留・送付状の見本",
    description:
      "障害年金の請求書類は年金事務所へ郵送で出せます。宛名は「◯◯年金事務所 御中」、簡易書留かレターパックプラスで、折らずに角形2号封筒へ。送付状の見本、用紙がもらえる場所、市区町村に出せる場合、更新の診断書の送り先、月末の注意まで、日本年金機構の案内をもとにまとめました。",
    datePublished: "2026-07-29",
    dateModified: "2026-12-24",
    nextSlug: "shinsei-kikan",
    primaryCluster: "application",
    category: "必要書類・提出",
  },
  {
    slug: "shindansho-tanomikata",
    title:
      "障害年金の診断書を主治医にどう頼む? — 切り出し方の台本、渡すメモ、依頼当日の流れ",
    metaTitle: "障害年金の診断書を主治医にどう頼む？｜切り出し方の台本3つ、渡すメモ、機構が医師に求めている書き方",
    description:
      "障害年金の診断書の頼み方。診断書の作成は医師の通常業務で、日本年金機構は医師に「できる限り詳細かつ具体的に」書くよう求めています(医師向けページ・記載要領)。言い出せない人のための台本3パターン、頼むタイミング、渡すA4メモの完成形、依頼当日の流れ、言ってはいけないNGワード、文書料と期間の聞き方、オンライン診療や家族同席のときの頼み方まで。",
    datePublished: "2026-07-29",
    dateModified: "2026-12-24",
    nextSlug: "shinsatsu-mae-memo",
    primaryCluster: "medical-certificate",
    secondaryClusters: ["application"],
    category: "診断書 — 主治医に伝える",
    orderInCategory: 20,
  },
  {
    slug: "kazoku-enjo-kakikata",
    title:
      "障害年金の申立書に家族の援助をどう書く? — 支援内容の具体例と、「書かないと存在しない」という審査の現実",
    metaTitle:
      "障害年金の申立書に家族の援助をどう書く?｜具体例と記入ポイント",
    description:
      "障害年金の病歴・就労状況等申立書に家族の援助をどう書くかを解説。単身生活想定ルールとの関係、7項目別の援助の棚卸しリスト、援助の3レベル(声かけ・代行・見守り)の書き分け、母の援助のフル記入例、家族が書く第三者メモの完成形、独居の人の書き方、NG例、よくある質問まで。",
    datePublished: "2026-07-29",
    dateModified: "2026-12-24",
    primaryCluster: "medical-certificate",
    secondaryClusters: ["mental"],
    category: "申立書",
    orderInCategory: 50,
  },
  {
    slug: "shindansho-ishi-ni-tsutaeru",
    title:
      "障害年金の診断書で医師に伝えること全リスト — 何を、どこまで、どう伝えるか(伝えてはいけないことも)",
    metaTitle: "障害年金の診断書で医師に伝えること全リスト",
    description:
      "障害年金の診断書を書いてもらう前に、医師に伝えるべきことを全部リスト化。日常生活能力7項目・就労の実態・家族の援助・服薬しても残る症状・症状の波・危機対応の6分野を、伝える言葉の例つきで解説。伝えてはいけないこと、伝える順番、A4一枚にまとめる完成形、よくある質問まで。",
    datePublished: "2026-07-31",
    dateModified: "2026-12-24",
    primaryCluster: "medical-certificate",
    secondaryClusters: ["mental"],
    category: "診断書 — 主治医に伝える",
    orderInCategory: 40,
  },
  {
    slug: "shindansho-jittai-chigau",
    title:
      "障害年金の診断書が実態と違う・軽く書かれた — 訂正はどこまで頼める?ケース別の対処と「出す/出さない」の判断",
    metaTitle: "障害年金の診断書が実態と違う・軽く書かれた｜訂正を頼める範囲と、記載要領が医師に求めている書き方",
    description:
      "障害年金の診断書が実態と違う・軽く書かれたときの対処。訂正を頼めるのは事実の誤り。評価は頼めませんが、日本年金機構の記載要領は「単身で生活するとしたら可能か」「1年程度の変動」「家族の援助を踏まえ過大評価にならないよう」判断すると医師に求めており、そこから外れた評価は事実を足して確認を頼めます。伝え方の完成形、出す/出さないの判断、審査会が診断書を採用しなかった裁決15件の傾向まで。",
    datePublished: "2026-07-31",
    dateModified: "2026-12-24",
    nextSlug: "moushitatesho-kakikata",
    primaryCluster: "medical-certificate",
    category: "診断書 — 主治医に伝える",
    orderInCategory: 100,
  },
  {
    slug: "tekio-shogai-shogai-nenkin",
    title:
      "適応障害でも障害年金は申請できる? — 確認する順番と、自分の状況を整理する4つのシート",
    metaTitle: "適応障害でも障害年金は申請できる?｜確認する順番と4つのシート",
    description:
      "適応障害で障害年金を申請できるのか。病名だけで決まらない理由と、確認すべき順番を整理します。日常生活・就労・初診日・受診歴を書き出す4つのシート、記入例、休職中の人のタイムライン、並行して使える制度、主治医への3つの質問、よくある質問まで。",
    datePublished: "2026-07-30",
    dateModified: "2026-12-24",
    primaryCluster: "mental",
    secondaryClusters: ["conditions"],
    category: "申請の前に",
    orderInCategory: 20,
  },
  {
    slug: "moushitatesho-mijushin-kikan",
    title:
      "病歴・就労状況等申立書の未受診期間はどう書く? — 空白を「軽快」と読ませないための書き方と、5パターンのフル記入例",
    metaTitle: "病歴・就労状況等申立書の未受診期間の書き方",
    description:
      "病歴・就労状況等申立書の未受診期間(空白期間)の書き方を徹底解説。空白が「軽快」と読まれる理由、中断理由5パターン別のフル記入例、社会的治癒で初診日が動くリスク、証拠がないときの補強材料、認定日が未受診期間に重なる場合の対処、よくある質問まで。",
    datePublished: "2026-07-26",
    dateModified: "2026-12-24",
    primaryCluster: "application",
    category: "申立書",
    orderInCategory: 30,
  },
  {
    slug: "hitorigurashi-furi",
    title:
      "障害年金は一人暮らしだと不利? — 「自立している」と誤解されないための、診断書と申立書の伝え方",
    metaTitle: "障害年金は一人暮らしだと不利?｜受給者の4人に1人は独居。診断書と申立書に書く3つの柱",
    description:
      "一人暮らしは障害年金の不支給理由になりません。受給者209.6万人の25.2%が独居です(厚労省・令和元年実態調査)。ただし「独居」とだけ書かれた書類は自立と読まれます。ガイドライン表2の生活環境の原文、援助の棚卸し・破綻の事実・独居の理由の3つの柱、主治医に渡すA4の完成形、裁決例。",
    datePublished: "2026-07-26",
    dateModified: "2026-12-24",
    primaryCluster: "medical-certificate",
    secondaryClusters: ["mental"],
    category: "診断書 — 主治医に伝える",
    orderInCategory: 70,
  },
  {
    slug: "nenkin-jimusho-soudan",
    title:
      "障害年金の相談で年金事務所に持っていくもの — 初回相談の持ち物チェックリストと、予約から当日までの流れ",
    metaTitle:
      "障害年金の相談で年金事務所に持っていくもの｜初回相談の持ち物チェックリスト",
    description:
      "障害年金の相談で年金事務所に持っていくものを、初回相談の持ち物チェックリストで解説。必ず持つもの・あると話が早いもの・不要なものの3分類、初診日や通院歴が整理できていない場合の準備、予約方法、当日聞かれること、代理の家族が行く場合まで。",
    datePublished: "2026-07-23",
    dateModified: "2026-12-24",
    primaryCluster: "application",
    category: "相談・進め方",
    orderInCategory: 20,
  },
  {
    slug: "jushinjokyo-shomeisho",
    title: "受診状況等証明書とは？初診日を証明する書類｜病院への頼み方(電話・郵送)と、カルテがないとき",
    metaTitle: "受診状況等証明書とは？初診日を証明する書類｜病院への頼み方(電話・郵送)と、カルテがないとき",
    description:
      "受診状況等証明書は初診日を証明する書類で、初診の医療機関にカルテをもとに書いてもらいます(診断書とは別)。電話・郵送での頼み方の台本、文書料と期間の聞き方、受け取ったら見る様式⑩欄(本人の申し立てのみでは証明にならない)、カルテがないときの5つのルート(2番目の病院の前医記載・紹介状、カルテ以外の記録、手元の参考資料11項目、添付できない申立書、第三者証明)まで。",
    datePublished: "2026-07-23",
    dateModified: "2026-12-26",
    nextSlug: "shindansho-irai-timing",
    primaryCluster: "conditions",
    secondaryClusters: ["application"],
    category: "必要書類・提出",
  },
  {
    slug: "shindansho-irai-timing",
    title:
      "障害年金の診断書はいつ頼む? — 現症日の3か月ルールから逆算する依頼タイミングと、依頼前に準備するもの",
    metaTitle:
      "障害年金の診断書はいつ頼む?｜現症日と依頼タイミング",
    description:
      "障害年金の診断書を依頼するベストタイミングを解説。請求日前3か月以内という現症日ルール、認定日請求で2枚必要なときの順番、依頼前に準備する3点セット、医師への伝え方の3ステップ台本、作成期間と費用、受け取り後の確認、更新時の依頼まで。「頼む日」ではなく「回収する日」にするための逆算術。",
    datePublished: "2026-07-23",
    dateModified: "2026-12-24",
    primaryCluster: "medical-certificate",
    secondaryClusters: ["application"],
    category: "診断書 — 主治医に伝える",
    orderInCategory: 10,
  },
  {
    slug: "hitsuyou-shorui-seishin",
    title:
      "精神疾患で障害年金を申請するときの必要書類チェックリスト — 入手先・費用・期間・取得順序まで一覧で",
    metaTitle:
      "精神疾患の障害年金｜必要書類チェックリスト",
    description:
      "精神疾患(うつ病・双極性障害・統合失調症・発達障害)の障害年金で請求に必要な書類を、全員共通/初診日の証明/人によって違う、の3段で整理しました。入手先・費用・期間の一覧表、取得順序と逆算スケジュール、有効期限の落とし穴、提出前の最終確認まで。",
    datePublished: "2026-07-23",
    dateModified: "2026-12-24",
    primaryCluster: "mental",
    secondaryClusters: ["application", "depression"],
    category: "必要書類・提出",
  },
  {
    slug: "shinsei-kikan",
    title: "障害年金の申請結果はいつ届く？審査期間と結果待ちの過ごし方",
    /* h1 は変えない約束なので、<title> だけ metaTitle で変える。「決定通知」を含む検索語は表示が無く、
       表示が付いている「結果待ち」「結果」「審査状況」に寄せる(docs/claude-code-seo-2026-09-13-work4-instructions.md 4-1)。
       「○か月」「○日」の「○」は、わざと伏せた字。数字に置きかえない(2026-12-26 運営者の決定) */
    metaTitle:
      "障害年金の結果待ちが遅い｜目安は○か月（新規の方は平均○日）更新はいつ届く？電話での確かめ方",
    description:
      "障害年金の結果が届く目安は提出から約3か月。令和7年度の実績は3か月以内が95.0%、平均68.9日です。2026年は自治体のシステム更改で1〜2週間長くなることがあります。遅いときは審査状況確認専用ダイヤル(03-5155-1933)へ。更新の結果が届く時期、ねんきんネットで見られるか、不支給の通知の届き方も。",
    datePublished: "2026-07-23",
    dateModified: "2026-12-24",
    /* もう書類を出した人の記事なので、次の段階(決まったあとに来る更新)へ。更新の結果を待っている人にも合う(2026-12-17) */
    nextSlug: "koushin-kakuninhodo",
    jumpLink: { label: "更新（障害状態確認届）の結果を待っている方は、こちら", hash: "koushin" },
    primaryCluster: "application",
    category: "結果を待つ・不支給のとき",
    orderInCategory: 20,
  },
  {
    slug: "moushitatesho-kikan-kugiri",
    title:
      "障害年金の申立書は期間をどう区切る？通院・就労・症状変化の書き方",
    metaTitle: "障害年金の申立書の期間の区切り方｜5年を超えたら3〜5年ごと・受診していない期間も1枠(機構の記載要領)",
    description:
      "病歴・就労状況等申立書の期間の区切り方。日本年金機構の記載要領は「発病から現在まで期間をあけずに」「1つの期間が5年を超える場合は3〜5年ごとに」「受診していない期間は『受診していない』に○」と定めています。転院・休職・退職・未受診で区切った設計図の完成形、続紙の使い方、裏面の障害認定日頃と現在の2欄、20歳前の簡素化ルールまで。",
    datePublished: "2026-07-21",
    dateModified: "2026-12-24",
    nextSlug: "moushitatesho-kakikata",
    primaryCluster: "application",
    secondaryClusters: ["mental", "depression"],
    category: "申立書",
    orderInCategory: 20,
  },
  {
    slug: "sokyuu-seikyuu",
    title:
      "障害年金の遡及請求 — 最大5年分をさかのぼる条件と、成功を分ける「認定日の診断書」の現実",
    metaTitle: "障害年金の遡及請求｜最大5年分をさかのぼる条件と、通る診断書・通らない診断書。成功率はあるのか",
    description:
      "遡及請求は、障害認定日から1年以上経ってから行う認定日請求。認定日から3か月以内の状態を当時のカルテに基づいて書いた診断書があれば、時効の範囲で最大5年分をさかのぼれます。成功率は公表されていませんが、公表裁決24件の結論と、退けられた理由の型(当時の診療録に裏付けがない)から、通る条件は読めます。事後重症との併用、カルテがないときの手、時効の条文まで。",
    datePublished: "2026-07-21",
    dateModified: "2026-12-24",
    primaryCluster: "application",
    secondaryClusters: ["conditions"],
    category: "申請の前に",
    orderInCategory: 60,
  },
  {
    slug: "taishou-shoubyou-kyoukai",
    title:
      "適応障害・不安障害・神経症は障害年金の対象外？— 「病名で門前払い」されないための境界線の知識",
    metaTitle: "適応障害・不安障害・神経症は障害年金の対象外？",
    description:
      "神経症(不安障害・パニック障害・強迫性障害など)は原則として障害年金の対象外ですが、精神病の病態を示していれば対象になります。診断名が変わったとき、うつ病などが併存するときの扱いと、診断書で確かめる欄をまとめました。",
    datePublished: "2026-07-21",
    dateModified: "2026-12-24",
    primaryCluster: "conditions",
    secondaryClusters: ["mental", "depression"],
    category: "申請の前に",
    orderInCategory: 10,
  },
  {
    slug: "shougaisha-koyou-nenkin",
    title:
      "障害者雇用で働きながら障害年金はもらえる？— フルタイム6年で受給できた実例と、「働ける＝軽い」と読ませない書類の作り方",
    metaTitle: "障害者雇用で働きながら障害年金はもらえる？",
    description:
      "障害者雇用で働いていても障害年金は請求できます。見られるのは働いているかではなく、どんな配慮で働けているか、仕事の外の生活が回っているか。就労状況・職場の配慮・欠勤を診断書と申立書に反映する方法、更新時の注意を説明します。",
    datePublished: "2026-07-21",
    dateModified: "2026-12-24",
    primaryCluster: "mental",
    secondaryClusters: ["medical-certificate"],
    category: "申請の前に",
    orderInCategory: 110,
  },
  {
    slug: "nichijo-seikatsu-7koumoku",
    title:
      "障害年金「日常生活能力の判定」7項目 — できる・できないの具体例と、医師への伝え方",
    metaTitle: "障害年金「日常生活能力の判定」7項目とは?できる・できないの具体例",
    description:
      "障害年金(精神)の「日常生活能力の判定」7項目を具体例で解説。食事・清潔保持・金銭管理・通院と服薬・対人関係・危機対応・社会性の7項目それぞれについて、「できる」と評価されやすい言い方と、実態が伝わる言い方を対比。単身生活を想定する評価ルール、本人メモ・家族メモの完成形、よくある質問まで。",
    datePublished: "2026-07-20",
    dateModified: "2026-12-24",
    primaryCluster: "medical-certificate",
    secondaryClusters: ["mental", "depression"],
    category: "診断書 — 主治医に伝える",
    orderInCategory: 50,
  },
  {
    slug: "tokyu-hantei-guideline",
    title:
      "精神の等級判定ガイドラインと目安表 — 自分の診断書で「何級相当か」を読む方法と、目安どおりにならない理由",
    metaTitle: "精神の障害年金 等級判定ガイドライン｜目安表(表1)の全体・計算例・目安どおりにならない理由と審査の裏側",
    description:
      "精神の障害年金の等級は、診断書の「日常生活能力の判定」7項目の平均と「程度」(1)〜(5)を組み合わせたガイドラインの目安表で目安が出ます。表1の全体と計算例、総合評価で見られる要素(表2)、事前確認票と認定医の審査の裏側、目安に届いていたのに落ちた75.3%の意味、提出前に30分でできる5ステップ。",
    datePublished: "2026-07-20",
    dateModified: "2026-09-27",
    primaryCluster: "medical-certificate",
    secondaryClusters: ["mental", "depression"],
    category: "診断書 — 主治医に伝える",
    orderInCategory: 90,
  },
  {
    slug: "koushin-kakuninhodo",
    title:
      "障害年金の更新（障害状態確認届）— 何年ごと？落ちたらどうなる？受給してからが本番という話",
    metaTitle: "障害年金の更新は何年ごと？障害状態確認届の期限、止まる人は1%、落とす前に機構が確かめると決めていること",
    description:
      "障害年金の更新（障害状態確認届）は1〜5年ごと。誕生月の3か月前の月末に届き、誕生月末が期限。令和7年度の更新208,177件のうち継続96.5%・支給停止1.0%。ガイドラインは、等級を下げる前に前回の診断書を確認し本人・家族・医師へ照会するよう定めています。就労中の伝え方、止まったときの2つの復活ルート、裁決で覆った実例。",
    datePublished: "2026-07-20",
    dateModified: "2026-12-24",
    nextSlug: "shindansho-kakunin",
    primaryCluster: "application",
    secondaryClusters: ["medical-certificate"],
    category: "受給が始まってから",
    orderInCategory: 30,
  },
  {
    slug: "shindansho-kaitekurenai",
    title:
      "障害年金の診断書を医師が書いてくれない — 断られる理由は5つの型に分かれる。型別の対処と依頼文の完成形",
    metaTitle: "障害年金の診断書を医師が書いてくれないときの対処法",
    description:
      "主治医に診断書を断られる理由は5つに分かれ、理由ごとに頼み方が変わります。口頭での頼み方、そのまま使える依頼文、家族や支援職に相談する方法、転院する前に確かめることを順に説明します。",
    datePublished: "2026-07-20",
    dateModified: "2026-12-24",
    nextSlug: "shindansho-tanomikata",
    primaryCluster: "medical-certificate",
    secondaryClusters: ["mental"],
    category: "診断書 — 主治医に伝える",
    orderInCategory: 30,
  },
  {
    slug: "ninteibi-jigojusho",
    title: "障害認定日請求と事後重症請求の違い｜最大5年さかのぼるための条件",
    metaTitle: "障害認定日請求と事後重症請求の違い｜最大5年遡及の条件",
    description:
      "障害認定日請求は認定日にさかのぼって最大5年分、事後重症請求は請求した月の翌月分からです。どちらで出すかで受け取れる期間が変わります。認定日ごろの診断書が取れない場合の確かめ方、悪化したときの額改定請求まで説明します。",
    datePublished: NEW_COLUMN_DATES["ninteibi-jigojusho"],
    dateModified: "2026-12-24",
    primaryCluster: "application",
    secondaryClusters: ["conditions"],
    category: "申請の前に",
    orderInCategory: 40,
  },
  {
    slug: "shindansho-kakunin",
    title:
      "障害年金の診断書を受け取ったら確認すべき7つのポイント — 「実際より軽く書かれていた」を提出前に防ぐ",
    metaTitle: "障害年金の診断書は開封して確認していい？｜受け取ったら見る7か所と、記載要領が医師に求めている書き方",
    description:
      "障害年金の診断書は、開封して確認してから出してよい書類です(個別の指示がなければ)。提出後の修正は原則きかないので、受け取ったら見る7か所を順に。7項目は「単身で生活するとしたら可能か」「診察時の一時的な状態ではなく1年程度の変動」で判断すると機構の記載要領が医師に求めており、同居家族の援助で「できる」になっていないかが最大の確認点。就労欄・現症日・⑪⑫⑬の空欄、更新のときの前回との比較まで。",
    datePublished: NEW_COLUMN_DATES["shindansho-kakunin"],
    dateModified: "2026-12-24",
    nextSlug: "shindansho-jittai-chigau",
    primaryCluster: "medical-certificate",
    secondaryClusters: ["mental"],
    category: "診断書 — 主治医に伝える",
    orderInCategory: 80,
  },
  {
    slug: "techou-to-nenkin",
    title: "障害者手帳と障害年金の違い — 手帳の等級と年金の等級は別物です",
    description:
      "精神障害者保健福祉手帳と障害年金は、別の制度・別の審査です。手帳3級でも年金を受給できる場合があること、手帳がなくても年金申請できること、年金証書で手帳を取得できる制度を解説します。",
    datePublished: NEW_COLUMN_DATES["techou-to-nenkin"],
    dateModified: "2026-12-24",
    primaryCluster: "conditions",
    secondaryClusters: ["mental"],
    category: "申請の前に",
    orderInCategory: 100,
  },
  {
    slug: "shoubyou-teatekin",
    title: "傷病手当金と障害年金は同時にもらえる？併給調整と申請準備の流れ",
    metaTitle: "傷病手当金と障害年金は同時にもらえる？併給調整と申請準備",
    description:
      "傷病手当金と障害年金は同じ傷病だと両方満額は受け取れず、差額支給の調整が入ります。さかのぼって年金が決まると返還が生じることもあります。休職中に始めておきたい障害年金の準備と、手当金が終わる前後の手続きを説明します。",
    datePublished: NEW_COLUMN_DATES["shoubyou-teatekin"],
    dateModified: "2026-12-24",
    primaryCluster: "application",
    category: "申請の前に",
    orderInCategory: 90,
  },
  {
    slug: "hattatsu-shougai",
    title:
      "発達障害（ADHD・ASD）で障害年金を申請する方法｜初診日・診断書・申立書",
    metaTitle: "発達障害（ADHD・ASD）の障害年金｜初診日・診断書・申立書",
    description:
      "発達障害(ADHD・ASD)の障害年金は、初診日をどこにするかで納付要件も基礎・厚生の別も変わります。診断書で確かめる欄、出生から書く申立書、働きながら申請するときの伝え方、遡及と更新まで具体例つきで説明します。",
    datePublished: NEW_COLUMN_DATES["hattatsu-shougai"],
    dateModified: "2026-12-24",
    primaryCluster: "mental",
    secondaryClusters: ["conditions"],
    category: "申請の前に",
    orderInCategory: 30,
  },
  {
    slug: "hatachi-mae",
    title:
      "20歳前傷病の障害基礎年金 — 納付要件を問われない特例と、10代の記録が大切な理由",
    metaTitle: "20歳前傷病の障害基礎年金 — 納付要件と10代の記録",
    description:
      "20歳前に初診日がある障害基礎年金は、保険料の納付要件がいりません。請求できる時期、本人の所得による支給制限、10代の通院や学校の記録を残しておく理由まで、家族が知っておくことを順に説明します。",
    datePublished: NEW_COLUMN_DATES["hatachi-mae"],
    dateModified: "2026-12-24",
    primaryCluster: "conditions",
    category: "申請の前に",
    orderInCategory: 80,
  },
  {
    slug: "fushikyu-85ken",
    title: "不支給になった85人が教えること — 精神の障害年金で落ちた理由、4つの型",
    metaTitle: "障害年金の不支給、落ちた理由の4つの型|85件の調査から",
    description:
      "厚生労働省が精神の障害の不支給85件を1件ずつ調べた結果、落ちた理由は4つの型に分かれます。4人に3人は診断書の目安表では2級の位置にいました。不支給率の推移、点検で覆った444件、これから申請する人と通知が来た人がやることを整理します。",
    datePublished: "2026-09-08",
    dateModified: "2026-12-24",
    primaryCluster: "application",
    category: "結果を待つ・不支給のとき",
    /* 結果を待つ・不支給のとき は読む順: 審査のしくみ → 申請期間 → この記事(理由) → 審査請求(手続き) */
    orderInCategory: 30,
  },
  {
    slug: "fushikyuu-shinsa-seikyu",
    title:
      "障害年金が不支給になったら｜審査請求・再審査請求・再請求の選び方",
    metaTitle: "障害年金が不支給になったときの審査請求・再審査請求・再請求",
    description:
      "不支給のあとに選べるのは審査請求・再審査請求・再請求の3つで、期限と向く場面が違います。審査請求は決定を知った翌日から3か月。不支給の理由の確かめ方、どれを選ぶかの判断、書類を立て直す手順を説明します。",
    datePublished: NEW_COLUMN_DATES["fushikyuu-shinsa-seikyu"],
    dateModified: "2026-08-27",
    primaryCluster: "application",
    category: "結果を待つ・不支給のとき",
    orderInCategory: 40,
  },
  {
    slug: "jibun-de-shinsei",
    title:
      "障害年金は自分で申請できる?社労士に依頼する場合との違いと判断のポイント",
    metaTitle: "障害年金は自分で申請できる?社労士に依頼する場合との違い",
    description:
      "障害年金の申請は自分でできる手続きです。自分で進める場合と社会保険労務士に依頼する場合の違い、費用の考え方、専門家に相談したほうがよいケースの判断基準を解説します。",
    datePublished: "2026-07-17",
    dateModified: "2026-12-24",
    primaryCluster: "application",
    category: "相談・進め方",
    orderInCategory: 30,
  },
  {
    slug: "sharoushi-kawaranai-koto",
    title:
      "社労士に頼んでも変わらないこと、頼むと変わること — 障害年金の審査は、誰が何を決めているか",
    metaTitle: "社労士に頼んでも変わらないこと、頼むと変わること|障害年金",
    description:
      "障害年金の等級を決めるのは医師の診断書で、社労士は診察室にいません。頼んでも変わらない3つと、初診日の証明・書類の整合・審査請求・体力の4つの頼むと変わることを、認定状況調査と裁決事例91件の数字で整理します。",
    datePublished: "2026-09-07",
    dateModified: "2026-12-24",
    primaryCluster: "application",
    category: "相談・進め方",
    /* 相談・進め方は読む順: 無理のない進め方 → 年金事務所 → 自分で申請 → この記事(jibun-de-shinsei の直後) */
    orderInCategory: 40,
  },
  {
    slug: "hatarakinagara",
    title: "働きながら障害年金はもらえる？「働ける＝改善」と誤解されない伝え方",
    metaTitle: "働きながら障害年金はもらえる？｜受給者の34.0%は仕事あり。医師に伝える4点",
    description:
      "働きながら障害年金は受け取れます。受給者の34.0%、精神障害の28.3%は仕事があります(厚労省・令和元年実態調査)。ただし「就労あり」だけが伝わると改善と読まれます。ガイドライン表2の就労状況の原文、審査職員が目安2級を3級にした実例、医師に伝える4点、就労状況メモの完成形、更新の90日前チェック。",
    datePublished: "2026-07-17",
    dateModified: "2026-12-24",
    primaryCluster: "medical-certificate",
    secondaryClusters: ["mental"],
    category: "申立書",
    orderInCategory: 40,
  },
  {
    slug: "nofu-yoken",
    title:
      "障害年金の保険料納付要件とは — 未納があると受け取れない?3分の2要件と直近1年の特例",
    metaTitle: "障害年金の保険料納付要件とは — 3分の2要件と直近1年の特例",
    description:
      "障害年金には保険料納付要件があります。3分の2要件と直近1年特例のしくみ、免除・学生納付特例の扱い、初診日より後に納めても間に合わない理由、納付状況の確認方法を解説します。",
    datePublished: "2026-07-17",
    dateModified: "2026-12-24",
    primaryCluster: "conditions",
    category: "納付要件",
  },
  {
    slug: "shoshinbi-wakaranai",
    title:
      "障害年金の初診日がわからないときの調べ方｜証明できない場合も解説",
    /* 本文の h2「方法1〜5」に合わせて数を入れる。h1 は変えない(監査 §4-3) */
    metaTitle: "障害年金の初診日がわからないときの探し方5つ｜証明できなくても「この期間のどこか」で認められる規則と、裁決で認められた証拠",
    description:
      "初診日がわからなくても、調べる順番があります。診察券、お薬手帳、健康保険の記録、病院への照会、第三者証明、カルテがない場合の参考資料。日付を特定できなくても「一定期間内」にあると示せれば認められる厚労省通知の規定、単数の第三者証明が認められる条件、裁決35件で認められた証拠と退けられた主張の一覧。",
    datePublished: "2026-07-17",
    dateModified: "2026-09-28",
    primaryCluster: "conditions",
    category: "初診日",
    orderInCategory: 10,
  },
  {
    slug: "shoshinbi-karute-nashi",
    title:
      "障害年金の初診日 — カルテがない・破棄されたときの証明方法と、代替資料の一覧",
    metaTitle:
      "障害年金の初診日｜カルテがない・破棄されたときの証明方法【代替資料の一覧つき】",
    description:
      "障害年金の初診日を証明したいのにカルテがない・破棄された場合の対処法。5年の保存期間の実際、病院に確認する3つの質問、受診状況等証明書が添付できない申立書の書き方、診察券・お薬手帳・領収書など代替資料の一覧と強さ、第三者証明の使い方、2番目の病院から攻める方法まで。",
    datePublished: "2026-08-11",
    dateModified: "2026-08-11",
    primaryCluster: "conditions",
    category: "初診日",
    orderInCategory: 20,
  },
  {
    slug: "shoshinbi-haiin",
    title:
      "障害年金の初診日 — 昔の病院が廃院しているときの調べ方と、行き先の探し方",
    metaTitle:
      "障害年金の初診日｜昔の病院が廃院しているときの調べ方【行き先の探し方つき】",
    description:
      "障害年金の初診日を証明したい病院が廃院・閉院していたときの対処法。廃院を確認する5つのルート(保健所・医師会・法人登記・後継医療機関・元院長)、カルテの行き先、廃院でも証明が取れる3つのケース、取れない場合の代替資料と申立書の書き方、第三者証明の使い方まで。",
    datePublished: "2026-08-11",
    dateModified: "2026-12-24",
    primaryCluster: "conditions",
    category: "初診日",
    orderInCategory: 30,
  },
  {
    slug: "moushitatesho-kakikata",
    title:
      "病歴・就労状況等申立書の書き方【精神疾患】— 審査で落ちる書き方と、伝わる書き方(期間別フル記入例つき)",
    metaTitle:
      "病歴・就労状況等申立書の書き方【精神疾患】審査で落ちる書き方・伝わる書き方",
    description:
      "病歴・就労状況等申立書の書き方を、審査で落ちる書き方と伝わる書き方の違いから解説。うつ病の発病から現在までの期間別フル記入例、就労欄の落とし穴、未受診期間の扱い、よくある質問まで。",
    datePublished: "2026-07-17",
    dateModified: "2026-12-24",
    primaryCluster: "mental",
    secondaryClusters: ["application", "depression"],
    category: "申立書",
    orderInCategory: 10,
  },
  {
    slug: "moushitatesho-a4-insatsu",
    title: "障害年金の申立書をA4で印刷する方法｜PDF・コンビニ印刷も解説",
    metaTitle: "病歴・就労状況等申立書はA4で印刷して出せる？｜A4×2枚で受け付けられます。自宅・コンビニ・スマホの刷り方と設定",
    description:
      "病歴・就労状況等申立書はA4用紙に印刷して提出できます。様式(PDF・エクセル)のダウンロード先、自宅のプリンターやスマートフォンからコンビニで印刷する手順、エクセル版で印刷が崩れるときの直し方、手書きの用紙と混ぜてよいかまで、順に説明します。",
    datePublished: "2026-07-17",
    dateModified: "2026-12-26",
    nextSlug: "teishutsusaki-yuusou",
    primaryCluster: "application",
    category: "申立書",
    orderInCategory: 60,
  },
  {
    slug: "shinsatsu-mae-memo",
    title:
      "障害年金の診断書のために、主治医に渡す「生活状況メモ」の書き方 — 診察で話せなくても、紙なら伝わる",
    metaTitle:
      "障害年金の診断書｜主治医に渡す「生活状況メモ」の書き方【具体例つき】",
    description:
      "障害年金の診断書のために主治医へ渡す「生活状況メモ」の書き方を具体例つきで解説。何を書くか(7項目・症状の波・家族の援助・就労)、書き方のコツ(頻度と具体例)、A4一枚の完成形、診察での渡し方の台本、渡せなかったときの対処、更新での使い方まで。",
    datePublished: "2026-07-17",
    dateModified: "2026-12-24",
    nextSlug: "shindansho-kakunin",
    primaryCluster: "medical-certificate",
    secondaryClusters: ["mental"],
    category: "診断書 — 主治医に伝える",
    orderInCategory: 60,
  },
  /* 「働く」4本・「作業所」4本(50〜57本目)。原稿の正本は docs/columns-rewrite-2026-09-03/articles/
     (docs/hataraku-sagyousho-2026-09-13/articles/ は 9/13 取り込み前の控え。編集しない) */
  {
    slug: "shindansho-shurojokyo",
    title: "診断書の「就労状況」欄には何が書かれるのか — 働きながら申請・更新する人が主治医に渡すメモ",
    metaTitle: "障害年金の診断書「就労状況」欄に書かれること｜働きながら申請・更新する人が主治医に渡すメモ",
    description:
      "精神の障害用の診断書の「現症時の就労状況」欄は、勤務先の種類・雇用体系・頻度・給与・援助の状況を主治医が書きます。国の記載要領は「仕事場の内外を問わず援助や配慮の状況をできるだけ記入」「過去1年の休職」「日常生活能力は単身を想定」と求めています。何を伝えれば実態が載るか、A4一枚のメモの項目と働き方別の例。",
    datePublished: "2026-09-13",
    dateModified: "2026-12-24",
    primaryCluster: "medical-certificate",
    category: "診断書 — 主治医に伝える",
    orderInCategory: 110,
  },
  {
    slug: "koushin-hatarakinagara",
    title: "働き始めてから最初の更新で見られること — 障害状態確認届と、1年前から始める準備",
    metaTitle: "障害年金の更新、働いていると止まる？｜停止は1.0%・見られるのは配慮と仕事の外の生活",
    description:
      "働き始めても障害年金は自動では止まりません。決まるのは更新(障害状態確認届)のときで、令和7年度の更新208,177件のうち支給停止は1.0%・減額0.9%。見られるのは「働いているか」ではなく「どんな援助や配慮で働けているか」「仕事の外の生活が一人で回るか」。次回提出年月の確認、月1回の記録、更新3か月前に主治医へ渡すメモ、チェックリスト。",
    datePublished: "2026-09-13",
    dateModified: "2026-12-24",
    primaryCluster: "application",
    category: "受給が始まってから",
    orderInCategory: 60,
  },
  {
    slug: "kousei-3kyu-hataraku",
    title: "障害厚生年金3級で働く — 3級の意味、最低保障額、更新・額改定・65歳の3つの線",
    metaTitle: "障害厚生年金3級で働く｜最低保障 年635,500円・更新で非該当になる線・額改定で2級へ",
    description:
      "障害厚生年金3級は「労働に著しい制限がある」等級で、働くことと両立します。最低保障額は令和8年度で年635,500円(月約53,000円)。基礎年金に3級はありません。更新で「配慮なしに働けている」と読まれると非該当、悪化したら額改定請求で2級、非該当でも3年・65歳までは受給権が残る。給付金・法定免除の対象外など3級だけの扱いも一覧に。",
    datePublished: "2026-09-13",
    dateModified: "2026-12-24",
    primaryCluster: "application",
    category: "受給が始まってから",
    orderInCategory: 70,
  },
  {
    slug: "zaitaku-freelance-nenkin",
    title: "在宅・フリーランス・副業と障害年金 — 収入で止まる人は誰か、審査で見られる「実態」の残し方",
    metaTitle: "障害年金は副業・フリーランスで止まる？｜所得制限は20歳前傷病だけ(前年所得3,761,000円超で半額)",
    description:
      "在宅ワーク・フリーランス・副業で収入を得ても障害年金は原則そのまま。収入で減るのは20歳前傷病の障害基礎年金だけで、前年所得3,761,000円超で2分の1停止、4,794,000円超で全額停止(扶養親族で加算、10月〜翌9月)。在宅の人は診断書で「自営」になり実態が見えないので、稼働時間・断った仕事・生活の援助を記録する。開業届・確定申告・失業給付・扶養の線も整理。",
    datePublished: "2026-09-13",
    dateModified: "2026-12-24",
    primaryCluster: "application",
    category: "受給が始まってから",
    orderInCategory: 80,
  },
  {
    slug: "kougin-nenkin-tedori",
    title: "B型の工賃と障害年金で、月いくらで暮らせるか — 平均24,141円+70,608円から引かれるもの・足されるもの",
    metaTitle: "B型作業所の工賃と障害年金で月いくら？｜平均工賃24,141円+2級70,608円、利用料・給付金・生活保護との併用",
    description:
      "B型の平均工賃は月24,141円(令和6年度・全国)、都道府県別では徳島30,231円〜大阪19,747円。A型の平均賃金は91,451円。障害基礎年金2級は月70,608円(令和8年度)。B型+2級で約95,000円、A型+2級で約162,000円。引かれる利用料(課税世帯で上限9,300円)・交通費・GHの家賃、足される給付金(2級 月5,620円)・家賃補助・手当、生活保護との併用の仕組み、見学で聞くお金の8項目。",
    datePublished: "2026-09-13",
    dateModified: "2026-12-24",
    nextSlug: "sagyousho-hajimeru-tsutaeru",
    primaryCluster: "application",
    category: "受給が始まってから",
    orderInCategory: 90,
  },
  {
    slug: "sagyousho-hajimeru-tsutaeru",
    title: "作業所に通い始めるとき、主治医と支援員に伝えること — 通所を年金の不利ではなく材料にする",
    metaTitle: "作業所(B型・A型・就労移行)に通うと障害年金は不利？｜主治医と支援員に伝えること・通所記録の書き方",
    description:
      "作業所への通所は、審査で「援助のある活動」として読まれます。ガイドラインはA型・B型での就労を1級または2級の可能性を検討するとしています。不利になるのは、診断書に通所日数と援助の内容が載らなかったとき。主治医に通い始める前と後に伝えること、支援員に頼む文面、月1回の通所記録のテンプレート、種類別の診断書での扱い。",
    datePublished: "2026-09-13",
    dateModified: "2026-12-24",
    primaryCluster: "medical-certificate",
    category: "診断書 — 主治医に伝える",
    orderInCategory: 120,
  },
  {
    slug: "muryou-soudan-psw",
    title: "社労士に頼めない人が、無料で頼れる人 — 精神保健福祉士・相談支援専門員・年金事務所・支援員の地図",
    metaTitle: "障害年金の申請を無料で手伝ってくれる人｜精神保健福祉士(PSW)・相談支援専門員・年金事務所・作業所の支援員",
    description:
      "社労士に数十万円払えなくても、申請を手伝ってくれる人は無料でいます。病院の相談室の精神保健福祉士、相談支援事業所の相談支援専門員、基幹相談支援センター、市の障害福祉課、年金事務所、就労移行やB型の支援員。それぞれ頼めること・頼めないこと、場面別に最初に行く場所、持ち物、そのまま使える最初の一言。社労士が要る4つの場面も。",
    datePublished: "2026-09-13",
    dateModified: "2026-12-24",
    primaryCluster: "application",
    category: "相談・進め方",
    orderInCategory: 50,
  },
  {
    slug: "sagyousho-kayoenai",
    title: "作業所に通えない・辞めたとき、障害年金はどうなるか — 記録・伝え方・受給者証と雇用保険・再開の道",
    metaTitle: "作業所に通えない・辞めても障害年金は止まらない｜通えなかった記録は状態の証拠、A型なら雇用保険も",
    description:
      "作業所に通えない日が続いても、辞めても、障害年金は止まりません。通所は要件ではなく、通えなかった記録は審査で状態の証拠になります。休んだ日と理由の記録、支援員と主治医への伝え方、辞める前に使える3つの調整、受給者証の扱い、A型を辞めたときの雇用保険(就職困難者は給付日数が長い)、額改定請求、在宅型B型・地域活動支援センター・デイケアからの再開。",
    datePublished: "2026-09-13",
    dateModified: "2026-12-24",
    primaryCluster: "application",
    category: "受給が始まってから",
    orderInCategory: 100,
  },
];

export const COLUMNS: Column[] = BASE_COLUMNS.map((column) => {
  const hubAssignment = COLUMN_HUB_ASSIGNMENTS[column.slug];
  if (!hubAssignment) throw new Error(`ハブ棚割りがありません: ${column.slug}`);
  return {
    ...column,
    /* 2026-09-03 の全記事の書き直し以降に公開・更新した記事は、自分の日付を使う */
    dateModified: column.dateModified > "2026-09-03" ? column.dateModified : "2026-09-03",
    hubPrimary: hubAssignment.primary,
    hubSecondary: hubAssignment.secondary,
    role: hubAssignment.role,
    mergeCandidate: hubAssignment.mergeCandidate,
  };
});

export const COLUMNS_BY_DATE = [...COLUMNS].sort(
  (a, b) =>
    b.datePublished.localeCompare(a.datePublished) ||
    b.dateModified.localeCompare(a.dateModified),
);

// カテゴリ節に出す記事。コラム一覧もトップの索引も必ずここを通すこと
// (2箇所で並び順がずれると、同じカテゴリを開いても順番が違うことになる)。
// orderInCategory を付けた記事が読む順に並び、未指定の記事はそのあとに新しい順で続く。
export function columnsInCategory(category: ColumnCategory): Column[] {
  return COLUMNS.filter((c) => c.category === category).sort((a, b) => {
    const ao = a.orderInCategory ?? Number.MAX_SAFE_INTEGER;
    const bo = b.orderInCategory ?? Number.MAX_SAFE_INTEGER;
    if (ao !== bo) return ao - bo;
    return b.datePublished.localeCompare(a.datePublished);
  });
}

export function getColumn(slug: string): Column {
  const column = COLUMNS.find((c) => c.slug === slug);
  if (!column) {
    throw new Error(`コラム記事が見つかりません: ${slug}`);
  }
  return column;
}

/* ---- トピッククラスタ(柱ページ)の参照 ----
   クラスタの定義そのものは lib/clusters.ts。ここは COLUMNS と突き合わせる関数だけ。 */

const COLUMN_SLUGS = new Set(COLUMNS.map((c) => c.slug));

// 柱ページが実際にアクセスできる状態か。published を立てただけで記事ファイルが
// まだ無い場合はfalseになるので、存在しないページへリンクすることがない。
export function isPillarAvailable(cluster: Cluster): boolean {
  if (!cluster.published) return false;
  const slug = clusterPillarSlug(cluster);
  return slug === null ? true : COLUMN_SLUGS.has(slug);
}

// 公開済みでアクセスできる柱ページだけを、定義順に返す。
export function availableClusters(): Cluster[] {
  return CLUSTERS.filter(isPillarAvailable);
}

// 記事から見た親ページ。未公開・自分自身が柱ページの場合はnull。
export function parentPillar(column: Column): Cluster | null {
  const cluster = getCluster(column.primaryCluster);
  if (!isPillarAvailable(cluster)) return null;
  if (clusterPillarSlug(cluster) === column.slug) return null;
  return cluster;
}

// クラスタに属する記事。primaryCluster一致を先に、それぞれ公開日の新しい順。
// 柱ページ自身は一覧に含めない。
export function clusterColumns(id: ClusterId): Column[] {
  const pillarSlug = clusterPillarSlug(getCluster(id));
  const belongs = COLUMNS_BY_DATE.filter((c) => c.slug !== pillarSlug);
  return [
    ...belongs.filter((c) => c.primaryCluster === id),
    ...belongs.filter(
      (c) => c.primaryCluster !== id && c.secondaryClusters?.includes(id),
    ),
  ];
}

function sharesCluster(a: Column, b: Column): boolean {
  const clustersOf = (c: Column) => [c.primaryCluster, ...(c.secondaryClusters ?? [])];
  const set = new Set(clustersOf(a));
  return clustersOf(b).some((id) => set.has(id));
}

// 「あわせて読みたい」に出す記事。記事ごとに手で選んだ relatedSlugs を最優先し、
// 足りない分を同じクラスタの記事で補う(同じ主クラスタ → クラスタが重なる →
// 同じ段階、の順)。手で選んだ並びは崩さない。
export function relatedColumns(
  currentSlug: string,
  relatedSlugs?: string[],
  limit = 5,
): Column[] {
  const current = COLUMNS.find((c) => c.slug === currentSlug);
  const picked: Column[] = [];
  const seen = new Set<string>([currentSlug]);

  const add = (column: Column | undefined) => {
    if (!column || seen.has(column.slug) || picked.length >= limit) return;
    seen.add(column.slug);
    picked.push(column);
  };

  for (const slug of relatedSlugs ?? []) {
    add(COLUMNS.find((c) => c.slug === slug));
  }
  if (!current) return picked;

  const rest = COLUMNS_BY_DATE.filter((c) => !seen.has(c.slug));
  for (const c of rest.filter((c) => c.primaryCluster === current.primaryCluster)) add(c);
  for (const c of rest.filter((c) => sharesCluster(current, c))) add(c);
  for (const c of rest.filter((c) => c.category === current.category)) add(c);

  return picked;
}

// 記事のパンくずに差し込む中間階層。柱ページが公開されるまでは空配列なので、
// 構造化データにも表示にも、アクセスできないURLは出ない。
/* 記事の親。柱ページが公開されていればそれ、無ければ主テーマのハブ。
   docs/site-structure-2026-09-05-instructions.md §5。新しい語は書かず、
   ハブの表示名(HubDefinition.label)をそのまま使う。 */
export function columnBreadcrumbParents(
  column: Column,
): { name: string; path: string }[] {
  const pillar = parentPillar(column);
  if (pillar) return [{ name: pillar.label, path: pillar.pillarPath }];
  const hub = HUBS.find((item) => item.path === column.hubPrimary && item.published);
  if (hub) return [{ name: hub.label, path: hub.path }];
  return [];
}

/* パンくずがハブ経由かどうか。ハブ経由のときは「コラム」を挟まない(3階層)。 */
export function columnParentIsHub(column: Column): boolean {
  if (parentPillar(column)) return false;
  return HUBS.some((item) => item.path === column.hubPrimary && item.published);
}

/* 本文の「よくある質問」を取り出す(docs/seo-aio-2026-09-16-instructions.md §2)。
   規則は components/MarkdownArticle.tsx の columnStyle 分岐と同じ: `**Q. …**` の行が質問、
   次の `**Q.` か `## ` までの段落が答え(先頭の「A.」は外す)。リンクは文字だけにし、太字記号は入れない。
   content/columns/<slug>.ts の faqs 書き出しと同じ内容になることを scripts/verify-aio.mjs が確かめる。 */
export function extractColumnFaqs(source: string): { question: string; answer: string }[] {
  const plain = (text: string) => text.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*(.+?)\*\*/g, "$1").replace(/\s+/g, " ").trim();
  const lines = source.split("\n").map((line) => line.trim());
  const faqs: { question: string; answer: string }[] = [];
  let index = 0;
  while (index < lines.length) {
    const line = lines[index];
    index += 1;
    if (!/^\*\*Q[.．]/.test(line)) continue;
    const question = line.replace(/^\*\*Q[.．]\s*/, "").replace(/\*\*$/, "");
    const answerLines: string[] = [];
    while (index < lines.length) {
      const next = lines[index];
      if (/^\*\*Q[.．]/.test(next) || next.startsWith("## ") || next === "---") break;
      if (next) answerLines.push(next);
      index += 1;
    }
    faqs.push({ question: plain(question), answer: plain(answerLines.join(" ").replace(/^A[.．]\s*/, "")) });
  }
  return faqs;
}

export function columnJsonLd(
  column: Column,
  references: readonly { label: string; href: string }[] = [],
  options: {
    /* 本文。渡すと FAQ を取り出して FAQPage を @graph に足す。 */
    source?: string;
    /* 記事固有の構造化データ(ItemList / HowTo など)。同じ @graph に入れ、script を1つにする。 */
    extra?: readonly Record<string, unknown>[];
  } = {},
) {
  const faqs = options.source ? extractColumnFaqs(options.source) : [];
  // BreadcrumbListには実際にアクセスできるURLだけを入れる。柱ページが未公開の間は
  // columnBreadcrumbParents が空になるので、障害年金>コラム>記事になる。
  const parents = columnBreadcrumbParents(column);
  const trail = [
    NENKIN_ROOT,
    /* ハブ経由のときは 障害年金 > ハブ > 記事 の3階層。柱ページ経由と、親が無いときは
       障害年金 > コラム > 記事。 */
    ...(columnParentIsHub(column) ? [] : [{ name: "コラム", path: "/columns" }]),
    ...parents,
    { name: column.title, path: `/columns/${column.slug}` },
  ];

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${SITE_URL}/columns/${column.slug}#article`,
        url: `${SITE_URL}/columns/${column.slug}`,
        headline: column.title,
        description: column.description,
        datePublished: column.datePublished,
        dateModified: column.dateModified,
        inLanguage: "ja-JP",
        author: { "@id": ABOUT_PERSON_ID },
        publisher: {
          "@type": "Organization",
          "@id": ABOUT_PUBLISHER_ID,
          name: SITE_NAME,
          url: SITE_URL,
        },
        mainEntityOfPage: `${SITE_URL}/columns/${column.slug}`,
        // 画面の「参考リンク」と同じ資料だけを機械可読な引用として渡す。
        ...(references.length > 0 ? {
          citation: references.map((reference) => ({
            "@type": "CreativeWork",
            name: reference.label,
            url: reference.href,
          })),
        } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: trail.map((item, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: item.name,
          item: `${SITE_URL}${item.path === "/" ? "/" : item.path}`,
        })),
      },
      /* FAQ が無い記事では出さない。 */
      ...(faqs.length > 0 ? [(({ "@context": _c, ...rest }) => rest)(faqJsonLd(faqs))] : []),
      ...(options.extra ?? []),
      authorPersonJsonLd,
    ],
  };
}

// 記事ページ共通のメタデータ(title / description / OpenGraph)。
// og:imageは各記事フォルダの opengraph-image.tsx(タイトル入り)が使われる。
export function columnMetadata(column: Column): Metadata {
  const path = `/columns/${column.slug}`;
  const metaTitle = column.metaTitle ?? column.title;
  const fullTitle = `${metaTitle}｜${SITE_NAME}`;

  return {
    title: metaTitle,
    description: column.description,
    alternates: { canonical: `${SITE_URL}${path}` },
    openGraph: {
      title: fullTitle,
      description: column.description,
      type: "article",
      siteName: SITE_NAME,
      url: `${SITE_URL}${path}`,
      locale: "ja_JP",
      publishedTime: column.datePublished,
      modifiedTime: column.dateModified,
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: column.description,
    },
    robots: { index: true, follow: true },
  };
}

export function formatDate(date: string): string {
  const [y, m, d] = date.split("-");
  return `${y}年${Number(m)}月${Number(d)}日`;
}
