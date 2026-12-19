import type { Metadata } from "next";
import Link from "next/link";
import DocPage from "@/components/doc/DocPage";
import SharoushiApplyForm from "@/components/ads/SharoushiApplyForm";
import { SHAROUSHI_TOPICS } from "@/data/sharoushi/options";
import { SHAROUSHI_APPLY_OPEN, SHAROUSHI_DRAFT_DAYS, SHAROUSHI_FREE_MIN_MONTHS } from "@/lib/ads";
import { CONTACT_EMAIL, SITE_LEGAL_UPDATED, SITE_NAME } from "@/lib/constants";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

/* 社労士事務所向けの掲載のご案内と申込みフォーム。
   文面は docs/claude-code-ads-sharoushi-2026-09-16-instructions.md §2 のまま(言い換えない)。
   導線は /ads の冒頭からだけ。読者向けページ・ヘッダー・フッターには置かない(§1・§8)。
   noindex にはしない(社労士が検索で見つけられるように)。 */

export const metadata: Metadata = pageMetadata({
  title: "社労士事務所の掲載のご案内",
  description:
    "障害年金を扱う社会保険労務士事務所向けの掲載案内です。現在の掲載料は無料。原稿は運営者が作成し、順位づけをせず、毎月の閲覧数を報告します。紹介料・成果報酬はありません。",
  path: "/ads/sharoushi",
});

const breadcrumb = breadcrumbJsonLd([
  { name: "トップ", path: "/" },
  { name: "広告掲載について", path: "/ads" },
  { name: "社労士事務所の掲載のご案内", path: "/ads/sharoushi" },
]);

/* 掲載する内容(§2-4 の表)。 */
const LISTING_ITEMS: [string, string][] = [
  ["事務所名・代表者名", "社会保険労務士の氏名。法人の場合は障害年金を担当する社労士の氏名"],
  ["社労士登録番号", "運営者が全国社会保険労務士会連合会または都道府県会の公開情報で確認してから掲載します"],
  ["所在地", "都道府県・市区町村まで。番地は任意"],
  ["対応地域", "都道府県(複数可)と、全国(オンライン・郵送)対応の有無"],
  ["相談のしかた", "来所／電話／オンライン／出張、初回相談の無料・有料、土日祝・19時以降・当日の対応"],
  ["対応できる相談", "下の9分類から該当するもの"],
  ["得意な障害の種類", "精神／知的・発達／内部／外部(肢体・視覚・聴覚)"],
  ["料金の型", "着手金の有無、成功報酬の計算方法、不支給のときの費用、審査請求まで含むか。金額は任意"],
  ["連絡先", "電話番号、メールアドレス、事務所サイトのURL(最低1つ)"],
  ["一言", "200字まで。事務所の言葉のまま載せます。運営者は添削しません"],
  ["更新日", "掲載日と、内容を直した日。自動で表示します"],
];

