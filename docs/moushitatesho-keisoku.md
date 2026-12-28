# 申立書の道具の入口と、数えていること（2026-12-26）

## 入口の出し分け

`/dougu/moushitatesho` は、開いた端末で入口だけが変わる。アドレスは1つ。

| 形(kata) | だれに出るか | 主役のボタン |
|---|---|---|
| `iphone` | iPhone・iPad・iPod touch | App Store で、アプリを入れる（無料） |
| `android` | Android のスマホ・タブレット | はじめる |
| `hoka` | それ以外。見分けられないときと、検索エンジンの巡回も、ここ | はじめる |

- 見分ける決まり: `lib/iriguchi.ts`
- 文と形: `components/tools/MoushitateshoIriguchi.tsx`（ここだけ直せば、描く前のスクリプトにも効く）
- 描く前に入れるしくみ: `lib/moushitatesho-early.ts`
- サーバーが返す HTML は、どの端末でも同じ1つ。検索エンジンが読む本文には、iPhone 用・Android 用の文は入らない。
- Android では、このページの中のアプリへのリンクを出さない（`components/tools/moushitatesho.css` のいちばん下の決まり）。Android 版のアプリが出たら、ここを外す。

## 送るイベント

入力した中身（文・氏名・傷病名・日付・期間の数・書けた量）は、どのイベントにも入れない。型は `lib/moushitatesho-track.ts`。

| イベント | いつ | 値 |
|---|---|---|
| `tool_iriguchi_view` | はじめの画面が出たとき。ページを開いて1回 | `kata`: iphone / android / hoka |
| `tool_browser_start` | iPhone の形で「このままブラウザで書く」を押した | なし |
| `tool_link_copy` | Android の形で「このページのリンクをコピーする」を押した | なし |
| `moushitate_start` | 書きはじめた（はじめる・続きから・見本） | `mihon`: true / false、`tsuzuki`: true（続きから）/ false |
| `moushitate_step` | その手順の画面が、はじめて出た。同じ手順は1回だけ | `step`: 1〜5、`mihon`: true / false |
| `moushitate_save` | 「中断する」「今日はここまで」で残した、または下書きをファイルに書き出した | `shurui`: chudan / file、`step`: 1〜5 |
| `moushitate_insatsu` | 印刷のページを開いた、または PDF ができた（iPhone・iPad だけ） | `shurui`: page / pdf |
| `moushitate_tasuke_open` | 書くときの助け（折りたたみ）を開いた。閉じたときは数えない。見本では送らない | `basho`: 下の表 |
| `moushitate_kakikata` | 期間ごとに書く（3 / 5）で、その書き方の画面を使った。それぞれ1回だけ（期間ごとには数えない。期間の数が分かってしまうため）。見本では送らない | `erabi`: shitsumon（質問に答えて書く）/ jibun（自分で書く） |
| `moushitate_bun` | 「この文を入れる」「入れない」、期間では「合っている（用紙に入れる）」を押した。見本では送らない | `basho`、`ireta`: true / false |
| `moushitate_bango` | 「この番号にする」を押した。どの番号かは送らない。見本では送らない | `basho` |
| `moushitate_mikurabe` | 診断書と見比べる画面で進んだ。見本では送らない | `shurui`: insatsu（印刷へ進む）/ ato（まだ診断書がない） |
| `app_store_click` | App Store へのリンクを押した（前からある）。`place` を足した | `place`: 下の表 |
| `tool_link_click` | 記事から、この道具へのリンクを押した（`data-tool-place` の付いたリンク。`components/Analytics.tsx`） | `place`: a4_top（図の下の案内）/ a4_dore_pc（「パソコンで入力する」）/ a4_dore_card（道具のカード）/ a4_sumaho（「スマホで入力する」）|

手順の番号は、画面の上の「1 / 5」と同じ。1 まず、3つだけ、2 期間に分ける、3 期間ごとに書く、4 働き方と、日常生活（中に2〜4画面ある）、5 印刷する。
文字を打つたびの自動の保存は、数えない。印刷のページを読みこみ直したら、もう1回数える。

### basho の値

kigae（着替え）/ senmen（洗面）/ toire（トイレ）/ nyuyoku（入浴）/ shokuji（食事）/ sanpo（散歩）/ suiji（炊事）/ sentaku（洗濯）/ souji（掃除）/ kaimono（買物）/ shigoto（仕事の欄）/ fuben（不便の欄）/ kikan（期間ごとに書く）

入力した中身・選んだ番号・回数の数字は、送らない。障害認定日ごろと現在のどちらかも、送らない。

### place の値

リンクに `data-place` があればその値。無ければ、ページのアドレスのはじめの1つ。

| 値 | 場所 |
|---|---|
| `tool_top` | 申立書の道具の、入口の枠（iPhone の形だけ） |
| `tool_bottom` | 申立書の道具の、下の「申立書を、アプリで最後まで」 |
| `app` / `about` / `shinsei` / `columns` / `gokai` / `kizuki` / `check` など | そのページ |
| `top` | トップページ |

`/kizuki` のアプリ（`kokoro_app_store_click`）にも、同じ決まりで `place` が付く。

### AI で文につなぐ（段階3で足した。公開は返事のあと）

| イベント | いつ | 値 |
|---|---|---|
| `moushitate_ai_doui` | 同意の画面で、ボタンを押した | `erabi`：`doui`（同意した）／ `tsukawanai`（AIを使わずに、文にした） |
| `moushitate_ai_tsunagu` | AI に送った | `kekka`：`seikou` ／ `shippai` ／ `jougen`（回数の上限）。送る前に止めた分、本人がやめた分は数えない |
| `moushitate_ai_kakunin` | AI の文を確かめる画面で、ボタンを押した | `erabi`：`atteiru` ／ `mouichido` ／ `naosu` |

答え、できた文、病院や病気の名前は送らない。「見本で試す」のあいだは数えない。

### GA4 で登録する値（カスタム ディメンション、範囲はイベント）

`place`、`kata`、`mihon`、`tsuzuki`、`step`、`shurui`、`basho`、`ireta`、`erabi`、`kekka`

`shurui` は「社労士に頼む」カードのイベントでも使う名前。もう登録してあれば、そのままでよい（イベントの名前で見分ける）。

## 自分の目で確かめる

`/dougu/moushitatesho?tanomu=kakunin` で開くと、送ったイベントが画面の下に並ぶ。サイトの中を移っても続き、読みこみ直すと消える（印刷のページは `/dougu/moushitatesho/insatsu?tanomu=kakunin`）。

## 検査

```bash
npm run test:iriguchi
npm run verify:iriguchi -- http://localhost:3000
```
