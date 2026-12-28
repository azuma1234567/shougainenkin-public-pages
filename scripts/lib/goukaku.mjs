// 数字を出すだけだった検査に、合否を付ける(2026-12-28)。[名前, 合っているか] を1つずつ ○ × で出し、× があれば不合格で終わる。
export function goukaku(list) {
  for (const [label, pass] of list) console.log(`${pass ? "○" : "×"} ${label}`);
  const ok = list.filter(([, pass]) => pass).length;
  console.log(`${ok} / ${list.length} 合格`);
  if (!list.length || ok !== list.length) process.exitCode = 1;
}
