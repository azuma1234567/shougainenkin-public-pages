import Link from "next/link";

/* 障害年金の記事(コラム・病気別などのハブ・よくある誤解・はじめての方へ・申請の流れ)の足元に置く、
   セルフチェックへの小さな枠(2026-12-18 サイト刷新)。言葉は design/site-2026-12/Nenkin.html の #bridge のまま。 */
export default function CheckFootBox() {
  return (
    <aside className="check-foot" aria-label="いまの状態を、数字に落とし込む" data-yougo-skip="">
      <div>
        <p className="check-foot-title">いまの状態を、数字に落とし込む</p>
        <p className="check-foot-text">通院中の方も使えます。結果は、診察で今の状態を伝える材料になります。</p>
      </div>
      <Link href="/check">セルフチェックをする</Link>
    </aside>
  );
}
