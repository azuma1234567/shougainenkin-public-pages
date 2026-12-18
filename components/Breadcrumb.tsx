import Link from "next/link";
import { NENKIN_ROOT } from "@/lib/entrance";

// 記事ページ上部のパンくず(障害年金 > コラム > 記事名)。先頭は障害年金の入口(/shougainenkin)。
// 障害年金の記事ではないページ(森田療法)は、root でトップを渡す。
// parents には、公開済みの柱ページだけを差し込む(lib/columns.ts の
// columnBreadcrumbParents)。未公開のページは渡ってこないので、
// アクセスできないリンクが出ることはない。
export default function Breadcrumb({
  current,
  parents = [],
  showColumns = true,
  root = NENKIN_ROOT,
}: {
  current: string;
  parents?: { name: string; path: string }[];
  /* ハブ経由のパンくずでは「コラム」を挟まない(障害年金 > ハブ > 記事の3階層)。 */
  showColumns?: boolean;
  root?: { name: string; path: string };
}) {
  return (
    <nav className="breadcrumb" aria-label="パンくずリスト">
      <ol>
        <li>
          <Link href={root.path}>{root.name}</Link>
        </li>
        {showColumns && (
        <li>
          <Link href="/columns">コラム</Link>
        </li>
        )}
        {parents.map((parent) => (
          <li key={parent.path}>
            <Link href={parent.path}>{parent.name}</Link>
          </li>
        ))}
        <li aria-current="page">{current}</li>
      </ol>
    </nav>
  );
}
