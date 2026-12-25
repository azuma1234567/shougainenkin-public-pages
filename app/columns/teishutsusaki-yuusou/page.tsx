import type { Metadata } from "next";
import articleSource, { lead } from "@/content/columns/teishutsusaki-yuusou";
import { columnMetadata, getColumn } from "@/lib/columns";
import { Items } from "@/components/tsuin/Parts";
import { Alert, Body, CcPage, Checks, Faq, Figure, First, Head, Kuwashiku, NextRead, pick, Related, Sources, SourceFold, Steps, Svg, Toc, ToolLink, Updated } from "@/components/column-compact/Parts";
import CopyBox from "@/components/column-compact/CopyBox";
import Pick from "@/components/column-compact/Pick";
import NayamiIriguchi from "@/components/NayamiIriguchi";
import { ENVELOPE_BACK, ENVELOPE_FRONT } from "@/components/column-compact/figures";

/* 書類を年金事務所へ郵送する(デザイン: docs/columns-compact-2026-12-24/design/teishutsusaki-yuusou.dc.html)。
   画面の文はデザインのまま。よくある質問・出典・折りたたんだ節は、原稿(content/columns)の文のまま。 */
const SLUG = "teishutsusaki-yuusou";
const column = { ...getColumn(SLUG), lead };
export const metadata: Metadata = columnMetadata(column);

const RELATED = ["hitsuyou-shorui-seishin", "nenkin-jimusho-soudan", "shinsei-kikan"];
const REFERENCES = [
  { label: "日本年金機構「障害年金を請求する方の手続き」", href: "https://www.nenkin.go.jp/service/jukyu/tetsuduki/shougai/seikyu/index.html" },
  { label: "日本年金機構「全国の相談・手続き窓口」", href: "https://www.nenkin.go.jp/section/soudan/" },
];

/* 送付状の文。「文をコピー」は、これだけをコピーする */
const LETTER = [
  "令和◯年◯月◯日",
  "◯◯年金事務所 御中",
  "〒◯◯◯-◯◯◯◯ ◯◯県◯◯市◯◯町◯-◯-◯\n氏名 ◯◯ ◯◯\n基礎年金番号 ◯◯◯◯-◯◯◯◯◯◯\n電話 ◯◯◯-◯◯◯◯-◯◯◯◯",
  "障害基礎年金の裁定請求書類の送付について",
  "障害基礎年金(事後重症請求)の請求書類を同封いたしますので、ご査収のほどよろしくお願いいたします。不足や不備がございましたら、上記までご連絡いただけますと幸いです。",
  "【同封書類】\n1. 年金請求書 1部\n2. 診断書(精神の障害用) 1通\n3. 受診状況等証明書 1通\n4. 病歴・就労状況等申立書 3枚\n5. 年金手帳の写し 1枚\n6. 預金通帳の写し 1枚\n7. マイナンバーカードの写し 1枚",
  "以上",
];
const LETTER_CLASS = ["is-right", undefined, "is-right", "is-title", undefined, undefined, "is-right"];
const lines = (text: string) => text.split("\n").flatMap((line, i) => (i ? [<br key={i} />, line] : [line]));

const Out = ({ to, text }: { to: string; text: string }) => (
  <div className="cc-out"><p className="ts-label">出す先</p><p className="ts-sf">{to}</p><p>{text}</p></div>
);

