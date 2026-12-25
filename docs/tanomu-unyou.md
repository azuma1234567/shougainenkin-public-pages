# 「部分的に社労士に頼む」のカード — 運用の手順(2026-12-25)

コラムの下から出るカードの、直し方・確かめ方・数え方。
目的は、どの記事・どの場面で、どの頼み方が押され、どの先へ何人が出たかを、正確に数えること。

## 1. どこに何があるか

| すること | ファイル |
|---|---|
| どのコラムに何を出すか・場面・カードの文 | `data/tanomu.ts` |
| 頼める先(名前・説明・料金・アドレス・出すかどうか) | `data/tanomu-saki.ts` |
| しぼりこみ・入れかえ・印(utm)・無料の行き先 | `lib/tanomu.ts` |
| 7日・3回の決まり(悩みのカードと同じもの) | `lib/shita-card.ts` |
| イベントの名前と値 | `lib/tanomu-track.ts`(送り方は `lib/analytics-send.ts`) |
| 出す時期・×・下の余白(悩みのカードと同じもの) | `components/useShitaCard.ts` |
| 画面 | `components/tanomu/TanomuCard.tsx`・`tanomu-card.css`(ページの表示が終わってから読む: `components/ShitaCardAto.tsx`。土台の見た目は `components/nayami-iriguchi.css`) |

## 2. 頼める先を直す

`data/tanomu-saki.ts` だけを直す。

- **足す**: 1件ぶんを写して、全部の項目を書く。`id` は GA4 の値になるので、ほかと重ねない。一度決めたら変えない。
  「システム開発中」だった行は、先が1つでも入ると、自動で一覧に切りかわる。
- **しばらく出さない**: `dasu` を `false` にする。その先だけ消える。先が0になった行は、押すと「システム開発中」になる。
- **料金を直す**: `ryoukin`(文)と `kakaku`(帯)と `kakunin`(確かめた日)の3つを、いっしょに直す。
  帯は a: 5千円まで / b: 3万円まで / c: 3万円をこえる。いちばん安い額で決め、「＋税」は1割を足して考える。
- **料金が変わっていないことを確かめた**: `kakunin` だけを、その日に直す。
  注意書きの「料金は◯年◯月までに調べたものです」は、出している先ぜんぶの、いちばん古い日から自動で出る。

直したら、次の3つ。

```bash
npm run test:tanomu
npm run check:tanomu-links
npm run build
```

先を足したり消したりして数が変わるときは、`tests/tanomu.test.mjs` の「決めた数」も直す(`dasu` を `false` にするだけなら、直さなくてよい)。

## 3. 記事の割り当てを変える

`data/tanomu.ts` の3つの表のどれか1つに、コラムのスラッグを書く。

- `TANOMU_KIJI`: 社労士に頼むカード。場面(`hajime` など)の並びに足す。場面を変えるときは、並びを移す。
- `NAYAMI_KIJI`: 悩みのカード。中身は `data/nayami-chiten.ts`(地点の型)と `data/nayami-iriguchi.ts`(個別)。
- `NASHI_KIJI`: 出さない。

新しいコラムを足したら、どれかに必ず書く。書き忘れ・二重・まちがったスラッグは `npm run test:tanomu` が知らせる。
場面を増やすときは、`BAMEN_IDS`・`TANOMU_KIJI`・`BAMEN`(見出しと行の文)に足す。

## 4. リンクの見張り

```bash
npm run check:tanomu-links
```

先ごとに「開けた / 開けない / 機械では確かめられない」が出る。公開の前と、月に1回動かす(月に1回の手順は、次の節)。

- **開けない**: `dasu` を `false` にする。
- **機械では確かめられない**: 人がブラウザで開いて確かめる。
- **要確認(名前や料金が見つからない)**: ページは開けるが、中身が変わったかもしれない。人が開いて見る。
- ココナラは、出品が消えると「開けない」になる。いま受け付けているか・枠があるかは機械では分からないので、人が見る。

## 5. 月に1回の確かめ

/about に「月に1回、リンクと料金の記載を確かめます」と書いている。毎月、次の順にする。

1. **命令を動かす**

   ```bash
   npm run check:tanomu-links
   ```

2. **開けない先を外す**: 「開けない」と出た先の `dasu` を `false` にする(`data/tanomu-saki.ts`)。
3. **人の目で見る**: 残りの先を、1つずつブラウザで開く。
   - 一部だけの業務と料金が、今も書いてあるか。無くなっていたら、`dasu` を `false` にする。
   - 料金が変わっていたら、`ryoukin` と `kakaku` を直す。
   - ココナラは、いま受け付けているか。止まっていたら、`dasu` を `false` にする。
