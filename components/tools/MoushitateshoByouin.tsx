"use client";
/* 2 / 5「かかった病院を、古い順に入れてください」(2026-12-28)。決まりは lib/moushitatesho-byouin.ts。
   上に病院のカード、下に、病院から作った期間の一覧。
   - カードの順番は、画面にいる間は変えない(月を打っている途中で、カードが動かないように)。期間の並びのほうが、いつも古い順。
   - あとから出る問い・知らせは、いま打っている欄より下に出す(画面を飛ばさない)。 */
import { useEffect, useState, type ReactNode } from "react";
import type { MoushitateshoState, Waku } from "@/data/moushitatesho/types";
import { splitPeriod } from "@/lib/moushitatesho-periods";
import {
  addMae, akiOf, bashoName, cardsOf, editCard, editMonth, findMae, known, nagasa, newByouin, newYasumi, rangeName, shiraseOf, totonoeru, umeru, type Aki, type Card as CardOf, type CardEdit,
} from "@/lib/moushitatesho-byouin";
import { Fold, rise, Tick } from "@/components/kz/Parts";
import { Check, Field, Question, Title } from "@/components/tools/MoushitateshoParts";

export const BYOUIN = {
  title: "かかった病院を、古い順に入れてください",
  lead: "名前や月があいまいな所は、空のままで進めます。あとで直せます。",
  mae: "病院に行く前に、調子の悪い時期がありましたか",
  kara: "いつごろから",
  aida: "この間は、病院に行っていませんでしたか",
  kayotta: "通っていた病院を足すか、病院の月を直してください。",
  ireta: "「病院に行っていない時期」として、下の期間に入れました。",
  tasu: "病院を足す",
  yasumi: "病院に行っていない時期を足す",
  ichiran: "病院から作った期間",
  ichiranNote: "1つの期間は、3〜5年ごとに分けて書きます。働き方や暮らしが変わった所でも、分けられます。",
} as const;

type Undo = { before: Waku[]; at: string; text: string };

function Months({ i, last, w, labels, onChange }: { i: number; last: number; w: { from: string; to: string; toFumei?: boolean }; labels: readonly [string, string, string]; onChange: (e: CardEdit) => void }) {
  const now = !w.to && !w.toFumei;
  return (
    <div className="mt-from-to">
      <Field lp={`p:${i}:from`} label={labels[0]}><input type="month" value={w.from} onChange={(e) => onChange({ from: e.target.value })} /></Field>
      <div data-lp={`p:${last}:to`}>
        {now
          ? <p className="mt-field"><span className="mt-label">{labels[1]}</span><span className="mt-now">現在</span></p>
          : <Field label={labels[1]}><input type="month" value={w.to} onChange={(e) => onChange({ to: e.target.value })} /></Field>}
        <Check checked={now} onChange={(on) => onChange({ now: on })}>{labels[2]}</Check>
      </div>
    </div>
  );
}

/* 中身を、いま押したものが画面に出たあとに描く。**描き直すのは、この中だけ。**
   useDeferredValue は、押した所の色が変わる前に割りこむことがあるので使わない(2026-12-28 に測って確かめた)。
   画面が隠れていて rAF が来ないときも、300ms で追いつく */
function Atode({ now, children }: { now: boolean; children: ReactNode }) {
  const [shown, setShown] = useState(children);
  useEffect(() => {
    /* 待たせない間も、控えは新しくしておく(待たせる形に戻ったとき、古い中身が一瞬出ないように) */
    if (now) { setShown(children); return; }
    let after = 0;
    const put = () => { clearTimeout(hoken); setShown(children); };
    const frame = requestAnimationFrame(() => { after = window.setTimeout(put); }), hoken = window.setTimeout(put, 300);
    return () => { cancelAnimationFrame(frame); clearTimeout(after); clearTimeout(hoken); };
  }, [now, children]);
  return now ? children : shown;
}

