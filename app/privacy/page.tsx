import type { Metadata } from "next";
import Link from "next/link";
import DocPage from "@/components/doc/DocPage";
import { AnalyticsOptOutButton } from "@/components/Analytics";
import { YAKUSOKU } from "@/data/tanomu";
import { ADSENSE_ENABLED, AFFILIATE_ASPS, SHOW_LISTINGS } from "@/lib/ads";
import { CONTACT_EMAIL, PRIVACY_UPDATED, SITE_NAME } from "@/lib/constants";
import { NENKIN_APP } from "@/lib/nenkin-app";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

const DESCRIPTION =
  `「${SITE_NAME}」(shougainenkin-note.net)のプライバシーポリシーです。閲覧・お問い合わせ・広告掲載に関する情報の取扱い、アクセス解析と広告配信について説明します。`;

export const metadata: Metadata = pageMetadata({
  title: "プライバシーポリシー",
  description: DESCRIPTION,
  path: "/privacy",
});

const breadcrumb = breadcrumbJsonLd([
  { name: "トップ", path: "/" },
  { name: "プライバシーポリシー", path: "/privacy" },
]);

export default function PrivacyPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />

      {/* サイトの規約とアプリの規約があるので、どちらの版かは前後の語で見分けてもらう。
          「ウェブサイト」「iPhoneアプリ」を必ず添えること。 */}

      <DocPage
        title="プライバシーポリシー"
        crumb="プライバシーポリシー"
        tab="/privacy"
        meta={[
          <>最終更新日: {PRIVACY_UPDATED}</>,
          /* 変えたこと。次に改定したら、日付といっしょに書きかえる */
          "2026年12月25日：障害年金の記事の下に出るカード（事務所などの一覧）について、説明を足しました。カードで数えていることの説明も足しました。",
          "2026年12月26日：申立書をつくる道具で数えていることの説明を足しました。",
        ]}
        guide={(
          <>
            iPhoneアプリ「{NENKIN_APP.name}」の記録・AI機能に関するプライバシーポリシーは、
            <Link href="/app/privacy">iPhoneアプリ版のプライバシーポリシー</Link>
            をご覧ください。このページは、ウェブサイト「{SITE_NAME}」
            (shougainenkin-note.net)の閲覧・お問い合わせ・広告に関する取扱いを説明するものです。
          </>
        )}
        points={[
          "こころのセルフチェック（/check）の答えと点数は、お使いのブラウザの中だけで計算し、送信しません。",
          "アクセス解析は、既定で有効です。停止したい場合は、下のボタンからいつでも止められます。",
          "運営者が、お問い合わせの内容や個人情報を販売することはありません。",
        ]}
      >
      <p>
        本ポリシーは、ウェブサイト「{SITE_NAME}」(shougainenkin-note.net、以下「本サイト」)を閲覧・利用する方の情報を、
        運営者がどのように取り扱うかを説明するものです。
      </p>

      <h2>1. 運営者</h2>
      <p>本サイトは、個人(あずまたいすけ)が運営しています。連絡先は第14条をご覧ください。</p>

      <h2>2. このポリシーの範囲</h2>
      <p>
        本ポリシーは、本サイトの閲覧、お問い合わせ、広告掲載の申込みに関する情報の取扱いに適用されます。
        iPhoneアプリ「{NENKIN_APP.name}」で入力する記録やAI機能の取扱いは、別に定める
        <Link href="/app/privacy">iPhoneアプリ版のプライバシーポリシー</Link>に従います。
        本サイトからリンクする外部サイト(日本年金機構、社会保険労務士事務所、広告主のサイトなど)での情報の取扱いは、
        各サイトのポリシーに従います。
      </p>
      <p>
        本サイトの一部のページには、Google LLC が提供する YouTube の動画を埋め込んでいます。再生ボタンを押すまでは、YouTube とは通信しません。再生ボタンを押すと、YouTube のプレーヤーを読み込み、Google LLC のサーバーと通信します。再生したときの情報の取扱いは、Google のプライバシーポリシーに従います。
      </p>

      <h2>3. 本サイトが取得する情報</h2>
      <p>本サイトでは、次の情報を取得することがあります。</p>
      <ul>
        <li>お問い合わせフォームまたはメールでいただく、お名前(任意)、メールアドレス、お問い合わせの内容</li>
        <li>広告掲載の申込みでいただく、事務所名、担当者名、社会保険労務士の登録番号、所在地、連絡先、掲載内容</li>
        <li>
          アクセス情報(閲覧したページ、参照元、閲覧日時、ブラウザや端末の種類、おおまかな地域、Cookieや広告識別子など)。
          これらは第5条から第7条の仕組みにより、自動で取得されます。
        </li>
      </ul>
      <p>
        本サイトは会員登録の仕組みを持たず、閲覧のために個人情報の入力を求めることはありません。
        お問い合わせの際に、病歴や症状などの詳しい内容を書く必要はありません。
      </p>

      <h2>4. 利用目的</h2>
      <p>取得した情報は、次の目的で利用します。</p>
      <ul>
        <li>お問い合わせへの回答</li>
        <li>広告掲載の可否の判断、掲載内容の確認、料金の請求、掲載に関する連絡</li>
        <li>本サイトの利用状況の把握と、記事や導線の改善</li>
        <li>広告の配信と、その効果の測定</li>
        <li>不正アクセスやスパムへの対処</li>
        <li>法令に基づく対応</li>
      </ul>

      <h2>5. アクセス解析(Google アナリティクス)</h2>
      <p>
        本サイトは、利用状況の把握のために Google LLC が提供する Google アナリティクス(GA4)を利用しています。
        Google アナリティクスは Cookie や類似の技術を使って閲覧情報を収集しますが、
        氏名やメールアドレスなど、個人を直接特定する情報は含みません。収集された情報は Google のサーバーで処理され、
        Google のプライバシーポリシーに基づいて管理されます。
      </p>
      <p>
        Google アナリティクスによって外部へ送信される情報は、次のものです。氏名やメールアドレスなど、個人を直接特定する情報は含みません。
      </p>
      <ul>
        <li>閲覧したページの URL とページの題名、参照元のURL</li>
        <li>閲覧日時、サイト内での滞在時間や操作の回数</li>
        <li>ページをどこまで読んだか（25%・50%・75%・100%のどこまで進んだか）</li>
        <li>ブラウザとOSの種類、画面の大きさ、言語設定</li>
        <li>IPアドレスから推定されるおおよその地域(市区町村まで。IPアドレス自体は保存しません)</li>
        <li>Google アナリティクスが発行する識別子(Cookie)</li>
      </ul>
      <p>
        送信先は Google LLC で、利用目的は本サイトの利用状況の把握と、記事や導線の改善です。
        広告の配信や、広告のための個人の特定には使いません(広告関連の Cookie は既定で無効にしています)。
      </p>
      <ul>
        <li>
          Google のプライバシーポリシー:{" "}
          <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer external">
            https://policies.google.com/privacy
          </a>
        </li>
        <li>
          Google アナリティクスによるデータの利用:{" "}
          <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer external">
            https://policies.google.com/technologies/partner-sites
          </a>
        </li>
        <li>
          収集を停止するには、Google アナリティクス オプトアウト アドオン(
          <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer external">
            https://tools.google.com/dlpage/gaoptout
          </a>
          )を利用するか、ブラウザで Cookie を無効にしてください。
        </li>
      </ul>
      <p>
        アクセス解析は、既定で有効です。停止したい場合は、下のボタンからいつでも止められます。
        停止すると、Google アナリティクスのタグを読み込まず、通信も行いません。すでに保存されている Cookie も削除します。
        選択はこのブラウザに保存され、あとから再開することもできます。
      </p>
      <p>
        このボタンのほかに、Google アナリティクス オプトアウト アドオン(上のリンク)や、ブラウザの Cookie の設定でも停止できます。
      </p>
      <p>
        <AnalyticsOptOutButton />
      </p>
      <p>
        こころのセルフチェック（/check）の答えと点数は、お使いのブラウザの中だけで計算し、送信しません。セルフチェックとアプリの紹介ページ（/kizuki）では、ほかのページと同じ項目（ページを開いたこと、どこまで読んだか）に加えて、次のことを Google アナリティクスに送ります。どのチェックの結果を表示したか。「シェアする」で選んだ方法（端末のシェア・X・LINE・リンクのコピー）。セルフチェックとアプリの紹介ページのあいだのリンクのどれを押したか。App Store へのボタンを押したこと。これらのいずれにも、答えと点数は含みません。
      </p>
      <p>
        障害年金の記事の下から出るカードについても、次のことを Google アナリティクスに送ります。
      </p>
      <ul>
        <li>
          「部分的に社労士に頼む」のカード：どの記事で、カードが出たか、閉じたか。どの行、どの先（事務所やココナラの出品）、どのリンクを押したか。押した先の種類、料金の帯、一覧の何番目にあったか。
        </li>
        <li>
          「いま、こんなことで悩んでいませんか？」のカード：どの記事で、カードが出たか、閉じたか。どの行、どのリンクを押したか。
        </li>
      </ul>
      <p>
        氏名やメールアドレスなど、個人が分かる情報は送りません。カードのためにお使いの端末に残すのは、カードを閉じた日付と、カードが出た回数だけです。日付は、7日間カードを出さないために使います。回数は、タブを閉じると消えます。
      </p>
      <p>
        申立書をつくる道具（/dougu/moushitatesho）についても、どこで使いにくいかを知るために、次のことを Google アナリティクスに送ります。
      </p>
      <ul>
        <li>
          入口：iPhone・iPad 用、Android 用、それ以外のうち、どの入口が出たか。「このままブラウザで書く」「このページのリンクをコピーする」、App Store へのボタンのどれを押したか。
        </li>
        <li>
          道具の中：書きはじめたか（見本か、前の続きか）。5つの手順の何番目まで進んだか。「中断する」や、下書きのファイルへの書き出しを使ったか。印刷のページを開いたか、PDFを作ったか。
        </li>
      </ul>
      <p>
        道具に入力した文や、氏名、傷病名、日付などは送りません。
      </p>

      <h2>6. 広告配信(Google AdSense)</h2>
      {ADSENSE_ENABLED ? (
        <>
          <p>
            本サイトは、第三者配信の広告サービス Google AdSense を利用しています。
            Google などの第三者配信事業者は、利用者の興味に応じた広告を表示するために Cookie を使用します。
            この Cookie により、利用者が本サイトや他のサイトにアクセスした際の情報が利用されることがありますが、
            氏名、住所、メールアドレス、電話番号は含まれません。
          </p>
          <ul>
            <li>
              パーソナライズ広告を無効にするには、Google の広告設定(
              <a href="https://www.google.com/settings/ads" target="_blank" rel="noopener noreferrer external">
                https://www.google.com/settings/ads
              </a>
              )で設定を変更してください。
            </li>
            <li>
              その他の第三者配信事業者の Cookie を無効にするには、www.aboutads.info(
              <a href="https://www.aboutads.info/choices/" target="_blank" rel="noopener noreferrer external">
                https://www.aboutads.info/choices/
              </a>
              )をご利用ください。
            </li>
            <li>
              Google の広告における Cookie の利用について:{" "}
              <a href="https://policies.google.com/technologies/ads" target="_blank" rel="noopener noreferrer external">
                https://policies.google.com/technologies/ads
              </a>
            </li>
          </ul>
        </>
      ) : (
        <p>
          本サイトは現在、第三者配信の広告(Google AdSense など)を利用していません。
          導入する場合は、本ポリシーを改定し、最終更新日とともにお知らせします。
        </p>
      )}

      <h2>7. アフィリエイトプログラム</h2>
      <p>
        本サイトのページには、成果報酬型の広告(アフィリエイト広告)を含むことがあります。
        該当するページには、その旨をページ内に表示します。
        本サイトが参加しているアフィリエイト・サービス・プロバイダ(ASP)は次のとおりです。
      </p>
      {AFFILIATE_ASPS.length > 0 ? (
        <ul>
          {AFFILIATE_ASPS.map((asp) => (
            <li key={asp}>{asp}</li>
          ))}
        </ul>
      ) : (
        <p>
          現在、参加している ASP はありません。参加した時点で、この条に事業者名を記載します。
        </p>
      )}
      <p>
        ASP は、リンクの経由や成果の判定のために Cookie を使用します。Cookie の取扱いは各 ASP
        のプライバシーポリシーに従います。本サイトから商品やサービスを紹介する場合も、
        購入や申込みの契約は利用者と販売者・提供者との間で成立し、本サイトは契約の当事者にはなりません。
      </p>

      <h2>8. 社会保険労務士事務所などの掲載</h2>
      <p>
        障害年金の記事では、「部分的に社労士に頼む」のカードに、事務所とココナラの出品を載せています。
        {YAKUSOKU.okane}そのため、「広告」の表示は付けていません。{YAKUSOKU.shikaku("本サイト")}
      </p>
      <p>
        事務所のサイトへのリンクには、本サイトから来たことを示す印を付けています。個人が分かる情報は入っていません。
        移動したあとの情報は、各サイトの取扱いに従います。
      </p>
      {SHOW_LISTINGS ? (
        <>
          <p>
            このカードとは別に、事務所からの申込みを受けて、有料または無料で掲載する枠があります。
            その枠には「広告」または「PR」の表示を付けます。
          </p>
          <p>
            掲載を申し込んだ事務所の情報(第3条)は、掲載の審査、連絡、請求のために利用し、
            掲載内容として公開することに同意いただいた範囲で本サイトに表示します。
          </p>
        </>
      ) : (
        <p>
          このカードとは別に、今後、事務所からの申込みを受けて、有料または無料で掲載する枠を設ける予定です。
          始める際は、本ポリシーを改定し、最終更新日とともにお知らせします。
          その枠には「広告」または「PR」の表示を付けます。
        </p>
      )}
      <p>
        どちらの掲載も、おすすめや保証ではありません。依頼、契約、支払いは、閲覧者と事務所や出品者のあいだで行い、
        本サイトは間に入りません。{YAKUSOKU.aida}閲覧者の個人情報を、事務所や出品者へ提供しません。
      </p>

      <h2>9. 第三者への提供</h2>
      <p>運営者は、次の場合を除き、取得した個人情報を第三者に提供しません。</p>
      <ul>
        <li>ご本人の同意がある場合</li>
        <li>第5条から第7条の各サービスが、それぞれのポリシーに基づいて情報を取得・処理する場合</li>
        <li>料金の請求や決済のために、決済事業者へ必要な範囲の情報を渡す場合</li>
        <li>法令に基づく場合</li>
      </ul>
      <p>運営者が、お問い合わせの内容や個人情報を販売することはありません。</p>

      <h2>10. 安全管理</h2>
      <p>
        運営者は、取得した情報への不正アクセス、紛失、漏えいを防ぐため、
        アクセス権の限定やパスワード管理などの措置を講じます。
        お問い合わせの内容は、対応が終わってから一定期間の後に削除します。
      </p>

      <h2>11. 開示・訂正・削除の請求</h2>
      <p>
        ご本人から、自身の情報の開示、訂正、利用停止、削除のご依頼があった場合は、本人確認のうえ、
        法令に従って対応します。第14条の連絡先へご連絡ください。
      </p>

      <h2>12. 未成年の方へ</h2>
      <p>
        本サイトは年齢を問わず閲覧できますが、お問い合わせや広告掲載の申込みを未成年の方が行う場合は、
        保護者の同意を得てください。
      </p>

      <h2>13. 改定</h2>
      <p>
        本ポリシーは、利用するサービスの変更、広告の追加、法令の変更などに応じて見直すことがあります。
        改定した場合は、本ページで最終更新日とともに公開します。重要な変更がある場合は、トップページでもお知らせします。
      </p>

      <h2>14. お問い合わせ</h2>
      <p>
        本ポリシーに関するご質問は、下記までご連絡ください。
        <br />
        メール: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
      </p>
      </DocPage>
    </>
  );
}
