import type { Metadata } from "next";
import Link from "next/link";
import { NENKIN_REFERENCES } from "@/components/ColumnFooter";
import articleSource, { lead } from "@/content/columns/moushitatesho-a4-insatsu";
import { columnMetadata, getColumn } from "@/lib/columns";
import { Items } from "@/components/tsuin/Parts";
import { Body, CcPage, Faq, Figure, First, Head, Kuwashiku, NextRead, pick, Prose, Related, Pair, sectionOf, Sources, SourceFold, Steps, Svg, Toc, ToolLink, Updated } from "@/components/column-compact/Parts";
import Pick from "@/components/column-compact/Pick";
import { A3_A4 } from "@/components/column-compact/figures";

/* 申立書をA4で印刷する(デザイン: docs/columns-compact-2026-12-24/design/moushitatesho-a4-insatsu.dc.html)。
   画面の文はデザインのまま。よくある質問・出典・折りたたんだ節は、原稿(content/columns)の文のまま。 */
const SLUG = "moushitatesho-a4-insatsu";
const column = { ...getColumn(SLUG), lead };
export const metadata: Metadata = columnMetadata(column);

const RELATED = ["moushitatesho-kikan-kugiri", "moushitatesho-mijushin-kikan", "moushitatesho-kakikata", "shindansho-kakunin", "shoshinbi-wakaranai"];
const REFERENCES = [NENKIN_REFERENCES.moushitatesho, NENKIN_REFERENCES.seido];

