# 公開前チェック 実行結果 (2026-12-24)

origin: http://localhost:3262 / ページ数: 217 / 基準: git main

## A

| # | 判定 | 項目 | 件数 |
|---|---|---|---|
| A-1 | ○ | 既存記事のURLが1本も変わっていない | 57/57 が同一URLで200 |
| A-2 | ○ | 既存記事の本文が消えていない(公開前の8割未満・本文なしを×) | 本文が消えた/8割未満 0、方針上の削除で減ったもの 0(いずれも8割以上を維持)、運営者が原稿を作り直したもの 20(/columns/shindansho-jittai-chigau (10115 → 10159字)、/columns/shindansho-kaitekurenai (8626 → 8666字)、/columns/hikazei-shuunyuu (5988 → 5987字)、/columns/gaku-kaitei-seikyuu (8902 → 8934字)、/columns/teishutsusaki-yuusou (5966 → 5990字)、/columns/shindansho-tanomikata (7902 → 7938字)、/columns/shindansho-ishi-ni-tsutaeru (7094 → 7123字)、/columns/moushitatesho-mijushin-kikan (7871 → 7920字)、/columns/nenkin-jimusho-soudan (9268 → 9280字)、/columns/jushinjokyo-shomeisho (9116 → 9116字)、/columns/shindansho-irai-timing (7466 → 7499字)、/columns/hitsuyou-shorui-seishin (7225 → 7218字)、/columns/shinsei-kikan (8750 → 8750字)、/columns/moushitatesho-kikan-kugiri (8652 → 8712字)、/columns/nichijo-seikatsu-7koumoku (7572 → 7575字)、/columns/koushin-kakuninhodo (8748 → 8742字)、/columns/shindansho-kakunin (8216 → 8242字)、/columns/moushitatesho-kakikata (7922 → 7929字)、/columns/moushitatesho-a4-insatsu (5714 → 5743字)、/columns/shinsatsu-mae-memo (7448 → 7471字))、57 記事を比較<br>※main ブランチの本文文字列と比較。減少分は docs/verification/prelaunch-2026-09-02/RESULT.md 末尾に一覧 |
| A-3 | ○ | 404が出るリンクがゼロ | リンク先 221 件を検査、破損 0 |
| A-4 | ○ | 未公開ページへのリンクがゼロ | 予約slug 4 件へのリンク 0 |
| A-5 | ○ | noindex が残っていない | noindex 0 / 217 |
| A-6 | ○ | canonical が自分自身を指している | 自己参照 217 / 217 |
| A-7 | ○ | robots.txt が全ページを許可している | Disallow 0 件、公開対象の該当 0<br>※# shougainenkin-note.net / # 検索・AI 回答エンジンの取得ボットはすべて許可。利用条件は RSL ライセンスを参照。 / # 将来 Disallow を足すときも、下の取得ボットのグループには足さないこと(引用される側に回るため)。 /  / User-agent: * / Allow: / /  / # AI 検索・回答エンジンの取得ボット(引用のために明示的に許可) / User-agent: Googlebot / Allow: / /  / User-agent: Bingbot / Allow: / /  / User-agent: OAI-SearchBot / Allow: / /  / User-agent: ChatGPT-User / Allow: / /  / User-agent: PerplexityBot / Allow: / /  / User-agent: Perplexity-User / Allow: / /  / User-agent: Claude-SearchBot / Allow: / /  / User-agent: Claude-User / Allow: / /  / User-agent: Applebot / Allow: / /  / User-agent: DuckAssistBot / Allow: / /  / User-agent: Amazonbot / Allow: / /  / # RSL 1.0 ライセンス(グループ外に置き、全クライアントに適用) / License: https://shougainenkin-note.net/license.xml /  / Sitemap: https://shougainenkin-note.net/sitemap.xml |
| A-8 | ○ | 金額が全ページで一致している(data/amounts.ts から導出できる) | 10万円以上の金額 43 種のうち説明済み 43、未説明 0(参考: 直書きのあるファイル 39)<br>※説明済みの式は末尾の付記に全件 |
| A-9 | ○ | 「執筆メモ」「x.com」「@」が出力に含まれていない | 執筆メモ/x.com 0、@ 0(連絡先メールの @ 13 件は除外) |
| A-10 | ○ | 調査元(X/YouTube/note等)への言及がゼロ | ドメイン名・アカウント名・X固有語 0 |

