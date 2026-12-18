import Link from "next/link";

export default function NotFound() {
  return (
    <div className="not-found">
      <h1>ページが見つかりません</h1>
      <p>
        お探しのページは、移動または削除された可能性があります。
        お手数ですが、トップページからご覧ください。
      </p>
      <p>
        <Link href="/">トップページへ戻る</Link> ・{" "}
        <Link href="/shougainenkin">障害年金申請サポートへ</Link> ・{" "}
        <Link href="/columns">コラム一覧を見る</Link>
      </p>
    </div>
  );
}
