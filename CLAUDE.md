# 作業の決まり

- main に入れる前に、必ず公開前の検査(`npm run prelaunch:check`。使い方は README.md)を流す。×が1つでもあれば入れずに止めて、報告する。
- ページの中身を変えたら、`lib/sitemap-static-dates.ts` の日付も直す(ハブは `data/hubs/*.json` の `dateModified`)。サーバー無しで見るには `npm run check:sitemap-dates`。
- 画面の確かめの「ブラウザのエラーが無い」の見方(仕分けは `scripts/lib/browser-errors.mjs`):
  - 不合格にするもの: 自分のサイトのコードが出したエラー、読みこめなかった自分のファイル、止められた(blocked)もの。
  - 不合格にしないもの: 外の広告の枠の中が出した Report Only の知らせ。ただし、出たら毎回、全文を記録に残す。
  - 迷うもの(出どころが分からない、Report Only でない、など)は、今までどおり止めて、運営者に聞く。
