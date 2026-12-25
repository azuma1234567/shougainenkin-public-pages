"use client";
/* /dougu/moushitatesho/insatsu。設計書 §8。
   プレビューと印刷は同じ DOM(components/tools/MoushitateshoSheet.tsx)。
   自動縮小はしない(§3-3)。収まらない欄は入力画面で知らせる(§6-3)。
   入力はサーバーへ送らない。fetch/XHR/sendBeacon/WebSocket を書かない。
   iPhone・iPad だけは印刷を通さず、端末の中で PDF を作る(IosPdf。理由は lib/moushitatesho-pdf.ts)。 */
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { useRouter } from "next/navigation";
import Sheet from "@/components/tools/MoushitateshoSheet";
import { rise } from "@/components/kz/Parts";
import "./moushitatesho.css";
import { FONT_SIZES, TEXT_DEFAULT_PT } from "@/data/moushitatesho/layout";
import type { MoushitateshoState } from "@/data/moushitatesho/types";
import { forgetTabOnLeave, hasStoredMoushitatesho, heldInTab, holdInTab, loadMoushitatesho, saveMoushitatesho } from "@/lib/moushitatesho-storage";
import { planSheets } from "@/lib/moushitatesho-sheets";
import { trackMoushitate } from "@/lib/moushitatesho-track";
import Kakunin from "@/components/Kakunin";

type Format = "a4" | "a3";

/* iPhone・iPad。中身はどのブラウザでも Safari と同じなので、Chrome も含む。iPad は Mac を名乗るので指の数で見分ける。 */
const isIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

export default function MoushitateshoPrint() {
  const router = useRouter();
  const [state, setState] = useState<MoushitateshoState | null>(null);
  const [gone, setGone] = useState(false);
  const [format, setFormat] = useState<Format>("a4");
  /* 紙に入りきらなかった欄。入力画面だけでなく、印刷の直前にも見せる(指示書2 §2)。 */
  const [tooLong, setTooLong] = useState<string[]>([]);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const value = heldInTab() ?? loadMoushitatesho();
    if (!value) { setGone(true); router.replace("/dougu/moushitatesho"); }
    else {
      setState({ ...value, moushitateDate: value.moushitateDate || new Date().toISOString().slice(0, 10) });
      trackMoushitate("moushitate_insatsu", { shurui: "page" });     // 送るのは、開いたことだけ
    }
    return forgetTabOnLeave;
  }, [router]);

  useLayoutEffect(() => {
    let live = true;
    const measure = () => {
      if (!live) return;
      const names = new Set<string>();
      document.querySelectorAll<HTMLElement>('.mt-slot-text').forEach((el) => {
        if (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) {
          names.add(el.dataset.field || "(名前のない欄)");
        }
      });
      /* 中身が同じなら state を触らない(毎レンダリング走るので、置き換えると無限ループになる) */
      const next = [...names];
      setTooLong((prev) => (prev.length === next.length && prev.every((v, i) => v === next[i]) ? prev : next));
    };
    (document.fonts?.ready ?? Promise.resolve()).then(measure);
    measure();
    return () => { live = false; };
  });

  if (gone) return <p>入力画面へ戻ります…</p>;

  /* 下書きを読む前(state が null)も、上の説明と選ぶ所は出しておく。紙と押すボタンは、読んでから */
  const plan = planSheets(state?.waku ?? []);
  const ios = !!state && isIos();     // state はブラウザでしか入らないので、isIos はサーバーでは動かない
  const setFont = (pt: (typeof FONT_SIZES)[number]) => {
    if (!state) return;
    const next = { ...state, fontPt: pt };
    setState(next);
    /* 「この端末に残さない」を選んだ人は、端末に下書きが無い。そのときは、ここでも保存しない */
    if (hasStoredMoushitatesho()) saveMoushitatesho(next);
    holdInTab(next);
  };
  const missing = !state ? [] : [
    !state.seikyuusha.name && "氏名", !state.seikyuusha.address && "現住所", !state.seikyuusha.tel && "電話番号",
  ].filter(Boolean) as string[];

  const sheets = !state ? [] : [
    <Sheet key="mf" kind="main-front" state={state} no={1} total={plan.total} />,
    <Sheet key="mb" kind="main-back" state={state} no={1} total={plan.total} />,
    ...plan.conts.flatMap((c) => [
      <Sheet key={`cf${c.index}`} kind="cont-front" state={state} cont={c} no={c.index + 1} total={plan.total} />,
      /* 裏が空の続紙は裏を印刷しない(§7-1) */
      ...(c.back.length ? [<Sheet key={`cb${c.index}`} kind="cont-back" state={state} cont={c} no={c.index + 1} total={plan.total} />] : []),
    ]),
  ];

  return (
    <div className={`mt-print mt-format-${format}`}>
      <Kakunin />
      {/* 紙(.mt-preview-stage)の外。ここは印刷に出ない */}
      <section className="no-print kz kz-narrow mt-print-controls" data-yougo-skip>
        <div className="kz-box">
          <Link className="mt-link" href="/dougu/moushitatesho">入力に戻る</Link>
          <h1 className={`mt-title ${rise(0, true).className}`}>印刷プレビュー</h1>
          <p className="mt-lead">
            元号は○で囲み、年月日は数字で入ります。<br />
            記入していない欄は空欄のままです。
          </p>
          <Pick legend="用紙" name="mt-paper" value={format} set={setFormat} options={[["a4", "A4分割（家庭用プリンター）"], ["a3", "A3原寸"]]} />
          <Pick legend="文字の大きさ" name="mt-font" value={state?.fontPt ?? TEXT_DEFAULT_PT} set={setFont} options={[[10.5, "標準（10.5pt）"], [9, "小さめ（9pt）"]]} />
          <div className="mt-print-note">
            <p><strong>A3は倍率100%（等倍）</strong>にし、「用紙に合わせる」は選ばないでください。</p>
            <p>A4分割で提出できるかは、提出前に年金事務所へご確認ください。</p>
            {!ios && <p>Chrome／Edgeは「その他の設定」、Safariは印刷設定で「ヘッダーとフッター」をオフにしてください。</p>}
            <p className={state ? undefined : "is-wait"}>この紙は本紙1枚{plan.conts.length > 0 && `と続紙${plan.conts.length}枚`}です。{plan.total >= 2 ? `No. は 1 ― ${plan.total}枚中 から順に入ります。` : "1枚だけなので No. と枚中は空欄のままです（記載要領のとおり）。"}</p>
          </div>
          {tooLong.length > 0 && (
            <p className="mt-warn">
              紙に入りきらなかった欄があります。{tooLong.join("・")}。入りきらない分は印刷されません。
              <Link href="/dougu/moushitatesho">入力に戻って</Link>期間を分けるか、上の「文字の大きさ」を小さめ（9pt）にしてください。
            </p>
          )}
          {missing.length > 0 && (
            <p className="mt-print-missing">請求者の{missing.join("・")}が未記入です。様式としては書いておく欄です（印刷は止めません）。</p>
          )}
          {state?.seikyuuType === null && (
            <p className="mt-print-missing">認定日頃も書くかを決めていません。いまの状態だけで印刷します。</p>
          )}
          {ios
            ? <IosPdf key={`${format}-${state?.fontPt}`} stage={stageRef} format={format} />
            : <button type="button" className={`kz-button mt-print-go${state ? "" : " is-wait"}`} onClick={() => window.print()}>印刷画面を開く</button>}
        </div>
      </section>

      <div className={state ? "mt-preview-stage" : "mt-preview-stage is-wait"} ref={stageRef}>
        {format === "a3" ? sheets : sheets.map((s, i) => <A4Split key={i}>{s}</A4Split>)}
      </div>
    </div>
  );
}