## B

| # | 判定 | 項目 | 件数 |
|---|---|---|---|
| B-1 | ○ | 孤立ページがゼロ(本文からの内部リンクが最低1本) | 孤立 0 / 217(除外 5)<br>※ヘッダー・フッターのリンクは数えない。法務・案内ページ(about/privacy/terms/quality/support)はフッターのみで可 |
| B-2 | ○ | 宣言済みハブ以外で被内部リンクが50本を超えるページがゼロ | 50本超 0<br>※パンくずと誤解カードの「一覧へ戻る」由来のリンクは数えない。宣言済みハブは上限の対象外（件数・理由は付記） |
| B-3 | ○ | 500字未満のページの一覧 | 500字未満 0(うち誤解カード 0)。実例の個別ページ 0 件<br>※実例94件の個別ページはサイトマップに無い(未実装) |
| B-4 | ○ | h1が1ページに1つだけ | 複数/なし 0 |
| B-5 | ○ | titleとmeta descriptionが全ページにある | 空 0、description重複 0組 |
| B-6 | ○ | titleの重複がない | 重複 0組 |
| B-7 | ○ | OGP画像が全ページにある | og:image なし 0。誤解カードの自動生成画像 49/48 |
| B-8 | ○ | 構造化データが妥当 | 型別件数 undefined:189 WebSite:1 Organization:2 CollectionPage:8 BreadcrumbList:216 WebPage:5 VideoObject:5 HowTo:2 FAQPage:175 Article:169 Person:110 MobileApplication:2 WebApplication:4 DefinedTermSet:1 ItemList:1、エラー 0<br>※スキーマ必須項目の静的検査。Google のリッチリザルトテストは公開URLで別途実施 |
| B-9 | ○ | パンくずが全ページにある(BreadcrumbList を含む・二重なし) | 表示なし 0、BreadcrumbList(構造化データ)なし 0、2つ以上 0<br>※表示のパンくずはあるが構造化データが無いページと、二重に出ているページを別に数える |
| B-10 | ○ | 更新日が全ページに表示されている | 更新日/確認日の表示なし 0 |
| B-11 | ○ | globals.css の hex 直書きが増えていない(デザイントークンを使う) | 30 / 上限 292<br>※2026-10-06 第1段の切り出し直後の数が上限。色は app/design-tokens.css に足して var() で参照する(docs/design-system.md §2-1) |
| B-12 | ○ | scroll_depth は 1 ページ最大 4 回(25/50/75/100 を各 1 回) | 4 ページ(+遷移先 1)を最下部まで送って 5 ページ分: shinsatsu-mae-memo 25/50/75/100 / shindansho-kakunin 25/50/75/100 / /gokai/chokin-ga-aru 25/50/75/100 / /byoki/utsu-soukyoku 25/50/75/100 / /morita 25/50/75/100<br>※GA4 への送信はブラウザ内で止めている(route 204 + 収集ホストを 127.0.0.1 へ)。webdriver=false にして計測コードを動かす |

## C

