export type HubRole = "promote" | "core" | "leaf";

export type ColumnHubAssignment = {
  primary: string;
  secondary: string[];
  role: HubRole;
  mergeCandidate: string | null;
};

export type HubDefinition = {
  path: string;
  label: string;
  shortLabel: string;
  kind: "byoki" | "joukyou" | "nayami" | "okane" | "erabu" | "jukyuugo" | "existing" | "reserved";
  published: boolean;
  relatedSlugs: string[];
  jitsureiFilter?: string;
};

const hub = (
  path: string,
  label: string,
  shortLabel: string,
  kind: HubDefinition["kind"],
  published: boolean,
  relatedSlugs: string[] = [],
  jitsureiFilter?: string,
): HubDefinition => ({ path, label, shortLabel, kind, published, relatedSlugs, jitsureiFilter });

export const HUBS: HubDefinition[] = [
  hub("/", "こころチェック", "トップ", "existing", true),
  hub("/shougainenkin", "障害年金申請サポート", "障害年金", "existing", true),
  hub("/hajimete", "はじめての方へ", "はじめて", "existing", true, ["techou-to-nenkin"]),
  hub("/shinsei", "障害年金の申請の流れ", "申請の流れ", "existing", true, ["shinsei-shindoi"]),
  hub("/suuji", "数字で見る障害年金", "数字で見る", "existing", true),
  hub("/yougo", "障害年金の用語辞典", "用語辞典", "existing", true),
  hub("/gokai", "障害年金のよくある誤解", "よくある誤解", "existing", true, ["techou-to-nenkin"]),
  hub("/shinsei#step-1", "申請ステップ1 制度を確認する", "ステップ1", "existing", true, ["ninteibi-jigojusho", "kiso-kousei-chigai"]),
  hub("/shinsei#step-2", "申請ステップ2 初診日を確認する", "ステップ2", "existing", true, ["shakaiteki-chiyu", "shoshinbi-wakaranai", "jushinjokyo-shomeisho"]),
  hub("/shinsei#step-3", "申請ステップ3 納付要件を確認する", "ステップ3", "existing", true, ["hatachi-mae", "nofu-yoken"]),
  hub("/shinsei#step-4", "申請ステップ4 年金事務所で相談する", "ステップ4", "existing", true, ["nenkin-jimusho-soudan"]),
  hub("/shinsei#step-5", "申請ステップ5 診断書を依頼する", "ステップ5", "existing", true, ["hitsuyou-shorui-seishin", "shindansho-irai-timing", "shindansho-tanomikata", "shindansho-ishi-ni-tsutaeru", "nichijo-seikatsu-7koumoku", "shindansho-kakunin", "tokyu-hantei-guideline"]),
  hub("/shinsei#step-6", "申請ステップ6 申立書を作成する", "ステップ6", "existing", true, ["moushitatesho-kakikata", "moushitatesho-kikan-kugiri", "moushitatesho-mijushin-kikan", "kazoku-enjo-kakikata", "moushitatesho-a4-insatsu"]),
  hub("/shinsei#step-7", "申請ステップ7 書類を提出する", "ステップ7", "existing", true, ["teishutsusaki-yuusou", "shinsa-shikumi-nintei-i", "shinsei-kikan"]),
  hub("/shinsei#step-8", "申請ステップ8 結果を確認する", "ステップ8", "existing", true, ["jukyuugo-tetsuduki", "koushin-kakuninhodo"]),
  hub("/byoki/utsu-soukyoku", "うつ病・双極性障害", "うつ病・双極性障害", "byoki", true, ["hitsuyou-shorui-seishin", "shindansho-ishi-ni-tsutaeru", "nichijo-seikatsu-7koumoku", "tokyu-hantei-guideline", "moushitatesho-kakikata", "hatarakinagara", "shindansho-kakunin"], "傷病=うつ・双極"),
  hub("/byoki/tekiou-fuan", "適応障害・不安障害・神経症・PTSD", "適応障害・不安障害", "byoki", true, ["taishou-shoubyou-kyoukai", "tekio-shogai-shogai-nenkin", "hitsuyou-shorui-seishin"], "傷病=神経症・PTSD"),
  hub("/byoki/hattatsu", "発達障害", "発達障害", "byoki", true, ["hattatsu-shougai", "hitsuyou-shorui-seishin"], "傷病=発達"),
  hub("/byoki/tougou", "統合失調症", "統合失調症", "byoki", true, [], "傷病=統合失調症"),
  hub("/byoki/chiteki", "知的障害", "知的障害", "byoki", true, [], "傷病=知的障害"),
  hub("/byoki/tenkan", "てんかん", "てんかん", "byoki", true),
  hub("/byoki/jinzou-touseki", "腎臓病・人工透析", "腎臓病・人工透析", "byoki", true, [], "傷病=腎"),
  hub("/byoki/gan", "がん", "がん", "byoki", true, [], "傷病=がん"),
  hub("/byoki/shinzou", "心臓病", "心臓病", "byoki", true, [], "傷病=心疾患"),
  hub("/byoki/tounyou", "糖尿病", "糖尿病", "byoki", true, [], "傷病=糖尿病"),
  hub("/byoki/shitai", "肢体の障害", "肢体の障害", "byoki", true, [], "傷病=肢体"),
  hub("/byoki/ninchishou", "認知症(若年性を含む)", "認知症", "byoki", true),
  hub("/byoki/koujinou", "高次脳機能障害", "高次脳機能障害", "byoki", true, [], "傷病=高次脳機能障害"),
  hub("/byoki/izon", "依存症", "依存症", "byoki", true, [], "傷病=依存症"),
  hub("/byoki/kanzou", "肝臓の病気", "肝臓", "byoki", true),
  hub("/byoki/kokyuuki", "呼吸器の病気", "呼吸器", "byoki", true, [], "傷病=呼吸器"),
  hub("/byoki/ketsueki", "血液・造血器の病気", "血液・造血器", "byoki", true, [], "傷病=血液"),
  hub("/byoki/shikaku", "目の障害", "目", "byoki", true, [], "傷病=眼"),
  hub("/byoki/choukaku", "耳の障害・めまい", "耳・めまい", "byoki", true, [], "傷病=聴覚"),
  hub("/byoki/gengo", "話す・食べる機能の障害", "話す・食べる", "byoki", true, [], "傷病=言語"),
  hub("/byoki/nanbyou", "難病・その他の病気", "難病・その他", "byoki", true, [], "傷病=その他"),
  hub("/joukyou/hatarakinagara", "働きながら申請するとき", "働きながら", "joukyou", true, ["hatarakinagara", "shougaisha-koyou-nenkin", "tokyu-hantei-guideline", "shindansho-shurojokyo", "koushin-hatarakinagara"], "争点=就労"),
  hub("/joukyou/hatachi-mae", "20歳前に初診日があるとき", "20歳前", "joukyou", true, ["hatachi-mae", "nofu-yoken"], "争点=20歳前"),
  hub("/joukyou/hitorigurashi", "一人暮らしで申請するとき", "一人暮らし", "joukyou", true, ["hitorigurashi-furi", "nichijo-seikatsu-7koumoku"]),
  hub("/joukyou/shoubyou-teatekin-kara", "傷病手当金から障害年金を考えるとき", "傷病手当金から", "joukyou", true, ["shoubyou-teatekin", "kiso-kousei-chigai"]),
  hub("/joukyou/65sai-ijou", "65歳以上・老齢年金との関係", "65歳以上", "joukyou", true),
  hub("/joukyou/shufu-mushoku", "主婦(主夫)・無職のとき", "主婦(主夫)・無職", "joukyou", true),
  hub("/joukyou/gakusei", "学生のとき", "学生", "joukyou", true),
  hub("/joukyou/kazoku-ga-tetsudau", "家族が申請を手伝うとき", "家族が手伝う", "joukyou", true),
  hub("/joukyou/seikatsu-hogo", "生活保護を受けているとき", "生活保護", "joukyou", true),
  hub("/nayami/fushikyu", "不支給と言われたとき", "不支給", "nayami", true, ["fushikyu-85ken", "fushikyuu-shinsa-seikyu", "shinsa-shikumi-nintei-i", "shinsei-kikan", "shindansho-jittai-chigau"], "結論=棄却・一部容認"),
  hub("/nayami/shindansho-komatta", "診断書で困ったとき", "診断書で困った", "nayami", true, ["shindansho-irai-timing", "shindansho-tanomikata", "shindansho-kaitekurenai", "shindansho-ishi-ni-tsutaeru", "nichijo-seikatsu-7koumoku", "shinsatsu-mae-memo", "shindansho-kakunin", "shindansho-jittai-chigau"], "争点=診断書"),
  hub("/nayami/shoshinbi-karute", "初診日のカルテがないとき", "初診日・カルテ", "nayami", true, ["shakaiteki-chiyu", "shoshinbi-wakaranai", "shoshinbi-karute-nashi", "shoshinbi-haiin", "daisansha-shomei", "jushinjokyo-shomeisho", "moushitatesho-mijushin-kikan"], "争点=初診日"),
  hub("/nayami/koushin", "更新や額改定で困ったとき", "更新・額改定", "nayami", true, ["jukyuugo-tetsuduki", "koushin-kakuninhodo", "gaku-kaitei-seikyuu", "shikyuu-teishi-fukkatsu", "koushin-hatarakinagara", "sagyousho-kayoenai"], "争点=更新・額改定"),
  hub("/nayami/shikyuu-teishi", "障害年金が止まったとき", "支給停止", "nayami", true, ["shikyuu-teishi-fukkatsu", "koushin-kakuninhodo"], "争点=支給停止"),
  hub("/nayami/sokyuu", "障害認定日までさかのぼって請求するとき", "遡及請求", "nayami", true, ["ninteibi-jigojusho", "sokyuu-seikyuu", "ikura-moraeru"], "争点=認定日・遡及"),
  hub("/okane/ikura", "障害年金はいくら受け取れるか", "年金額", "okane", true, ["hikazei-shuunyuu", "ikura-moraeru", "sokyuu-seikyuu", "kiso-kousei-chigai", "gaku-kaitei-seikyuu", "jukyuugo-tetsuduki"]),
  hub("/okane/zeikin", "税金と、税金以外の「収入」扱い", "税金", "okane", true),
  hub("/okane/chousei", "他の制度との調整", "制度との調整", "okane", true),
  hub("/erabu/jibun-ka-irai", "自分で申請するか、依頼するか", "自分で・依頼", "erabu", true, ["jibun-de-shinsei", "sharoushi-kawaranai-koto", "nenkin-jimusho-soudan", "shinsei-shindoi", "muryou-soudan-psw"]),
  hub("/erabu/irai-subeki-case", "専門家に頼んだほうがいいケース", "頼んだほうがいいケース", "erabu", true, ["sharoushi-kawaranai-koto"]),
  hub("/erabu/hiyou-souba", "障害年金にかかるお金の話", "かかるお金", "erabu", true, ["sharoushi-kawaranai-koto"]),
  hub("/erabu/erabikata", "社労士の選び方", "社労士の選び方", "erabu", true, ["sharoushi-kawaranai-koto"]),
  hub("/erabu/fushikyu-no-ato", "不支給と言われたあと、何ができるか", "不支給のあと", "erabu", true, ["sharoushi-kawaranai-koto", "fushikyu-85ken"]),
  // /sharoushi(社労士を探す。app/sharoushi/)の一覧テンプレートには次の2つを常時表示すること
  // (2026-09-03 の法務ページ刷新の指示書 §8-6)。無料掲載にも広告掲載規約が及ぶ。
  //   1. <AdLabel kind="掲載(広告)" /> と /ads(広告掲載について)へのリンク
  //   2. 「掲載は、おすすめや保証ではありません」の断り書き(2026-12-25 に言い方を直した)
  // 公開の手順(docs/claude-code-sharoushi-list-2026-09-16-instructions.md §4):
  //   lib/ads.ts の SHOW_LISTINGS を true にするとき、ここの "/sharoushi" を
  //   hub("/sharoushi", "社労士を探す", "社労士を探す", "existing", true) に置き換える。
  //   false の間は app/sharoushi/ 配下が notFound() を返し、sitemap にも載らない。
  ...[
    "/byoki/choukaku-heikou", "/byoki/soshaku-gengo", "/byoki/nanbyou-sonota",
    "/sharoushi",
  ].map((path) => hub(path, path, path, "reserved", false)),

  /* 幹10「受給が始まってから」。原稿 docs/jukyuugo-2026-09-05(shougainenkin repo)。 */
  hub("/jukyuugo/hataraku", "働くと年金はどうなるか", "働くと年金はどうなるか", "jukyuugo", true, ["hatarakinagara", "shougaisha-koyou-nenkin", "koushin-kakuninhodo", "hatachi-mae", "hikazei-shuunyuu", "kousei-3kyu-hataraku", "zaitaku-freelance-nenkin", "shindansho-shurojokyo", "koushin-hatarakinagara"]),
  hub("/jukyuugo/sagyousho", "B型・A型作業所と障害年金", "B型・A型作業所と障害年金", "jukyuugo", true, ["hatarakinagara", "hatachi-mae", "shougaisha-koyou-nenkin", "koushin-kakuninhodo", "techou-to-nenkin", "kougin-nenkin-tedori", "sagyousho-hajimeru-tsutaeru", "sagyousho-kayoenai"]),
  hub("/jukyuugo/nukedasu", "抜け出すロードマップ", "抜け出すロードマップ", "jukyuugo", true, ["hatarakinagara", "shougaisha-koyou-nenkin", "koushin-kakuninhodo", "gaku-kaitei-seikyuu", "shikyuu-teishi-fukkatsu"]),
  hub("/jukyuugo/okane", "受給後のお金", "受給後のお金", "jukyuugo", true, ["hikazei-shuunyuu", "jukyuugo-tetsuduki", "ikura-moraeru", "shoubyou-teatekin", "gaku-kaitei-seikyuu"]),
  hub("/jukyuugo/a-gata-heisa", "A型事業所が閉鎖したとき", "A型事業所が閉鎖したとき", "jukyuugo", true, ["koushin-kakuninhodo", "shoubyou-teatekin", "shougaisha-koyou-nenkin", "jukyuugo-tetsuduki", "shikyuu-teishi-fukkatsu"]),
];