export default function Page() {
  return (
    <CcPage column={column} source={articleSource} references={REFERENCES}>
      <Head column={column} lead="診断書も申立書もそろった。あとは出すだけ、というところで手が止まる人のためのページです。" />
      <First text="郵送で出せます。宛名は「◯◯年金事務所 御中」。郵送だからといって、審査で不利にはなりません。" />
      <Toc items={[
        { id: "fuutou", text: "封筒の書き方" },
        { id: "okuru", text: "送り方 5つの手順" },
        { id: "soufu", text: "送付状の見本" },
        { id: "saki", text: "どこに出すか" },
        { id: "kakunin", text: "出す前に確かめる5つ" },
        { id: "ato", text: "出したあと" },
        { id: "faq", text: "よくある質問" },
      ]} />
      <Body>
        <h2 id="fuutou">封筒の書き方</h2>
        <Figure caption="封筒の書き方（角形2号）">
          <div className="cc-two">
            <div><Svg html={ENVELOPE_FRONT} /><span>表</span></div>
            <div><Svg html={ENVELOPE_BACK} /><span>裏</span></div>
          </div>
          <ul>
            <li>宛名は「◯◯年金事務所 御中」。担当の課の名前は要りません</li>
            <li>左下に、赤い字で「障害年金請求書類在中」</li>
            <li>A4が折らずに入る、角形2号の封筒を使います</li>
          </ul>
        </Figure>

        <Kuwashiku slug={SLUG} text={pick(articleSource, "先に答え: 郵送で出せます", { only: ["障害年金の請求書類は、郵送で提出できます", "送り先は、年金事務所です", "一つだけ、別の紙と間違えないでください"] })} />

        <NayamiIriguchi slug={SLUG} />

        <h2 id="okuru">送り方 5つの手順</h2>
        <Steps items={[
          { title: "全部コピーする", text: "郵送は原本が手元から離れます。診断書・申立書・受診状況等証明書は、全ページを。" },
          { title: "簡易書留かレターパックプラスで送る", text: "普通郵便でも届きますが、追跡ができません。診断書は取り直しに文書料と日数がかかります。" },
          { title: "折らずに送る", text: "角形2号の封筒に、クリアファイルごと入れます。" },
          { title: "送付状を1枚つける", text: "必須ではありませんが、中身の一覧があると確認が早くなります。" },
          { title: "日中つながる電話番号を書く", text: "審査中の問い合わせは、電話で来ることが多いです。" },
        ]} />
        <Alert title="月末が近い人へ">事後重症請求は、受け付けられた月の翌月分から年金が始まります。到着が翌月にずれると、1か月分が変わります。月末まで数日なら、窓口へ持ち込むか、早めに送ってください。</Alert>
        <Kuwashiku slug={SLUG} text={pick(articleSource, "郵送で出すときの5つの手順")} />

        <h2 id="soufu">送付状の見本</h2>
        <CopyBox title="送付状の見本" copy={LETTER.join("\n\n")}>
          {LETTER.map((text, i) => <p key={i} className={LETTER_CLASS[i]}>{lines(text)}</p>)}
        </CopyBox>
        <ToolLink href="/dougu/shorui" title="同封する書類を、自分の場合で出す" note="何をそろえればいい？" />
        <Kuwashiku slug={SLUG} text={pick(articleSource, "送付状の見本", { only: ["そのまま写して使えます", "書くときに気をつけることは3つです"] })} />

        <h2 id="saki">どこに出すか</h2>
        <p>出す先は、はじめて病院にかかった日（初診日）に、どの年金に入っていたかで決まります。</p>
        <Pick label="初診日のとき、どれでしたか" options={[
          { label: "自営業・学生・無職など", panel: <Out to="市区町村の窓口、または年金事務所" text="国民年金の期間です。請求するのは障害基礎年金。市区町村へ郵送したいときは、受け付けているかを先に電話で確かめてください。" /> },
          { label: "会社員", panel: <Out to="年金事務所" text="厚生年金の期間です。請求するのは障害厚生年金。市区町村の窓口では受け付けません。" /> },
          { label: "20歳より前", panel: <Out to="市区町村の窓口、または年金事務所" text="20歳前の傷病による障害基礎年金です。" /> },
          { label: "公務員・私学の教職員", panel: <Out to="その共済組合" text="年金事務所ではありません。ここを間違えると、手続きがやり直しになります。" /> },
        ]} />
        <p>迷ったら、年金事務所へ。加入の記録を見ながら判断してもらえます。</p>
        <ToolLink href="/dougu/madoguchi" title="管轄の年金事務所を、住所から出す" note="どこに出せばいい？" />
        <Kuwashiku slug={SLUG} text={pick(articleSource, "提出先は「初診日の年金制度」で決まる")} />

        <h2 id="kakunin">出す前に確かめる5つ</h2>
        <Checks items={[
          { title: "コピーを取ったか", text: "とくに診断書。封をされて渡されても、開けて中身を確かめて構いません。" },
          { title: "診断書の日付が古くなっていないか", text: "請求日以前3か月以内のものが必要です。" },
          { title: "添付書類の期限が切れていないか", text: "戸籍謄本や住民票は、おおむね6か月以内のもの。" },
          { title: "記入漏れがないか", text: "振込先、配偶者・子の欄、ほかの制度からの給付の欄。" },
          { title: "診断書と申立書が食い違っていないか", text: "提出は取り消せません。一度通して読んでから封をします。" },
        ]} />
        <Kuwashiku slug={SLUG} text={pick(articleSource, "出す前に確かめる5つ")} />

        <h2 id="ato">出したあと</h2>
        <Items list={[
          { title: "結果が届くまで、約3か月", text: "途中経過の連絡は、基本的にありません。", link: { href: "/columns/shinsei-kikan", label: "申請から結果までの期間" } },
          { title: "問い合わせが来たら、控えを見て答える", text: "不支給のサインではありません。分からないことは「分からない」で構いません。" },
        ]} />
        <Kuwashiku slug={SLUG} text={pick(articleSource, "出したあと")} />

        {/* デザインに無い原稿の節。見出しも文も原稿のまま、閉じて置く(目次には入れない) */}
        <div className="cc-hfolds">
          <SourceFold source={articleSource} heading="窓口で出すとき" slug={SLUG} />
        </div>

        <h2 id="faq">よくある質問</h2>
        <Faq
          source={articleSource}
          first={["郵送で提出しても審査で不利に", "簡易書留でないとだめ", "市役所に郵送しても", "更新の診断書(障害状態確認届)も", "用紙は、どこでもらえますか", "家族が代わりに提出に"]}
          moreLabel={(n) => `ほかの質問を${n}つ見る`}
        />
      </Body>
      <NextRead label="出したあとに読む" title="申請から結果までの期間" href="/columns/shinsei-kikan" button="結果はいつ届く？" />
      <Related column={column} relatedSlugs={RELATED} nextSlug="shinsei-kikan" />
      <Sources source={articleSource} slug={SLUG} references={REFERENCES} />
      <Updated column={column} note="一般的な情報です。提出先や必要書類は、提出先の年金事務所・市区町村の窓口で確かめてください。" />
    </CcPage>
  );
}
