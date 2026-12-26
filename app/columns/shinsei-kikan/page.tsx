import type { Metadata } from "next";
import articleSource, { lead } from "@/content/columns/shinsei-kikan";
import { columnMetadata, getColumn } from "@/lib/columns";
import { Items } from "@/components/tsuin/Parts";
import { Body, CcPage, Faq, Figure, First, Head, Jump, Kuwashiku, NextRead, pick, Prose, Related, Sources, SourceFold, Steps, Toc, ToolLink, Updated } from "@/components/column-compact/Parts";
import DayCount from "@/components/column-compact/DayCount";

/* 申請の結果はいつ届く(デザイン: docs/columns-compact-2026-12-24/design/shinsei-kikan.dc.html)。
   画面の文はデザインのまま。よくある質問・出典・折りたたんだ節は、原稿(content/columns)の文のまま。 */
const SLUG = "shinsei-kikan";
const column = { ...getColumn(SLUG), lead };
export const metadata: Metadata = columnMetadata(column);

const RELATED = ["jukyuugo-tetsuduki", "fushikyuu-shinsa-seikyu", "koushin-kakuninhodo", "shoubyou-teatekin", "shinsa-shikumi-nintei-i"];
const REFERENCES = [
  { label: "日本年金機構「障害年金を請求する方の手続き」", href: "https://www.nenkin.go.jp/service/jukyu/tetsuduki/shougai/seikyu/index.html" },
  { label: "日本年金機構「障害年金ガイド」", href: "https://www.nenkin.go.jp/service/pamphlet/kyufu.files/LK03-2.pdf" },
  { label: "日本年金機構「年金はいつ支払われますか。」", href: "https://www.nenkin.go.jp/section/faq/jukyu/uketori/uketori/shiharaiduki/20140421-01.html" },
];

/* 3か月以内に届いた人の割合(日本年金機構の業務実績)。いちばん新しい年度だけ濃い緑 */
const RATES: [string, string][] = [["令和2年度", "75.4%"], ["令和3年度", "95.7%"], ["令和4年度", "94.8%"], ["令和5年度", "95.7%"], ["令和6年度", "95.1%"], ["令和7年度", "95.0%"]];