export const HUB_BY_PATH = new Map(HUBS.map((item) => [item.path, item]));

const assignment = (primary: string, role: HubRole, secondary: string[] = [], mergeCandidate: string | null = null): ColumnHubAssignment => ({ primary, secondary, role, mergeCandidate });

export const COLUMN_HUB_ASSIGNMENTS: Record<string, ColumnHubAssignment> = {
  "shakaiteki-chiyu": assignment("/nayami/shoshinbi-karute", "leaf", ["/shinsei#step-2"]),
  "hikazei-shuunyuu": assignment("/okane/ikura", "core", ["/jukyuugo/okane", "/joukyou/seikatsu-hogo", "/okane/zeikin"]),
  "jukyuugo-tetsuduki": assignment("/nayami/koushin", "leaf", ["/shinsei#step-8", "/jukyuugo/okane"]),
  "taishou-shoubyou-kyoukai": assignment("/byoki/tekiou-fuan", "promote", ["/gokai", "/byoki/tenkan", "/byoki/izon"], "tekio-shogai-shogai-nenkin"),
  "tekio-shogai-shogai-nenkin": assignment("/byoki/tekiou-fuan", "core", [], "taishou-shoubyou-kyoukai"),
  "hattatsu-shougai": assignment("/byoki/hattatsu", "promote", ["/shinsei"]),
  "ninteibi-jigojusho": assignment("/nayami/sokyuu", "core", ["/shinsei#step-1"], "sokyuu-seikyuu"),
  "ikura-moraeru": assignment("/okane/ikura", "promote", ["/shinsei", "/joukyou/seikatsu-hogo", "/okane/zeikin"]),
  "sokyuu-seikyuu": assignment("/nayami/sokyuu", "promote", ["/okane/ikura"], "ninteibi-jigojusho"),
  "kiso-kousei-chigai": assignment("/shinsei#step-1", "core", ["/okane/ikura", "/joukyou/shufu-mushoku"]),
  "hatachi-mae": assignment("/joukyou/hatachi-mae", "promote", ["/shinsei#step-3", "/jukyuugo/sagyousho", "/joukyou/gakusei"]),
  "shoubyou-teatekin": assignment("/joukyou/shoubyou-teatekin-kara", "promote", ["/okane/chousei"]),
  "techou-to-nenkin": assignment("/gokai", "core", ["/hajimete"]),
  "shougaisha-koyou-nenkin": assignment("/joukyou/hatarakinagara", "core", ["/jitsurei", "/jukyuugo/a-gata-heisa"]),
  "shoshinbi-wakaranai": assignment("/nayami/shoshinbi-karute", "promote", ["/shinsei#step-2"], "shoshinbi-karute-nashi"),
  "shoshinbi-karute-nashi": assignment("/nayami/shoshinbi-karute", "core", [], "shoshinbi-wakaranai"),
  "shoshinbi-haiin": assignment("/nayami/shoshinbi-karute", "leaf"),
  "daisansha-shomei": assignment("/nayami/shoshinbi-karute", "leaf"),
  "nofu-yoken": assignment("/shinsei#step-3", "core", ["/joukyou/hatachi-mae", "/joukyou/gakusei", "/joukyou/shufu-mushoku"]),
  "shinsei-shindoi": assignment("/shinsei", "core", ["/hajimete"]),
  "nenkin-jimusho-soudan": assignment("/shinsei#step-4", "core", ["/erabu/jibun-ka-irai", "/joukyou/kazoku-ga-tetsudau", "/erabu/irai-subeki-case"]),
  "jibun-de-shinsei": assignment("/erabu/jibun-ka-irai", "promote", ["/shinsei", "/erabu/irai-subeki-case"]),
  "sharoushi-kawaranai-koto": assignment("/erabu/jibun-ka-irai", "promote", ["/erabu/irai-subeki-case", "/nayami/shindansho-komatta"]),
  "teishutsusaki-yuusou": assignment("/shinsei#step-7", "core"),
  "jushinjokyo-shomeisho": assignment("/shinsei#step-2", "core", ["/nayami/shoshinbi-karute"]),
  "hitsuyou-shorui-seishin": assignment("/shinsei#step-5", "core", ["/byoki/utsu-soukyoku", "/byoki/tekiou-fuan"]),
  "shindansho-irai-timing": assignment("/shinsei#step-5", "leaf", ["/nayami/shindansho-komatta"]),
  "shindansho-tanomikata": assignment("/shinsei#step-5", "core", ["/nayami/shindansho-komatta"]),
  "shindansho-kaitekurenai": assignment("/nayami/shindansho-komatta", "promote", ["/shinsei#step-5"]),
  "shindansho-ishi-ni-tsutaeru": assignment("/shinsei#step-5", "core", ["/byoki/utsu-soukyoku"], "shinsatsu-mae-memo"),
  "nichijo-seikatsu-7koumoku": assignment("/shinsei#step-5", "core", ["/byoki/utsu-soukyoku"]),
  "shinsatsu-mae-memo": assignment("/shinsei#step-5", "leaf", ["/nayami/shindansho-komatta"], "shindansho-ishi-ni-tsutaeru"),
  "hitorigurashi-furi": assignment("/joukyou/hitorigurashi", "promote", ["/gokai"]),
  "shindansho-kakunin": assignment("/nayami/shindansho-komatta", "core", ["/shinsei#step-5"]),
  "tokyu-hantei-guideline": assignment("/byoki/utsu-soukyoku", "core", ["/shinsei#step-5", "/byoki/tougou"]),
  "shindansho-jittai-chigau": assignment("/nayami/shindansho-komatta", "core"),
  "moushitatesho-kakikata": assignment("/shinsei#step-6", "core", ["/byoki/utsu-soukyoku", "/joukyou/kazoku-ga-tetsudau"]),
  "moushitatesho-kikan-kugiri": assignment("/shinsei#step-6", "leaf"),
  "moushitatesho-mijushin-kikan": assignment("/shinsei#step-6", "leaf", ["/nayami/shoshinbi-karute"]),
  "hatarakinagara": assignment("/joukyou/hatarakinagara", "promote", ["/gokai", "/jukyuugo/hataraku"]),
  "kazoku-enjo-kakikata": assignment("/shinsei#step-6", "core", ["/joukyou/kazoku-ga-tetsudau"]),
  "moushitatesho-a4-insatsu": assignment("/shinsei#step-6", "leaf"),
  "shinsa-shikumi-nintei-i": assignment("/nayami/fushikyu", "core", ["/shinsei#step-7"]),
  "shinsei-kikan": assignment("/shinsei#step-7", "core", ["/nayami/fushikyu"]),
  "fushikyuu-shinsa-seikyu": assignment("/nayami/fushikyu", "promote", ["/erabu/fushikyu-no-ato"]),
  "fushikyu-85ken": assignment("/nayami/fushikyu", "promote", ["/erabu/fushikyu-no-ato", "/nayami/shindansho-komatta"]),
  "koushin-kakuninhodo": assignment("/nayami/koushin", "promote", ["/shinsei#step-8", "/jukyuugo/hataraku"]),
  "gaku-kaitei-seikyuu": assignment("/nayami/koushin", "core", ["/okane/ikura", "/jukyuugo/nukedasu"]),
  "shikyuu-teishi-fukkatsu": assignment("/nayami/shikyuu-teishi", "promote", ["/nayami/koushin", "/jukyuugo/nukedasu"]),
  /* 「働く」4本・「作業所」4本(2026-09-13)。muryou-soudan-psw の主ハブは「自分で申請するか、依頼するか」(/erabu は一覧でハブではない) */
  "shindansho-shurojokyo": assignment("/joukyou/hatarakinagara", "core", ["/jukyuugo/hataraku", "/nayami/shindansho-komatta"]),
  "koushin-hatarakinagara": assignment("/nayami/koushin", "core", ["/jukyuugo/hataraku", "/joukyou/hatarakinagara"]),
  "kousei-3kyu-hataraku": assignment("/jukyuugo/hataraku", "core", ["/okane/ikura", "/joukyou/65sai-ijou"]),
  "zaitaku-freelance-nenkin": assignment("/jukyuugo/hataraku", "leaf", ["/joukyou/hatachi-mae", "/jukyuugo/okane"]),
  "kougin-nenkin-tedori": assignment("/jukyuugo/sagyousho", "core", ["/okane/ikura", "/joukyou/seikatsu-hogo"]),
  "sagyousho-hajimeru-tsutaeru": assignment("/jukyuugo/sagyousho", "core", ["/nayami/shindansho-komatta"]),
  "muryou-soudan-psw": assignment("/erabu/jibun-ka-irai", "promote", ["/hajimete", "/shinsei#step-3"]),
  "sagyousho-kayoenai": assignment("/jukyuugo/sagyousho", "leaf", ["/nayami/koushin", "/jukyuugo/a-gata-heisa"]),
};

