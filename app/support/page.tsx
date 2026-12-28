import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import CopyMail from "@/components/doc/CopyMail";
import "@/components/doc/doc.css";
import { Fold, RowLink, Tick } from "@/components/kz/Parts";
import PrintOpen from "@/components/kz/PrintOpen";
import "@/components/motion/motion.css";
import { CONTACT_EMAIL } from "@/lib/constants";
import { TOOLS } from "@/data/dougu";
import { BEFORE_RELEASE_NOTE } from "@/lib/nenkin-app";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import { Breadcrumb, PageDate } from "@/components/platform/Platform";

/* 原稿: docs/about-quality-support-2026-09-07-instructions.md §3。
   2026-12-19 作り直し 段階C: design/site-2026-12/Support.html の形。文は作り直しの前のまま(並べる順番・見た目・折りたたみだけ)。
   道具の名前は data/dougu.ts の TOOLS から(直書きしない)。
   端末に残るものは各道具の実装(lib/*-storage.ts と components/tools/*)のとおり。 */

const DESCRIPTION =
  "サイトの機能(等級の目安・金額・書類・年金事務所・申立書・工賃・更新)で何が端末に残るか、不具合の連絡に添えるもの、iPhoneアプリのよくある質問、連絡先。";

export const metadata: Metadata = pageMetadata({
  title: "お問い合わせ・サポート",
  description: DESCRIPTION,
  path: "/support",
});

// このページの内容を変えたら、手でこの日付を更新する。
const UPDATED = "2026-12-21";

const breadcrumb = breadcrumbJsonLd([
  { name: "トップ", path: "/" },
  { name: "お問い合わせ・サポート", path: "/support" },
]);

/* 道具ごとに、端末に残るものと残さない方法。名前は TOOLS から。はじめの2つを出し、のこりは折りたたむ(Support.html) */
type Storage = { id: keyof typeof TOOLS; keeps: string; avoid?: string };
const TOOL_STORAGE: Storage[] = [
  { id: "moushitatesho", keeps: "下書きを自動で保存(この端末だけ)。ファイルへの書き出し・読み込みもできる", avoid: "「共用のパソコンなので、この端末に残さない」にチェックし、「消して、残さない」を押す。「この端末の下書きを消す」で削除" },
  { id: "kingaku", keeps: "何も残らない" },
  { id: "mitate", keeps: "結果画面で「この端末に残す」を押したときだけ、答えを保存", avoid: "押さなければ何も残らない" },
  { id: "shorui", keeps: "チェックの状態を自動で保存", avoid: "「共用のパソコンを使っています」を押す" },
  { id: "madoguchi", keeps: "選んだ都道府県と市区町村を自動で保存", avoid: "「共用のパソコンを使っています」を押す" },
  { id: "kougin", keeps: "「この端末に保存する」を押したときだけ", avoid: "押さなければ何も残らない。「入力を消す」で削除" },
  { id: "koushin", keeps: "「この端末に保存する」を押したときだけ", avoid: "同上" },
];
const SHOWN = 2;

const StorageCards = ({ rows }: { rows: Storage[] }) => (
  <ul className="sp-storage">
    {rows.map((row) => (
      <li className="kz-card" key={row.id}>
        <p><Link href={TOOLS[row.id].path}>{TOOLS[row.id].name}</Link></p>
        <dl>
          <div><dt>端末に残るもの</dt><dd>{row.keeps}</dd></div>
          {row.avoid ? <div><dt>残さない方法</dt><dd>{row.avoid}</dd></div> : null}
        </dl>
      </li>
    ))}
  </ul>
);

const Question = ({ q, children }: { q: string; children: ReactNode }) => <Fold title={<h3>{q}</h3>}>{children}</Fold>;

const Checks = ({ items }: { items: string[] }) => (
  <ul className="kz-checks">{items.map((text) => <li key={text}><Tick /><span>{text}</span></li>)}</ul>
);

const SECTIONS = { kinou: "サイトの機能について", ugokanai: "機能がうまく動かないとき", ayamari: "記事の誤りに気づいたとき", app: "iPhoneアプリについて", contact: "お問い合わせ" };