/* 用紙・文字の大きさのボタン(高さ56・選ぶと緑) */
function Pick<T extends string | number>({ legend, name, value, set, options }: { legend: string; name: string; value: T; set: (v: T) => void; options: readonly (readonly [T, string])[] }) {
  return (
    <fieldset>
      <legend>{legend}</legend>
      <div className="mt-choices">
        {options.map(([v, label]) => (
          <label key={v} className={v === value ? "is-on" : undefined}>
            <input type="radio" name={name} checked={v === value} onChange={() => set(v)} />
            <span className="mt-choice">{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/* iPhone・iPad 用。紙の設定を変えたら key が変わって最初からになるので、古い PDF を渡すことはない。
   作るのと渡すのを分けているのは、共有の画面は指で押した直後にしか開けないため。 */
function IosPdf({ stage, format }: { stage: RefObject<HTMLDivElement | null>; format: Format }) {
  const [status, setStatus] = useState<"idle" | "working" | "failed">("idle");
  const [pdf, setPdf] = useState<{ file: File; url: string } | null>(null);
  useEffect(() => () => { if (pdf) URL.revokeObjectURL(pdf.url); }, [pdf]);

  const make = async () => {
    if (!stage.current) return;
    setStatus("working");
    try {
      const { buildMoushitateshoPdf } = await import("@/lib/moushitatesho-pdf");
      const blob = await buildMoushitateshoPdf(stage.current);
      const file = new File([blob], `病歴・就労状況等申立書_${format === "a3" ? "A3" : "A4分割"}.pdf`, { type: "application/pdf" });
      setPdf({ file, url: URL.createObjectURL(file) });
      setStatus("idle");
      trackMoushitate("moushitate_insatsu", { shurui: "pdf" });
    } catch { setStatus("failed"); }
  };
  const canShare = !!pdf && !!navigator.canShare?.({ files: [pdf.file] });
  const save = async () => {
    if (!pdf) return;
    /* 共有の画面は、閉じただけでも例外になる。PDF は残っているので、もう一度押せばよい */
    if (canShare) { await navigator.share({ files: [pdf.file] }).catch(() => {}); return; }
    const a = document.createElement("a");     // 共有が使えないアプリ内のブラウザなど。ふつうのダウンロードにする
    a.href = pdf.url; a.download = pdf.file.name; a.click();
  };

  if (!pdf) {
    return (
      <>
        <button type="button" className="kz-button mt-print-go" onClick={make} disabled={status === "working"}>
          {status === "working" ? "PDFをつくっています…" : "PDFをつくる"}
        </button>
        {status === "failed" && <p className="mt-warn" role="alert">PDFをつくれませんでした。ページを読み込み直して、もう一度押してください。</p>}
      </>
    );
  }
  return (
    <div className="mt-print-note" role="status">
      <p><strong>PDFができました。</strong>この端末の中で作ったもので、どこにも送っていません。</p>
      {canShare && <p>下のボタンを押して「“ファイル”に保存」を選ぶと、PDFとして残ります。</p>}
      <button type="button" className="kz-button mt-print-go" onClick={save}>PDFを保存する</button>
    </div>
  );
}

/* A4分割。A3の紙を上下half に割って2枚のA4に載せる(現行どおり)。 */
function A4Split({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="mt-a4-half mt-half-top"><div>{children}</div></div>
      <div className="mt-a4-half mt-half-bottom"><div>{children}</div></div>
    </>
  );
}