| # | 判定 | 項目 | 件数 |
|---|---|---|---|
| C-1 | ○ | sitemap.xml: 全公開ページが入り、未公開ページが入っていない | 収録 217、リンクはあるが未収録 0、予約slugの混入 0、200以外 0、意図的な除外 5(noindexでない 0)<br>※意図的な除外は lib/sitemap-excluded.ts の明示リスト。リストに無いのに未収録なら×。リストにあるのに noindex でなくても×。<br>/tokushoho — 有料掲載を受け付けるまで未確定の項目が残るため noindex。app/tokushoho/page.tsx の DRAFT を false にするとき、ここと app/sitemap.ts から外す(有料掲載の受付を始めるとき)<br>/dev/design — デザインシステムの部品の見本(docs/design-system.md)。運営者が見た目を確かめる用で、読者向けの内容ではないので noindex<br>/kizuki/support — アプリ「こころのストレスチェック・メンタル日記」のサポート。アプリから開くページで、X-Robots-Tag で noindex(lib/kizuki/page.ts)。紹介ページ /kizuki からリンクしている<br>/kizuki/privacy — アプリ「こころのストレスチェック・メンタル日記」のプライバシーポリシー。アプリから開くページで、X-Robots-Tag で noindex(lib/kizuki/page.ts)。紹介ページ /kizuki からリンクしている<br>/kizuki/terms — アプリ「こころのストレスチェック・メンタル日記」の利用規約。アプリから開くページで、X-Robots-Tag で noindex(lib/kizuki/page.ts)。紹介ページ /kizuki からリンクしている |
| C-2 | 手動 | sitemapの分割 | 対象外(217ページ・単一 sitemap.xml で十分。50,000 URL 超で再検討)<br>※Google の分割要件は 50,000 URL または 50MB。2026-09-02 に対象外とした |
| C-3 | 手動 | Search Console にサイトマップを送信 | 手動作業(スクリプト対象外)<br>※sitemap.xml を送る |
| C-4 | 手動 | 主要10ページの URL検査(インデックス登録リクエスト) | 10ページとも200: ○(送信自体は手動) |
| C-5 | ○ | 旧URLの維持または301リダイレクト | 公開前URL 110 件のうち /dougu → /shinsei 301: ○、その他200以外 0<br>※main ブランチの sitemap 静的ページ + 記事URL |
| C-6 | ○ | sitemap の lastModified が中身より古くない | 静的 52 件・ハブ 49 件を「中身が最後に変わった日」と突き合わせ、古いもの 0<br>※ページを変えたら lib/sitemap-static-dates.ts と data/hubs/*.json の dateModified も同じ PR で直す |
| C-7 | ○ | 構造化データが描画後も JSON のまま(用語の自動リンクが入っていない) | 4 ページの ld+json 4 個を確認、崩れているもの 0<br>※ブラウザで描画したあとに見る。script の中身はテキスト1つだけで、要素を含まないこと |

## B-2 付記: 宣言済みハブの被内部リンク

- /jitsurei (110本・宣言済み: 裁決事例集。裁決を引用した記事・誤解カードが文末で戻す導線)
- /shinsei (142本・宣言済み: 申請クラスタの柱ページ。記事末尾の「このテーマの全体像」から戻る導線で、記事が増えるほど増える(2026-09-13 ユーザー承認))
- /check (157本・宣言済み: セルフチェックの入口。障害年金の記事の足元に置く「いまの状態を、数字に落とし込む」の枠から集まる(2026-12-18 サイト刷新・運営者の指示))

## D(人が見る): 確認用の一覧

全ページの URL・タイトル・文字数は `docs/verification/prelaunch-2026-09-02/pages.tsv` に出力。

| URL | タイトル | 文字数 |
|---|---|---|
| /columns/moushitatesho-a4-insatsu | 病歴・就労状況等申立書はA4で印刷して出せる？｜A4×2枚で受け付けられます。自宅・コンビニ・スマホの刷り方と設定｜障害年金申請サポート | 6544 |
| /columns/moushitatesho-kikan-kugiri | 障害年金の申立書の期間の区切り方｜5年を超えたら3〜5年ごと・受診していない期間も1枠(機構の記載要領)｜障害年金申請サポート | 8671 |
| /columns/teishutsusaki-yuusou | 障害年金の書類を年金事務所へ郵送｜宛名の書き方・簡易書留・送付状の見本｜障害年金申請サポート | 6122 |

## A-8 付記: 金額の検算(data/amounts.ts からの導出)

- 説明済み: 101,751円 = 統計値: kouginATypeWakayama2024(就労継続支援A型 平均賃金(月額)・和歌山県、令和6年度、厚生労働省「令和6年度 工賃(賃金)の実績について」別紙4)
- 説明済み: 102,740円 = 統計値: kouginATypeKochi2024(就労継続支援A型 平均賃金(月額)・高知県、令和6年度、厚生労働省「令和6年度 工賃(賃金)の実績について」別紙4)
- 説明済み: 106,000円 = (employeesGrade3Minimum(635,500)) ÷ 12 × 2 ≒ 106,000(1,000円単位の丸め)
- 説明済み: 107,724円 = 統計値: kouginATypeShimane2024(就労継続支援A型 平均賃金(月額)・島根県、令和6年度、厚生労働省「令和6年度 工賃(賃金)の実績について」別紙4)
- 説明済み: 107,968円 = 統計値: kouginATypeHiroshima2024(就労継続支援A型 平均賃金(月額)・広島県、令和6年度、厚生労働省「令和6年度 工賃(賃金)の実績について」別紙4)
- 説明済み: 111,240円 = (basicGrade2(847,300) + childFirstSecond(243,800) + childFirstSecond(243,800)) ÷ 12 ≒ 111,240(10円単位の丸め)
- 説明済み: 111,242円 = (basicGrade2(847,300) + childFirstSecond(243,800) + childFirstSecond(243,800)) ÷ 12 ≒ 111,242(円未満の丸め)
- 説明済み: 111,818円 = 統計値: kouginATypeTokyo2024(就労継続支援A型 平均賃金(月額)・東京都、令和6年度、厚生労働省「令和6年度 工賃(賃金)の実績について」別紙4)
- 説明済み: 112,000円 = 仮定値: kougin-nenkin-tedori: B型の平均工賃 24,141 + basicGrade1 の月額 88,260 = 112,401 → 約112,000円
- 説明済み: 135,669円 = (basicGrade1(1,059,125) + childFirstSecond(243,800) + childFirstSecond(243,800) + childThird(81,300)) ÷ 12 ≒ 135,669(円未満の丸め)
- 説明済み: 141,200円 = (basicGrade2(847,300)) ÷ 12 × 2 ≒ 141,200(100円単位の丸め)
- 説明済み: 144,000円 = 仮定値: kougin-nenkin-tedori: A型の平均賃金 91,451 + employeesGrade3Minimum の月額 52,958 = 144,409 → 約144,000円
- 説明済み: 162,000円 = 仮定値: kougin-nenkin-tedori: A型の平均賃金 91,451(令和6年度工賃実績) + basicGrade2 の月額 70,608 = 162,059 → 約162,000円
- 説明済み: 211,825円 = basicGrade1(1,059,125) − basicGrade2(847,300)(差)
- 説明済み: 243,800円 = childFirstSecond(243,800)
- 説明済み: 380,000円 = incomeLimitDependentAddition(380,000)
- 説明済み: 480,000円 = incomeLimitElderlyAddition(480,000)
- 説明済み: 487,600円 = childFirstSecond(243,800) + childFirstSecond(243,800)
- 説明済み: 563,040円 = 制度の額: specialDisabilityBenefitGrade2Yearly(特別障害給付金 2級相当(年額 = 月額×12)、令和8年度、日本年金機構「特別障害給付金制度」)
- 説明済み: 630,000円 = incomeLimitSpecifiedAddition(630,000)
- 説明済み: 633,700円 = basicGrade2Old(844,900) × 3/4(百円未満四捨五入)
- 説明済み: 635,500円 = basicGrade2(847,300) × 3/4(百円未満四捨五入)
- 説明済み: 643,948円 = basicGrade2(847,300) × (1 − 0.004 × 60)(繰上げ減額)
- 説明済み: 831,700円 = 前年度額(本文に明示)
- 説明済み: 844,900円 = basicGrade2Old(844,900)
- 説明済み: 847,300円 = basicGrade2(847,300)
- 説明済み: 914,740円 = basicGrade2(847,300) + supportGrade2Monthly×12(67,440)
- 説明済み: 1,056,125円 = basicGrade1Old(1,056,125)
- 説明済み: 1,059,125円 = basicGrade1(1,059,125)
- 説明済み: 1,091,100円 = basicGrade2(847,300) + childFirstSecond(243,800)
- 説明済み: 1,271,000円 = disabilityAllowanceMinimum(1,271,000)
- 説明済み: 1,300,000円 = dependentGeneralIncomeLimitYen(1,300,000)
- 説明済み: 1,334,900円 = basicGrade2(847,300) + childFirstSecond(243,800) + childFirstSecond(243,800)
- 説明済み: 1,546,725円 = basicGrade1(1,059,125) + childFirstSecond(243,800) + childFirstSecond(243,800)
- 説明済み: 1,628,025円 = basicGrade1(1,059,125) + childFirstSecond(243,800) + childFirstSecond(243,800) + childThird(81,300)
- 説明済み: 1,800,000円 = dependentDisabledIncomeLimitYen(1,800,000)
- 説明済み: 3,761,000円 = incomeHalfBeforeOctober(3,761,000)
- 説明済み: 3,761,001円 = incomeHalfBeforeOctober(3,761,000) + 1(「超」の整数表現)
- 説明済み: 3,858,000円 = incomeHalfFromOctober(3,858,000)
- 説明済み: 4,141,000円 = incomeHalfBeforeOctober(3,761,000) + incomeLimitDependentAddition(380,000) × 1(扶養親族等の加算)
- 説明済み: 4,521,000円 = incomeHalfBeforeOctober(3,761,000) + incomeLimitDependentAddition(380,000) × 2(扶養親族等の加算)
- 説明済み: 4,794,000円 = incomeFullBeforeOctober(4,794,000)
- 説明済み: 4,918,000円 = incomeFullFromOctober(4,918,000)

参考: amounts.ts の値を直書きしているファイル 39 件(判定には使わない): components/ApplicationFlowPage.tsx (14), components/platform/ShinseiRestyled.tsx (4), content/columns/fushikyuu-shinsa-seikyu.ts (2), content/columns/hatachi-mae.ts (14), content/columns/hatarakinagara.ts (4), content/columns/hattatsu-shougai.ts (4), content/columns/hikazei-shuunyuu.ts (23), content/columns/hitsuyou-shorui-seishin.ts (3), content/columns/ikura-moraeru.ts (78), content/columns/jukyuugo-tetsuduki.ts (26), content/columns/kiso-kousei-chigai.ts (16), content/columns/kougin-nenkin-tedori.ts (11), content/columns/kousei-3kyu-hataraku.ts (9), content/columns/koushin-hatarakinagara.ts (4), content/columns/ninteibi-jigojusho.ts (11), content/columns/nofu-yoken.ts (6), content/columns/shikyuu-teishi-fukkatsu.ts (4), content/columns/shinsei-kikan.ts (1), content/columns/shoubyou-teatekin.ts (8), content/columns/shougaisha-koyou-nenkin.ts (4), content/columns/sokyuu-seikyuu.ts (2), content/columns/techou-to-nenkin.ts (7), content/columns/tokyu-hantei-guideline.ts (2), content/columns/zaitaku-freelance-nenkin.ts (12), lib/columns.ts (10), lib/hub-index.tsx (7), data/gokai-bodies.ts (86), data/gokai.ts (21), data/hubs/byoki-chiteki.json (2), data/hubs/byoki-jinzou-touseki.json (1), data/hubs/byoki-shinzou.json (3), data/hubs/byoki-shitai.json (2), data/hubs/byoki-tounyou.json (1), data/hubs/byoki-utsu-soukyoku.json (2), data/hubs/joukyou-hatachi-mae.json (4), data/hubs/joukyou-hitorigurashi.json (1), data/hubs/jukyuugo-okane.json (8), data/hubs/okane-ikura.json (14), data/stats/sources.json (8)
