# 作業の決まり

- main に入れる前に、必ず公開前の検査(`npm run prelaunch:check`。使い方は README.md)を流す。×が1つでもあれば入れずに止めて、報告する。
- ページの中身を変えたら、`lib/sitemap-static-dates.ts` の日付も直す(ハブは `data/hubs/*.json` の `dateModified`)。サーバー無しで見るには `npm run check:sitemap-dates`。