export default function Page() {
  return (
    <CcPage column={column} source={articleSource} references={REFERENCES}>
      <Head column={column} lead="年金事務所でもらった申立書は、広げるとA3。家のプリンターはA4まで。手書きで何度も書き直して、消耗する人が多い書類です。" />
      <First text="A4で2枚に分けて刷ったもので出せます。手書きにこだわる必要もありません。" />
      <Figure caption="原本はA3。A4なら2枚に分けて刷る"><Svg html={A3_A4} /></Figure>
      <Items list={[{
        title: "紙に書かずに、入力して刷りたい方へ。",
        text: "申立書の道具を使うと、スマホやパソコンで入力して、様式のまま印刷できます。エクセルは要りません。無料で、入力した内容は送信されません。",
        link: { href: "/dougu/moushitatesho", label: "申立書をスマホ・パソコンで入力して印刷する", place: "a4_top" },
      }]} />
      <Toc items={[
        { id: "suru", text: "刷り方を選ぶ" },
        { id: "futatsu", text: "刷る前に見るのは2つだけ" },
        { id: "kaku", text: "手書き・パソコン・スマホ、どれで書くか" },
        { id: "conv", text: "コンビニの料金と期限" },
        { id: "kireta", text: "欄が切れた・ずれたとき" },
        { id: "naraberu", text: "診断書と、並べて読む" },
        { id: "copy", text: "出す前に、全部コピーする" },
        { id: "faq", text: "よくある質問" },
      ]} />
      <Body>
        <h2 id="suru">刷り方を選ぶ</h2>
        <Pick cols={3} options={[
          { label: "自宅で", panel: <Steps items={[
            { title: "様式のPDFを保存する", text: "日本年金機構の「病歴・就労状況等申立書を提出するとき」のページから。続紙も一緒に。" },
            { title: "用紙サイズをA4にする", text: "PDFを開いて、印刷の設定で選びます。" },
            { title: "倍率100%で、2枚に分ける", text: "「用紙に合わせる」はオフ。「ポスター印刷」「分割印刷」などの機能で、A3を2枚に分けます。" },
            { title: "まず1枚だけ刷る", text: "端の記入欄と項目名が切れていないかを見ます。" },
            { title: "必要な枚数を刷る", text: "大丈夫なら、残りを刷ります。" },
          ]} /> },
          { label: "コンビニで", panel: <Steps items={[
            { title: "様式のPDFを保存する", text: "スマホかパソコンに保存します。" },
            { title: "ネットプリントに登録する", text: "予約番号かQRコードを受け取ります。" },
            { title: "店のコピー機で刷る", text: "用紙サイズ（A3かA4）と、倍率100%を指定します。" },
            { title: "その場で見る", text: "切れていないかを確かめます。" },
          ]} /> },
          { label: "スマホだけで", panel: <><Steps items={[
            { title: "様式のPDFを保存する", text: "「ファイル」アプリやダウンロード先に入ります。" },
            { title: "刷る場所を決める", text: "コンビニなら上の手順。無線対応のプリンターなら、共有メニューから。" },
            { title: "設定を2つ確かめて刷る", text: "用紙サイズと、拡大・縮小です。" },
          ]} /><div className="cc-ato"><p>入力から始めるなら、申立書の道具が使えます。スマホで入力して、そのまま印刷用のPDFにできます。</p><Link href="/dougu/moushitatesho" data-tool-place="a4_sumaho">スマホで入力する</Link></div></> },
        ]} />
        <Kuwashiku slug={SLUG} text={pick(articleSource, "まず手順。3つの刷り方", { until: "### 刷る前に見るのは2つだけ", omit: ["入力から始めるなら、申立書の道具が使えます"] })} />

        <h2 id="futatsu">刷る前に見るのは2つだけ</h2>
        <Pair items={[
          { title: "用紙サイズ", text: "セットした紙（A4かA3か）と同じになっているか" },
          { title: "倍率100%", text: "「用紙に合わせる」がオフになっているか" },
        ]} />
        <Kuwashiku slug={SLUG} text={pick(articleSource, "まず手順。3つの刷り方", { only: ["この2つがずれると", "迷ったら、提出先の年金事務所に電話です"] })} />

        <h2 id="kaku">手書き・パソコン・スマホ、どれで書くか</h2>
        <p>どれで書いても、審査で有利・不利はありません。審査する人は、書類の中身だけを読みます。</p>
        <Items list={[
          { title: "手書き", text: "期間が3つ以下で、経過が短い人なら、負担は小さめです。" },
          { title: "パソコン（エクセル版）", text: "日本年金機構が公式の様式を公開しています。印刷は、PDFに保存してから。",
            link: { href: NENKIN_REFERENCES.moushitatesho.href, label: "日本年金機構のエクセルの様式" },
            more: { text: "エクセルを持っていなくても、申立書の道具なら、パソコンでそのまま入力できます。", link: { href: "/dougu/moushitatesho", label: "パソコンで入力する", place: "a4_dore_pc" } } },
          { title: "スマホやアプリで入力", text: "質問に答える形で書き、様式のまま印刷できます。期間が多い人、転院が多い人に向いています。" },
        ]} />
        <ToolLink href="/dougu/moushitatesho" title="申立書を、入力して印刷する" note="スマホ・パソコンで入力して、様式のまま印刷（無料）" place="a4_dore_card" />
        <Kuwashiku slug={SLUG} text={pick(articleSource, "手書き・パソコン・スマホ、どれで書くか", { omit: ["エクセルを持っていなくても、申立書の道具なら", "→ 申立書を、入力して印刷する"] })} />

        <h2 id="conv">コンビニの料金と期限</h2>
        <div className="ts-card cc-table">
          <table>
            <thead><tr><td /><th scope="col">セブン‐イレブン</th><th scope="col">ファミマ・ローソン</th></tr></thead>
            <tbody>
              <tr><th scope="row">使うもの</th><td>かんたんnetprint（登録不要）</td><td>ネットワークプリント（会員登録・無料）</td></tr>
              <tr><th scope="row">白黒1枚</th><td>20円（A4・A3同額）</td><td>10〜20円（A4・A3同額）</td></tr>
              <tr><th scope="row">期限</th><td>予約日を含めて2日</td><td>1〜30日で設定</td></tr>
            </tbody>
          </table>
        </div>
        <Kuwashiku slug={SLUG} text={pick(articleSource, "コンビニで刷るときの料金と期限")} />

        <h2 id="kireta">欄が切れた・ずれたとき</h2>
        <Steps items={[
          { title: "「用紙に合わせる」がオンになっていないか見る" },
          { title: "余白の設定を見直す", text: "「余白なし」「フチなし」を試します。" },
          { title: "分割の境目を変える", text: "記入欄にかからない位置を探します。" },
          { title: "コンビニでA3の原寸に切り替える" },
          { title: "提出先の年金事務所に相談する", text: "切れた欄を、手書きで書き足すのは避けます。" },
        ]} />
        <Kuwashiku slug={SLUG} text={pick(articleSource, "欄が切れた・ずれたとき")} />

        {/* デザインに無い節(2026-12-25 に原稿へ足した)。見出しも文も原稿のまま */}
        <h2 id="naraberu">診断書と、並べて読む</h2>
        <Prose source={sectionOf(articleSource, "診断書と、並べて読む")} slug={SLUG} />

        <h2 id="copy">出す前に、全部コピーする</h2>
        <Items list={[
          { title: "診断書が封をされていても、開けて確かめていい", text: "障害年金の診断書は、本人が内容を確認して出すものです。" },
          { title: "控えは、数年後の更新で役に立つ", text: "前回何を書いたかを見返せる、唯一の資料です。", link: { href: "/columns/koushin-kakuninhodo", label: "更新の記事" } },
          { title: "紙とデータの両方で残す", text: "コピーを1冊にまとめ、スマホでも全ページを撮っておきます。" },
        ]} />
        <Kuwashiku slug={SLUG} text={pick(articleSource, "出す前に、全部コピーする")} />

        {/* デザインに無い原稿の節。見出しも文も原稿のまま、閉じて置く(目次には入れない) */}
        <div className="cc-hfolds">
          <SourceFold source={articleSource} heading="様式は、日本年金機構の最新版を使う" slug={SLUG} />
          <SourceFold source={articleSource} heading="刷ったあと、書いたあとの確認" slug={SLUG} />
        </div>

        <h2 id="faq">よくある質問</h2>
        <Faq
          source={articleSource}
          first={["A4で印刷した申立書は本当に", "パソコン入力(エクセル様式)だと", "エクセル版に入力して印刷したら", "枠が足りません", "診断書が封をされた状態で"]}
          moreLabel={(n) => `ほかの質問を${n}つ見る`}
        />
      </Body>
      <NextRead label="刷って書いたら" title="書類を年金事務所へ郵送する" href="/columns/teishutsusaki-yuusou" button="宛名と送り方を見る" />
      <Related column={column} relatedSlugs={RELATED} nextSlug="teishutsusaki-yuusou" />
      <Sources source={articleSource} slug={SLUG} references={REFERENCES} />
      <Updated column={column} note="様式の最新版と提出方法は、日本年金機構と提出先の年金事務所で確かめてください。" />
    </CcPage>
  );
}
