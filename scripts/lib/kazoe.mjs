// 検査の中で、実際に何回くらべたか(assert を呼んだ回数)を数えて、終わりに1行出す(2026-12-28)。
// 「OK」の1行だけを出す検査は、中の一覧が空になっても合格に見える。回数を見れば、動いていないことに気づける。
//   node --import ./scripts/lib/kazoe.mjs …   (scripts/kensa.mjs が付ける)
import { syncBuiltinESMExports } from "node:module";
import assert from "node:assert";
let count = 0;
for (const target of new Set([assert, assert.strict])) for (const name of Object.keys(target)) {
  if (typeof target[name] !== "function" || ["AssertionError", "Assert", "strict", "CallTracker"].includes(name)) continue;
  const real = target[name];
  target[name] = function (...args) { count += 1; return real.apply(this, args); };
}
syncBuiltinESMExports();
/* node --test の中では出さない。テストの部品どうしが同じ出口で話していて、1行まざると読めなくなる(数は、テストの合格の数で見る) */
process.on("exit", () => { if (count && !process.env.NODE_TEST_CONTEXT) console.log(`くらべた回数 ${count}`); });