export default function AdsSharoushiPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />

      <DocPage
        title="社労士事務所の掲載のご案内"
        crumb="社労士事務所の掲載のご案内"
        parents={[{ href: "/", label: "トップ" }, { href: "/ads", label: "広告掲載について" }]}
        meta={[<>最終更新日: {SITE_LEGAL_UPDATED}{SHAROUSHI_APPLY_OPEN && <> ／ 現在の掲載料: 無料</>}</>]}
        points={[
          "現在、掲載料は無料です。",
          "順位づけをしません。",
          "紹介料・成果報酬はありません。",
        ]}
      >
      <p>
        「{SITE_NAME}」は、障害年金の申請を考えている人とその家族が読むサイトです。読者は、申請の流れ、必要書類、診断書の頼み方、自分で申請するか専門家に頼むかを、このサイトで確認してから相談先を探します。
      </p>
      <p>
        このページは、障害年金を扱う社会保険労務士・社会保険労務士法人に向けた掲載のご案内です。掲載は現在無料です。営業の電話やメールは行っていません。掲載を希望される事務所が、このページから申し込む形にしています。
      </p>

      <h2>掲載の6つの特徴</h2>
      <ol className="ads-features">
        <li>
          <strong>読者は制度を理解してから相談に来ます。</strong>
          当サイトの読者は、8つのステップ、必要書類、診断書の依頼のしかたを読んだうえで相談先を探します。「障害年金とは何か」から説明する時間が減ります。
        </li>
        <li>
          <strong>原稿は運営者が作ります。</strong>
          事務所の情報を6項目お送りいただければ、当サイトの型に合わせて運営者が下書きを作ります。事務所の作業は、下書きを確認して返信する1通だけです。
        </li>
        <li>
          <strong>年金事務所のページとつながります。</strong>
          都道府県ごとの一覧は、当サイトの「年金事務所を探す」と相互にリンクします。提出先を調べている人が、同じ地域の事務所を見つけます。
        </li>
        <li>
          <strong>順位づけをしません。</strong>
          一覧は更新日の新しい順です。おすすめ・ランキング・口コミ・星は置きません。有料の掲載枠を設けた場合も、一覧の順序は変えません。
        </li>
        <li>
          <strong>毎月、数字をお送りします。</strong>
          事務所ページの閲覧数、電話番号のタップ数、事務所サイトへのクリック数を、毎月1日にメールでお知らせします。数字が小さいうちからお送りします。
        </li>
        <li>
          <strong>紹介料・成果報酬はありません。</strong>
          当サイトは相談者と事務所の仲介・斡旋をしません。相談者は事務所へ直接連絡します。相談件数や受任に連動する費用は、いまも将来も設定しません。
        </li>
      </ol>

      <h2>掲載料</h2>
      <p>現在、掲載料は無料です。無料掲載の期間は、掲載開始から最低{SHAROUSHI_FREE_MIN_MONTHS}か月です。</p>
      <p>無料掲載に含まれるもの: 事務所ページ1枚の作成と公開、都道府県一覧への掲載、原稿の下書き作成、掲載内容の通常の更新、毎月の数字の報告。</p>
      <p>
        将来、有料の掲載枠を設ける場合は、次の内容を事前にご案内します。金額、開始日、契約期間、支払方法、更新方法、掲載終了の方法。ご案内のうえで、記録が残る方法(メールまたはウェブ上の同意操作)で明示の同意をいただきます。同意なく有料に切り替えて請求することはありません。同意されない場合は、有料期間が始まる前に掲載を終了できます。先に掲載いただいた事務所には、優先してご案内します。
      </p>
      <p>有料化した場合の対価は、情報掲載・原稿作成・サイト運営の役務です。相談者の紹介、問い合わせ件数、面談件数、受任、報酬額、支給結果に連動する費用は設定しません。</p>

      <h2>掲載する内容</h2>
      <div className="article-table-figure">
        <div className="article-table-wrap" role="region" aria-label="掲載する内容" tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th scope="col">項目</th>
                <th scope="col">内容</th>
              </tr>
            </thead>
            <tbody>
              {LISTING_ITEMS.map(([item, body]) => (
                <tr key={item}>
                  <th scope="row">{item}</th>
                  <td data-label="内容">{body}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <p>「対応できる相談」の9分類は、当サイトで読者が困りごとから探す入口と同じ分け方です。読者は困りごとのページから、その相談に対応できる事務所の一覧へ進みます。</p>
      <ul>
        {SHAROUSHI_TOPICS.map((t) => (
          <li key={t.label}>{t.label}{"note" in t && t.note ? `(${t.note})` : ""}</li>
        ))}
      </ul>

      <h2 id="nosenai">載せないもの</h2>
      <p>次の内容は、事務所からの希望があっても掲載しません。読者に誤解を与えないためと、社会保険労務士の広告に関する指針に沿うためです。</p>
      <ul>
        <li>受給率・受給実績の件数(運営者が検証できないため)</li>
        <li>「必ず」「確実」「100%」など、支給や等級を約束する表現</li>
        <li>「全国No.1」「最安」など、他の事務所との比較</li>
        <li>他の事務所を批判する表現</li>
        <li>相談者の不安をあおる表現</li>
        <li>口コミ・体験談・星の評価</li>
      </ul>

      <h2>掲載までの流れ</h2>
      <ol className="ads-steps">
        <li><strong>申込み。</strong>下のフォームに入力し「メールを作成する」を押してください。入力内容がコピーされ、事務所のメールソフトで運営者宛てのメールが開きます。本文に貼り付けて送信してください。</li>
        <li><strong>確認。</strong>運営者が社労士登録番号と所属会を公開情報で確認します。確認できない場合は掲載できません。</li>
        <li><strong>下書き。</strong>運営者が事務所ページの下書きを作り、メールでお送りします。申込みから{SHAROUSHI_DRAFT_DAYS}営業日以内です。</li>
        <li><strong>承認。</strong>下書きを確認し、直す点があれば返信してください。「これでよい」の返信をもって公開します。</li>
        <li><strong>公開と報告。</strong>公開したURLをお知らせします。以後、毎月1日に前月の数字をお送りします。内容の修正はいつでもメールで受け付けます。</li>
      </ol>

      <h2>掲載事務所へのお願い</h2>
      <p>掲載後、次の点にご協力ください。</p>
      <ul>
        <li>掲載内容を正確で最新の状態に保つこと(変更はメールでご連絡ください)</li>
        <li>対応できない相談を「対応できる」と表示しないこと</li>
        <li>相談者に、支援の範囲・費用・契約条件を依頼の前に説明すること</li>
        <li>障害年金の支給や等級を保証する説明をしないこと</li>
        <li>診断書について、医師に事実と異なる記載や特定の等級に合わせた記載を求めないこと</li>
        <li>相談で知った病歴・生活状況などの情報を、事務所の責任で適切に管理すること</li>
        <li>長期間問い合わせに対応できない場合は運営者へ連絡すること</li>
        <li>当サイトの名前を使って営業しないこと</li>
      </ul>

      <h2 id="form">申込みフォーム</h2>
      {SHAROUSHI_APPLY_OPEN ? (
        <>
          <p className="note-box">
            入力内容は当サイトのサーバーには送られません。「メールを作成する」を押すと、入力内容がコピーされ、事務所のメールソフトで運営者宛てのメール({CONTACT_EMAIL})が開きます。本文に貼り付けて送信してください。メールソフトが開かない場合は、「本文をコピーする」で本文を写し、{CONTACT_EMAIL} へお送りください。
          </p>
          <SharoushiApplyForm />
        </>
      ) : (
        <p className="note-box">現在、新しい掲載の受付を一時停止しています。</p>
      )}

      {/* 掲載中の一覧 /sharoushi は未公開なので、そのリンクは出さない(§2-8)。公開したらここへ足す。 */}
      <p className="doc-related">
        関連: <Link href="/ads">広告掲載規約(/ads)</Link> ／{" "}
        <Link href="/tokushoho">特定商取引法に基づく表記</Link> ／{" "}
        <Link href="/privacy">プライバシーポリシー</Link>
      </p>
      </DocPage>
    </>
  );
}
