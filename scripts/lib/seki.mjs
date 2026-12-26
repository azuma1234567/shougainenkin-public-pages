// 画面の検査が同時に開くページの数を、この機械ぜんたいで決まった数までにする(2026-12-26)。
// 検査を何本も同時に走らせると、ページが 30 枚以上いっぺんに開いて、1枚開くのに 12 秒かかることがあった。
// それで「時間切れ」や「まだ開いていないのに数えた」が起きて、サイトが正しくても不合格になっていた。
//
// 席は 8 つ。検査は、始める前に「いちばん多いときに開くページの数」だけ席を取る。空いていなければ、ほかの検査が終わるまで待つ。
// 席は、この機械の中だけのポート 1 つずつ。検査が途中で止まっても、席は自動で空く(片付け忘れが起きない)。
import { createServer } from "node:net";

export const SEKI = 8;
const FIRST = 47810, LIMIT = 20 * 60 * 1000;
const sit = (port) => new Promise((done) => {
  const server = createServer();
  server.once("error", () => done(null));
  server.listen({ port, host: "127.0.0.1", exclusive: true }, () => { server.unref(); done(server); });
});

/** 席を need だけ取る。席は、この検査が終わる(プロセスが終わる)まで持つ。 */
export async function seki(need) {
  if (!(need >= 1 && need <= SEKI)) throw new Error(`席の数は 1〜${SEKI}: ${need}`);
  const start = Date.now();
  for (let told = false; ;) {
    const got = [];
    for (let i = 0; i < SEKI && got.length < need; i += 1) { const seat = await sit(FIRST + i); if (seat) got.push(seat); }
    if (got.length === need) { if (told) console.log(`席が空いたので始める(${Math.round((Date.now() - start) / 1000)}秒待った)`); return; }
    await Promise.all(got.map((seat) => new Promise((done) => seat.close(done))));
    if (Date.now() - start > LIMIT) throw new Error("20分待っても席が空かない。ほかの検査が止まっていないか見ること");
    if (!told) { told = true; console.log("ほかの検査が動いているので、終わるまで待つ"); }
    await new Promise((done) => setTimeout(done, 400 + Math.random() * 800));
  }
}

/** list を、同時に lanes 個までで順に動かす。 */
export async function each(list, lanes, run) {
  const rest = [...list];
  await Promise.all(Array.from({ length: Math.min(lanes, rest.length) }, async () => { while (rest.length) await run(rest.shift()); }));
}