export default function SupportPage() {
  return (
    <div className="kz kz-narrow kz-doc sp-page mv">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />

      <section className="kz-box doc-top">
        <Breadcrumb items={[{ href: "/", label: "トップ" }, { label: "お問い合わせ・サポート" }]} jsonLd={false} separator=" ＞ " />
        <h1 className="lp-e1">お問い合わせ・サポート</h1>
        <div className="lp-e2"><PageDate updated={UPDATED} /></div>
        <nav className="kz-stack sp-toc lp-e3" aria-label="目次" data-yougo-skip="">
          {Object.entries(SECTIONS).map(([id, title]) => <RowLink key={id} href={`#${id}`} title={title} />)}
        </nav>
      </section>

      <section className="kz-band">
        <div className="kz-box lp-rv">
          <h2 className="kz-h2" id="kinou">{SECTIONS.kinou}</h2>
          <p>
            入力した内容を外部に送ることがあるのは、「申立書をつくる」だけです。AIを使うときだけ、同意していただいてから、その期間の答えを送ります。ほかの6つは、入力した内容を送りません。計算は端末のブラウザの中だけで行います。何が端末に残るかは、機能ごとに違います。
          </p>
          <StorageCards rows={TOOL_STORAGE.slice(0, SHOWN)} />
          <Fold title={`のこりの${TOOL_STORAGE.length - SHOWN}つの機能を見る`}><StorageCards rows={TOOL_STORAGE.slice(SHOWN)} /></Fold>
          <p>
            残るのは、お使いのブラウザの保存領域(localStorage)です。ブラウザの閲覧データを消すと、一緒に消えます。運営者はこの内容を見ることができません。
          </p>
        </div>
      </section>

      <section className="kz-box lp-rv">
        <h2 className="kz-h2" id="ugokanai">{SECTIONS.ugokanai}</h2>
        <p>
          次を添えて <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> へお知らせください。入力した内容(病名・日付・金額など)は書かないでください。不具合の再現に必要ありません。
        </p>
        <Checks items={[
          "お使いの端末とブラウザ(例: iPhone の Safari、Windows の Chrome)",
          "どの機能の、どの画面で",
          "何をしたら、何が起きたか(できれば画面の写真。入力内容が写らないように)",
        ]} />

        <h2 className="kz-h2" id="ayamari">{SECTIONS.ayamari}</h2>
        <p>
          「<Link href="/quality">情報の作り方</Link>」の「誤りのご連絡」へ。直した場合は「訂正の記録」に残します。
        </p>

        <h2 className="kz-h2" id="app">{SECTIONS.app}</h2>
        <div className="sp-folds">
          <Question q="Q. 申立書と記録が消えてしまいました / 機種変更でデータを移せますか">
            <p>
              申立書と記録はお使いの端末の中に保存されており、運営者のサーバーにはありません。
              そのため、アプリを削除すると申立書と記録も削除され、運営者側で復元することはできません。
              機種変更の際は、事前に無料のバックアップ機能でファイルを保存し、
              新しい端末で読み込んでください。
            </p>
          </Question>
          <Question q="Q. AIの回数上限に達しました">
            <p>AIを使えるのは、ひと月に合計100回までです。月が変わると再び使えます。上限に達した月も、自分で書くこと、申立書の確認、PDFの作成と印刷は、そのまま使えます。通信エラーなどで文章が届かなかったときは、数えません。待っている途中でやめたときも、数えません。{BEFORE_RELEASE_NOTE.support}</p>
          </Question>
          <Question q="Q. 以前の購読(伝えるプラン)はどうすればよいですか">
            <p>
              全機能が無料になったため、購読の継続は不要です。App Store のサブスクリプション管理から解約できます。解約しても使える機能は変わりません。
            </p>
          </Question>
          <Question q="Q. 前の版の記録は、どうなりますか">
            <p>前の版の記録は、端末に残っています。設定から書き出せます。</p>
          </Question>
          <Question q="Q. アプリの内容をそのまま提出すれば受給できますか">
            <p>
              本アプリは、申立書を自分で書き上げるための補助ツールで、受給を約束するものではありません。
              提出前に必ずご自身で内容を確認し、必要に応じて医師・年金事務所・社会保険労務士
              などの専門家にご相談ください。
            </p>
          </Question>
        </div>

        <h3>アプリの不具合の連絡に添えるもの</h3>
        <Checks items={[
          "お使いの機種(例: iPhone 15)とOSのバージョン",
          "アプリのバージョン(設定画面に表示されます)",
          "起きたことと、その直前の操作",
        ]} />
      </section>

      <section className="kz-band">
        <div className="kz-box sp-contact lp-rv">
          <div className="kz-card">
            <h2 id="contact">{SECTIONS.contact}</h2>
            <p>
              メール:{" "}
              <strong>
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              </strong>
            </p>
            <p>
              記事の誤り、機能の不具合、アプリの使い方、広告掲載のご相談は、いずれもこのアドレスへ。返信に数日いただくことがあります。病歴などの記載は不要です。
            </p>
            <a className="kz-button" href={`mailto:${CONTACT_EMAIL}`}>メールを送る</a>
            <CopyMail mail={CONTACT_EMAIL} />
          </div>
        </div>
      </section>
      <PrintOpen />
    </div>
  );
}