export default function Page() {
  return (
    <CcPage column={column} source={articleSource} references={REFERENCES}>
      <Head column={column} lead="書類を出したあと、郵便受けを見るたびに落ち着かない。ほとんどの人が通る時間です。自分は遅いのか、ふつうなのかを確かめられます。" />
      <First text="目安は、提出から約3か月。令和7年度は95.0%の人が3か月以内に届き、平均は68.9日でした。" />
      {/* いちばんの不安(遅い=落ちたのでは)への答え。折りたたまず、箱のすぐ下に本文として出す */}
      <Prose source={pick(articleSource, null, { only: ["「周りより遅い。落ちたのでは」"] })} slug={SLUG} />
      <Jump column={column} />
      <DayCount />
      <Kuwashiku slug={SLUG} text={[pick(articleSource, null, { only: ["結果は郵送で届きます"] }), pick(articleSource, "いま何日目ですか — 日数で読む、起きていることと、できること")].join("\n\n")} />
      <Toc items={[
        { id: "tel", text: "3か月を過ぎたら、電話で確かめる" },
        { id: "jisseki", text: "実際には、何日で届いているか" },
        { id: "koushin", text: "更新の結果はいつ届く？" },
        { id: "heranai", text: "審査が長引いても、額は減らない" },
        { id: "matsu", text: "待っている間にすること" },
        { id: "faq", text: "よくある質問" },
      ]} />
      <Body>
        <h2 id="tel">3か月を過ぎたら、電話で確かめる</h2>
        <div className="ts-card cc-tel">
          <p>審査状況確認専用ダイヤル（日本年金機構 障害年金センター）</p>
          <a className="cc-tel-button" href="tel:0351551933">03-5155-1933</a>
          <p className="is-muted">平日の日中。つながらない、番号が変わっているときは、提出した年金事務所に聞いてください。</p>
          <div className="cc-tel-two">
            <div><p>教えてもらえる</p><p>審査中か、決定を待っているか、発送済みか</p></div>
            <div><p>教えてもらえない</p><p>支給か不支給か、等級</p></div>
          </div>
          <p>手元に用意：基礎年金番号、氏名、生年月日、住所、提出した日、提出先の年金事務所名</p>
        </div>
        <p>審査の状況は、ねんきんネットでは見られません。問い合わせたことが、審査に影響することもありません。</p>
        <Kuwashiku slug={SLUG} text={pick(articleSource, "3か月を過ぎたら — 審査状況確認専用ダイヤル")} />

        <h2 id="jisseki">実際には、何日で届いているか</h2>
        <Figure caption="3か月以内に届いた人の割合">
          {RATES.map(([year, rate], i) => (
            <div key={year} className={`ts-bar${i === RATES.length - 1 ? " is-top" : ""}`}><span>{year}</span><span><span style={{ width: rate }} /></span><span>{rate}</span></div>
          ))}
          <p>令和7年度の平均は68.9日。日本年金機構の業務実績より。</p>
        </Figure>
        <p>「半年かかることも珍しくない」という話は、令和2年度ごろの記憶です。2026年は、自治体のシステムの入れ替えで、通常より1〜2週間ほど長くなることがあります。遅いことから、結果は読めません。</p>
        <Kuwashiku slug={SLUG} text={pick(articleSource, "実際には、何日で届いているか")} />

        <h2 id="koushin">更新の結果はいつ届く？</h2>
        <p>更新（障害状態確認届）の結果は、提出期限（誕生月の末日）から3〜4か月が一つの目安です。</p>
        <div className="ts-card cc-table">
          <table>
            <thead><tr><th scope="col">誕生月（提出期限）</th><th scope="col">結果の目安</th></tr></thead>
            <tbody>
              <tr><td>1月（1月末）</td><td>4月末〜5月末ごろ</td></tr>
              <tr><td>4月（4月末）</td><td>7月末〜8月末ごろ</td></tr>
              <tr><td>7月（7月末）</td><td>10月末〜11月末ごろ</td></tr>
              <tr><td>10月（10月末）</td><td>1月末〜2月末ごろ</td></tr>
            </tbody>
          </table>
        </div>
        <Prose source={pick(articleSource, "更新の結果はいつ届く?", { only: ["届いた書類の見分け方や、等級が下がったとき", "→ 更新の結果を待っているとき"] })} slug={SLUG} />
        <ToolLink href="/dougu/koushin" title="次の更新の日付を、先に出しておく" note="更新はいつ？" />
        <Kuwashiku slug={SLUG} text={pick(articleSource, "更新の結果はいつ届く?", { omit: ["| 誕生月(提出期限) | 結果の目安 |", "→ 次の更新の日付を先に出しておく", "届いた書類の見分け方や、等級が下がったとき", "→ 更新の結果を待っているとき"] })} />
        <ToolLink href="/jukyuugo/hataraku" title="更新のとき、働いていると不利になるのか" />

        <h2 id="heranai">審査が長引いても、額は減らない</h2>
        <p>年金は、受給権が発生した月の翌月分から始まります。審査に4か月かかっても、その分は初回の振込にまとめて入ります。</p>
        <Items list={[
          { title: "初回は、まとめて入る", text: "年金証書が届いてから初回の振込までは、おおむね50日程度です。2回目からは、偶数月の15日です。" },
          { title: "提出が遅れると、損をする人", text: "事後重症請求の人と、障害認定日から5年以上たった遡及請求の人です。審査の長さではなく、出す日が効きます。", link: { href: "/dougu/kingaku", label: "いくらもらえる？" } },
        ]} />
        <Kuwashiku slug={SLUG} text={pick(articleSource, "審査が長引いても、受け取る額は減りません", { omit: ["→ いくらもらえる?"] })} />

        <h2 id="matsu">待っている間にすること</h2>
        <Steps items={[
          { title: "生活の記録を続ける", text: "どの結果になっても使えます。" },
          { title: "控えを1か所にまとめる", text: "紙と、スマホで撮ったデータの両方で。" },
          { title: "当面の家計を、別の制度で支える", text: "傷病手当金、自立支援医療、保険料の減免・免除。" },
          { title: "更新があることを知っておく", text: "精神疾患での受給は、ほとんどが数年ごとの更新つきです。" },
          { title: "通院を続ける", text: "途切れると、あとで空白になります。" },
        ]} />
        <Kuwashiku slug={SLUG} text={pick(articleSource, "待っている間にすること5つ")} />

        {/* デザインに無い原稿の節。見出しも文も原稿のまま、閉じて置く(目次には入れない) */}
        <div className="cc-hfolds">
          <SourceFold source={articleSource} heading="2026年は、1〜2週間長くなることがある" slug={SLUG} />
          <SourceFold source={articleSource} heading="審査の途中で連絡が来たら" slug={SLUG} />
          <SourceFold source={articleSource} heading="結果が届いたら、最初に見るところ" slug={SLUG} />
        </div>

        <h2 id="faq">よくある質問</h2>
        <Faq
          source={articleSource}
          first={["「審査に時間を要している」というお知らせ", "ねんきんネットなどインターネットで確認", "認定されたら、すぐ振り込まれますか", "周りの人より遅い気がします", "支給なら月曜、不支給なら金曜"]}
          moreLabel={(n) => `ほかの質問を${n}個見る`}
        />
      </Body>
      <NextRead label="結果が届いたら" title="不支給だったとき" href="/columns/fushikyuu-shinsa-seikyu" button="審査請求と、再請求" />
      <Related column={column} relatedSlugs={RELATED} nextSlug="fushikyuu-shinsa-seikyu" />
      <Sources source={articleSource} slug={SLUG} references={REFERENCES} />
      <Updated column={column} note="期間は個別のケースで変わります。" />
    </CcPage>
  );
}