export function getHub(path: string): HubDefinition | null {
  return HUB_BY_PATH.get(path) ?? null;
}

export function publishedHubLinks(assignment: ColumnHubAssignment): HubDefinition[] {
  return [assignment.primary, ...assignment.secondary]
    .map(getHub)
    .filter((item): item is HubDefinition => Boolean(item?.published));
}

const EXPLICIT_SIBLINGS: Record<string, string[]> = {
  hatarakinagara: ["shougaisha-koyou-nenkin"],
  "shougaisha-koyou-nenkin": ["hatarakinagara"],
};

export function siblingSlugs(slug: string): string[] {
  const assignment = COLUMN_HUB_ASSIGNMENTS[slug];
  return [...new Set([
    ...(assignment?.mergeCandidate ? [assignment.mergeCandidate] : []),
    ...(EXPLICIT_SIBLINGS[slug] ?? []),
  ])];
}

/* ハブ → 記事 の逆引き(指示書 2026-09-04 その2 §2 T8)。
   HubLanding の手書き表は増やさず、COLUMN_HUB_ASSIGNMENTS だけを見る。
   primary に指定した記事を先に、そのあと secondary。 */
export function hubColumnSlugs(hubPath: string): string[] {
  const primary: string[] = [];
  const secondary: string[] = [];
  for (const [slug, assignment] of Object.entries(COLUMN_HUB_ASSIGNMENTS)) {
    if (assignment.primary === hubPath) primary.push(slug);
    else if (assignment.secondary.includes(hubPath)) secondary.push(slug);
  }
  return [...primary, ...secondary];
}

export const PUBLISHED_CONTENT_HUBS = HUBS.filter((item) => item.published && ["byoki", "joukyou", "nayami", "okane", "erabu", "jukyuugo"].includes(item.kind));

export const UNIT_PACK_TO_HUBS: Record<string, string[]> = {
  firstVisit: ["/shinsei#step-2", "/nayami/shoshinbi-karute"],
  doctorPrep: ["/shinsei#step-5", "/nayami/shindansho-komatta"],
  statement: ["/shinsei#step-6"],
  payment: ["/okane/ikura", "/joukyou/hatachi-mae", "/nayami/sokyuu"],
  position: ["/byoki/utsu-soukyoku", "/byoki/tekiou-fuan", "/byoki/hattatsu"],
};