4. **日付を直す**: 見おわったら、「確かめた日」を今日の日付に書きかえる。

   ```bash
   npm run check:tanomu-links -- --hizuke
   ```

   出している先のうち、開けたものの日付が、まとめて今日になる。
   「機械では確かめられない」と「要確認」の先は、そのままになる。人が見てよければ、名前(`id`)を書いて動かす。

   ```bash
   npm run check:tanomu-links -- --hizuke=wakamiya,iwasaki
   ```

   手で直すときは、`data/tanomu-saki.ts` の `kakunin` を書きかえる。
5. **確かめて公開する**: `npm run test:tanomu` と `npm run build` が通ったら、公開する。
   カードの「料金は◯年◯月までに調べたものです」は、いちばん古い日付から自動で変わる。

**見ていない先の日付は、直さない。** 日付は「人が料金を見た日」の意味で使っている。

## 6. 約束の文

資格・受け取っていないお金・間に入らないことの文は、`data/tanomu.ts` の `YAKUSOKU` にある。
カードの中と、/about・/terms・/privacy の4か所が、同じものを読んでいる。直すときは、ここだけを直す。
直したら、`lib/constants.ts` の最終更新日と、/terms・/privacy の上の「変えたこと」の1行も直す。
載せる基準の文は、`data/tanomu.ts` の `BUN.chuui` と、/about・/terms にある。直すときは、3か所をそろえる。

## 7. 画面の検査

`npm run build` のあと、手元のサーバーに向けて動かす。外のサイトと Google へは出ない。

```bash
npm run verify:tanomu -- http://localhost:3000
```

送ったイベントを自分の目で見るには、アドレスの後ろに `?tanomu=kakunin` を付けて開く。画面の下に、送った順に並ぶ。ふだんは出ない。

## 8. イベント(GA4)

全部に付くもの: `page_slug`、`bamen`。

| イベント | いつ | ほかに付くもの |
|---|---|---|
| `tanomu_card_show` | カードが自動で出た。1ページに1回 | |
| `tanomu_card_dismiss` | × か Esc で閉じた | `dan` |
| `tanomu_shurui_click` | 1段目の行を押した | `shurui` `saki_ari` |
| `tanomu_back` | 「もどる」を押した | `shurui` |
| `tanomu_free_click` | 「先に、無料で聞ける所を見る」を押した | `dan` `dest` |
| `tanomu_out_click` | 先を押した | `saki` `shurui` `okiba` `kakaku` `jun` |

GA4 の管理画面で「カスタム ディメンション」(範囲はイベント)に登録する値。登録した日より前のぶんは、あとから見られない。

| 値 | 意味 | 取りうる値 |
|---|---|---|
| `bamen` | 場面 | `hajime` はじめ / `shoshinbi` 初診日 / `shindansho` 診断書 / `moushitate` 申立書 / `teishutsu` 提出 / `fushikyu` 不支給 / `koushin` 更新 |
| `shurui` | 頼み方 | `soudan` 相談 / `miru` 見てもらう / `makaseru` 任せる |
| `saki_ari` | 押したとき、送り先があったか | `true` / `false`(「システム開発中」が出た) |
| `saki` | 頼める先 | `data/tanomu-saki.ts` の `id` |
| `okiba` | 置き場 | `jimusho` 事務所のサイト / `coconala` ココナラ |
| `kakaku` | 料金の帯 | `a` 5千円まで / `b` 3万円まで / `c` 3万円をこえる |
| `jun` | 一覧の中で、何番目に出ていたか | 1 から |
| `dan` | どの画面で押したか | `1` はじめの画面 / `2` 行を押したあとの画面 |
| `dest` | 無料で聞ける所の行き先 | `/columns/nenkin-jimusho-soudan` / `/columns/muryou-soudan-psw` |

`page_slug` も、まだ登録していなければ登録する。

数え方の決まり:

- 左ボタン・中ボタン・キーボードの Enter・Cmd や Ctrl を押しながら、は、どれも1回と数える。ダブルクリックも1回。
- **長押しや右クリックのメニューから開いたときは、数えられない**(ブラウザが、ページに知らせない)。
- 計測を止めている人・広告やトラッキングを止める道具を使っている人は、数に入らない。
- カードから無料の行き先へ移った人には、着いた先のコラムでは、カードを出さない(`?from=tanomu` の目印)。
- 端末に残すのは、閉じた日付(`tanomu-card-dismissed`)と、その訪問で出た回数(`nayami-card-count`。悩みのカードと合わせて3回まで)だけ。
