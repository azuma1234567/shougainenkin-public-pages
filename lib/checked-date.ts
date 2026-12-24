/* 「確認日」は、画面に出さない(運営者の決まり。2026-12-24)。
   原稿やデータには、出典ごとの確認日が書いてある(最終更新日の計算にも使う)ので、そちらは消さず、
   画面に出す直前に、この関数で「確認日 …」の部分だけを落とす。出典の名前とリンクは残す。 */
const DATE = String.raw`\d{4}(?:-\d{1,2}-\d{1,2}|年\d{1,2}月\d{1,2}日)`;
const RULES: [RegExp, string][] = [
  [new RegExp(String.raw`^[ \t]*-[ \t]*確認日[ :：]*${DATE}[ \t]*\n?`, "gm"), ""],
  [new RegExp(String.raw`。[ \t]*確認日[ :：]*${DATE}[ \t]*。`, "g"), "。"],
  [new RegExp(String.raw`[ \t]*[(（][ \t]*確認日[ :：]*${DATE}[ \t]*[)）]`, "g"), ""],
  [new RegExp(String.raw`[、,][ \t]*確認日[ :：]*${DATE}(?=[)）])`, "g"), ""],
  [new RegExp(String.raw`[ \t]*[・/／][ \t]*確認日[ :：]*${DATE}`, "g"), ""],
];
export function stripCheckedDate(text: string): string {
  return RULES.reduce((s, [re, to]) => s.replace(re, to), text);
}
