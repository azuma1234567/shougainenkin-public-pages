# shougainenkin-public-pages

shougainenkin-note.net(障害年金申請サポート)の公開サイト。Next.js。

## よく使うコマンド

- `npm run build` — 本番ビルド
- `npm run typecheck`
- `npm run prelaunch:check -- http://localhost:3200` — 公開前チェック(`npm run start -- -p 3200` を立ててから)
- `npm run verify:columns` / `verify:hubs` / `verify:site-graph` / `verify:stats` / `verify:fonts` — 各種検査

## main に入れる前に

- **main に入れる前に、必ず公開前の検査(`npm run prelaunch:check`)を流す。** ×が1つでもあれば入れない。
- **ページの中身を変えたら、`lib/sitemap-static-dates.ts` の日付も直す**(ハブは `data/hubs/*.json` の `dateModified`)。直し忘れは `npm run check:sitemap-dates` と、GitHub の検査「サイトマップの日付」が知らせる。

## ブラウザのエラーの見方(画面の確かめ)

「ブラウザのエラーが無い」は、次のように見る(2026-12-24)。仕分けは `scripts/lib/browser-errors.mjs`。

- **不合格にするもの**: 自分のサイトのコードが出したエラー、読みこめなかった自分のファイル、止められた(blocked)もの。
- **不合格にしないもの**: 外の広告の枠の中が出した Report Only の知らせ。ただし、出たら毎回、全文を記録に残す。
  広告の通信の中断も同じ扱いにする(`pagead2.googlesyndication.com` の `ERR_ABORTED` だけ。2026-12-26)。ほかの通信の失敗は、今までどおり。
- **迷うもの**(出どころが分からない、Report Only でない、など): 今までどおり止めて、運営者に聞く。

## 見出しフォント

見出し用の Zen Old Mincho と Zen Kaku Gothic New は、見出しに出る文字だけの自前サブセット(`public/fonts/*.woff2`)です。
**見出しの文字が増えたら `npm run build:fonts`** を実行して、`public/fonts/` の woff2 と `charset.txt` を更新してください
(元フォントは Google Fonts の GitHub から `scripts/fonts-src/` に自動で取得します。Python の fonttools が必要: `pip3 install fonttools brotli`)。
`npm run verify:fonts -- http://localhost:3200` が「見出しに出る文字がすべて charset.txt にあること」を検査します。
charset に無い文字はシステムフォントで描かれます。