export default function Byouin({ state, patch }: { state: MoushitateshoState; patch: (p: Partial<MoushitateshoState>) => void }) {
  const { waku } = state;
  const [mae, setMae] = useState<string | null>(() => findMae(waku));
  const cards = cardsOf(waku, mae), [order, setOrder] = useState<string[]>(() => cards.map((c) => c.key));
  /* 「分ける」「削除」のあとに、1回だけ元に戻せる。ほかの所を直したら消す(直した分まで戻さないため) */
  const [undo, setUndo] = useState<Undo | null>(null), [cannot, setCannot] = useState<{ id: string; text: string } | null>(null);
  const [open, setOpen] = useState<string[]>([]);
  /* すき間の問いの答え。「行っていない」は期間が入る。「行っていた」は、案内を出すだけ */
  const [kayotta, setKayotta] = useState<string[]>([]), [ireta, setIreta] = useState<string | null>(null);

  const set = (next: Waku[], more: Partial<MoushitateshoState> = {}) => { setUndo(null); setCannot(null); setIreta(null); patch({ waku: next, ...more }); };
  const back = (text: string, at: string) => undo?.at === at && (
    <p className="mt-note-box" role="status">{text}<button type="button" className="mt-link" onClick={() => {
      const next = undo.before;
      setMae(findMae(next)); set(next, at === "mae" ? { mae: undefined } : {});
    }}>元に戻す</button></p>
  );

  const maeWaku = mae === null ? undefined : waku.find((w) => w.id === mae || w.moto === mae);
  const chooseMae = (yes: boolean) => {
    if (yes) {
      if (maeWaku) return;
      const added = addMae(waku, state.hatsubyou);
      setMae(added.id); set(added.waku, { mae: true });
    } else {
      const rest = waku.filter((w) => mae === null || (w.id !== mae && w.moto !== mae));
      setMae(null); set(rest.length ? rest : fresh(), { mae: false });
      if (rest.length < waku.length) setUndo({ before: waku, at: "mae", text: "期間を1つ削除しました。" });
    }
  };
  const editKara = (from: string) => {
    if (!maeWaku) return;
    set(maeWaku.jidou ? totonoeru(waku.map((w) => (w.id === maeWaku.id ? { ...w, from } : w))) : editMonth(waku, maeWaku.id, { from }));
  };

  /* 期間が1つも無くなるときは、空の病院を1つ置く(用紙には、期間が1つ以上いる) */
  function fresh() { const w = newByouin(); setOrder((o) => [...o, w.id]); return [w]; }
  const add = (w: Waku) => { setOrder((o) => [...o, w.id]); set([...waku, w]); };
  const removeCard = (c: CardOf) => {
    const ids = c.items.map((w) => w.id), rest = waku.filter((w) => !ids.includes(w.id));
    set(rest.length ? rest : fresh());
    setUndo({ before: waku, at: c.key, text: c.jushin ? "病院を1つ削除しました。" : "期間を1つ削除しました。" });
  };
  const split = (w: Waku, i: number) => {
    const two = splitPeriod(w);
    if (!two) { setUndo(null); setCannot({ id: w.id, text: !known(w.from) ? "「いつから」を入れると、分けられます。" : !w.to && w.toFumei ? "「いつまで」を入れると、分けられます。" : "1か月だけの期間は、分けられません。" }); return; }
    set([...waku.slice(0, i), ...two, ...waku.slice(i + 1)]);
    setOpen((o) => [...o, two[0].id, two[1].id]);
    setUndo({ before: waku, at: `row-${w.id}`, text: "2つに分けました。月は、あとから直せます。" });
  };
  const removeRow = (w: Waku, i: number) => {
    set(waku.filter((_, k) => k !== i));
    setUndo({ before: waku, at: `row-${waku[i - 1]?.id ?? waku[i + 1]?.id}`, text: "期間を1つ削除しました。" });
  };

  /* カードにするのは、画面を開いたときからあったものと、「足す」で足したもの。自動で入れた期間を分けても、カードは増やさない(一覧の中で直す) */
  const byKey = new Map(cards.filter((c) => order.includes(c.key)).map((c) => [c.key, c]));
  const aki = akiOf(waku), akiKey = (a: Aki) => `${a.from}-${a.to}`;
  const cardOfAki = (a: Aki) => (a.next ? a.next.moto ?? a.next.id : null);
  const ask = (a: Aki, where: string) => {
    const k = akiKey(a);
    return (
      <div className="mt-aki" key={k} role="group" aria-label={`${rangeName(a)}。${BYOUIN.aida}`}>
        <p className="mt-aki-q"><b>{rangeName(a)}</b>{BYOUIN.aida}</p>
        <div className="mt-pair">
          <button type="button" className="mt-choice" onClick={() => { set(umeru(waku, a)); setIreta(where); }}>行っていない</button>
          <button type="button" className="mt-choice" aria-pressed={kayotta.includes(k)} onClick={() => setKayotta((v) => (v.includes(k) ? v : [...v, k]))}>行っていた</button>
        </div>
        {kayotta.includes(k) && <p className="mt-calm" role="status">{BYOUIN.kayotta}</p>}
      </div>
    );
  };
  const put = (where: string) => ireta === where && <p className="mt-note-box mt-ireta" role="status"><Tick /><span>{BYOUIN.ireta}</span></p>;
  const tail = aki.filter((a) => a.next === null || !byKey.has(cardOfAki(a)!));
  const showList = waku.length > 1 || known(waku[0]?.from ?? "") || !!waku[0]?.text.trim();
  let n = 0;

  /* 下の一覧は、押したボタンの色が変わったあとに描き直す(2026-12-28。遅いスマホで、押したあとの待ちを短くするため。下の Atode)。中身は、いつも最後の答えに追いつく */
  const list = showList ? (
    <section className="mt-ichiran" aria-labelledby="mt-ichiran-h">
      <h3 id="mt-ichiran-h">{BYOUIN.ichiran}</h3>
      <p className="mt-calm">{BYOUIN.ichiranNote}</p>
      <Fold className="mt-example" title="例を見る" note="2015年4月〜2017年3月　A病院に通院。会社勤め、など">
        <ul>
          <li>2015年4月〜2017年3月　A病院に通院。会社勤め</li>
          <li>2017年4月〜2019年12月　通院を中断。退職して実家</li>
          <li>2020年1月〜現在　B病院に通院。就労支援に通う</li>
        </ul>
      </Fold>
      <ol className="mt-periods">
        {waku.map((w, i) => {
          const single = (byKey.get(w.moto ?? w.id)?.items.length ?? 0) === 1, editing = open.includes(w.id), long = nagasa(w);
          return (
            <li key={w.id}>
              <span className="mt-line" aria-hidden="true"><b>{i + 1}</b></span>
              <div className="mt-period" role="group" aria-label={`期間 ${i + 1}`}>
                <p className="mt-kikan">{rangeName(w)}{long && <small>（{long}）</small>}</p>
                <p className="mt-basho">{bashoName(w)}</p>
                {w.text.trim() && <p className="mt-kaita">書いた文：{w.text.replace(/\s+/g, " ")}</p>}
                {shiraseOf(waku, i, state.hatsubyou).map((x) => <p key={x.text} className={x.strong ? "mt-warn" : "mt-calm"} role={x.strong ? "status" : undefined}>{x.text}</p>)}
                {editing && !single && <Months i={i} last={i} w={w} labels={["いつから", "いつまで", "現在"]} onChange={({ from, to, now }) => set(editMonth(waku, w.id, { from, to, now }))} />}
                {cannot?.id === w.id && <p className="mt-calm" role="status">{cannot.text}</p>}
                <p className="mt-links">
                  <button type="button" className="mt-link" onClick={() => split(w, i)}>この期間を2つに分ける</button>
                  {/* 分けていない病院の月は、上のカードで直す */}
                  {!single && <button type="button" className="mt-link" aria-expanded={editing} onClick={() => setOpen((o) => (o.includes(w.id) ? o.filter((x) => x !== w.id) : [...o, w.id]))}>月を直す</button>}
                  {!single && waku.length > 1 && <button type="button" className="mt-link is-muted" aria-label={`期間 ${i + 1}を削除`} onClick={() => removeRow(w, i)}>削除</button>}
                </p>
                {undo && back(undo.text, `row-${w.id}`)}
              </div>
            </li>
          );
        })}
      </ol>
      <p className="mt-calm">6つ目からは続紙に載ります。</p>
    </section>
  ) : null;

  return (
    <>
      <Title>かかった病院を、<wbr />古い順に<wbr />入れてください</Title>
      <p className="mt-lead">{BYOUIN.lead}</p>
      <div className="mt-cards">
        <Question i={1} title={BYOUIN.mae} choices={["あった", "なかった"]} selected={maeWaku ? 0 : state.mae === false ? 1 : -1} choose={(k) => chooseMae(k === 0)}>
          {maeWaku && (
            <>
              <Field lp={`p:${waku.indexOf(maeWaku)}:from`} label={BYOUIN.kara}><input type="month" value={maeWaku.from} onChange={(e) => editKara(e.target.value)} /></Field>
              {maeWaku.from && maeWaku.to && maeWaku.to < maeWaku.from && <p className="mt-warn" role="status">最初の病院より、あとの月になっています。</p>}
            </>
          )}
          {undo && back(undo.text, "mae")}
        </Question>
        {order.map((key, k) => {
          const c = byKey.get(key);
          if (!c) return undo?.at === key ? <div key={key}>{back(undo.text, key)}</div> : null;
          const name = c.jushin ? `${n += 1}つ目の病院` : "病院に行っていない時期", motion = rise(k + 2, true), at = waku.indexOf(c.first), gaps = aki.filter((a) => cardOfAki(a) === key);
          return (
            <div key={key} role="group" aria-label={name} className={`mt-card mt-byouin ${motion.className}`} style={motion.style}>
              <p className="mt-byouin-head"><b>{name}</b>{waku.length > 1 && <button type="button" className="mt-link is-muted" aria-label={`${name}を削除`} onClick={() => removeCard(c)}>削除</button>}</p>
              {c.jushin && <Field lp={`p:${at}:hospital`} label="病院の名前"><input value={c.first.kikan} placeholder="例：A病院" onChange={(e) => set(editCard(waku, c, { kikan: e.target.value }))} /></Field>}
              <Months i={at} last={waku.indexOf(c.last)} w={{ from: c.first.from, to: c.last.to, toFumei: c.last.toFumei }} labels={c.jushin ? ["通いはじめた月", "通い終えた月", "いまも通っている"] : ["いつから", "いつまで", "いまも続いている"]} onChange={(e) => set(editCard(waku, c, e))} />
              {gaps.map((a) => ask(a, key))}
              {put(key)}
            </div>
          );
        })}
      </div>
      <div className="mt-tasu">
        <button type="button" className="kz-button kz-button-outline" onClick={() => add(newByouin())}>{BYOUIN.tasu}</button>
        <button type="button" className="kz-button kz-button-outline" onClick={() => add(newYasumi())}>{BYOUIN.yasumi}</button>
      </div>
      {tail.length > 0 && <div className="mt-card mt-aki-tail">{tail.map((a) => ask(a, "tail"))}</div>}
      {put("tail")}

      {/* 一覧の中で月を直している間は、待たせない(打っている欄が前の値に戻ってしまうため) */}
      <Atode now={open.length > 0}>{list}</Atode>
    </>
  );
}
