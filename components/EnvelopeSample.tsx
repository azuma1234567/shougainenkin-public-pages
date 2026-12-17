/* 角形2号封筒の書き方の見本(表と裏)。画像を使わず、HTML と CSS だけで描く。
   原稿の [封筒の見本] の行に入る(components/MarkdownArticle.tsx)。
   図の中身は、原稿の側ですぐ下に文字の箇条書きでも書く。読み上げではそちらを読むので、図は aria-hidden にする。
   書き方を変えるときは、原稿の表・手順・FAQ(宛名は「◯◯年金事務所 御中」、表に「障害年金請求書類在中」)とそろえること。 */
export default function EnvelopeSample() {
  return (
    <div className="envelope-sample" aria-hidden="true" data-yougo-skip>
      <div className="envelope-side">
        <p className="envelope-label">表</p>
        <div className="envelope-paper">
          <p className="envelope-zip">〒◯◯◯-◯◯◯◯</p>
          <p className="envelope-address">◯◯県◯◯市◯◯</p>
          <p className="envelope-name">◯◯年金事務所 御中</p>
          <p className="envelope-stamp">障害年金請求書類在中</p>
        </div>
      </div>
      <div className="envelope-side">
        <p className="envelope-label">裏</p>
        <div className="envelope-paper envelope-back">
          <div className="envelope-sender">
            <p className="envelope-zip">〒◯◯◯-◯◯◯◯</p>
            <p className="envelope-address">◯◯市◯◯町◯-◯</p>
            <p className="envelope-name">◯◯ ◯◯</p>
          </div>
        </div>
      </div>
    </div>
  );
}
