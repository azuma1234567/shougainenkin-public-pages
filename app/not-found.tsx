import Link from "next/link";
import { StepCard } from "@/components/kz/Parts";

/* 404。文は下書き(design/site-2026-12/NotFound.html)のまま */
export default function NotFound() {
  return (
    <div className="kz kz-narrow not-found">
      <div className="kz-box kz-entry">
        <h1 className="kz-rise kz-now">ページが見つかりません</h1>
        <p>お探しのページは、移動または削除された可能性があります。</p>
        <div className="kz-stack">
          <StepCard n={1} href="/check" feel="「いまの状態を知りたい」" title="セルフチェックをする" text="ストレス・うつ・不安を、数分で測れます。" go="はじめる" i={1} now />
          <StepCard n={2} href="/soudan" feel="「だれかに相談したい」" title="相談する・受診する" text="無料で相談できる場所をまとめています。" go="相談先を見る" i={2} now />
          <StepCard n={3} href="/shougainenkin" feel="「障害年金のことを調べたい」" title="障害年金申請サポートへ" text="申請の流れと、コラムの一覧があります。" go="見る" i={3} now />
        </div>
        <p className="nf-top"><Link href="/">トップページへ戻る</Link></p>
      </div>
    </div>
  );
}
