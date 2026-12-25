// 広告の導入状況。
//
// /privacy 第6条・第7条・/terms 第3条・/about「運営のしかた」・フッターの開示行は、
// すべてここのフラグから文面を組み立てる。タグを実際に入れる前に
// 「利用しています」と書くと先行記載になり、逆に入れたのに書き換え忘れると
// 開示漏れになる。導入・停止と同時にここを動かせば、4か所が一度にそろう。

// Google AdSense のタグをサイトに入れたら true にする。
// 2026-09-15 の速さの直しで false にしたまま、再審査のときに「コードが無い」状態になっていた。
// 2026-12-21 に戻した。審査中も承認のあとも、速さのためだけに false へ戻さないこと。
export const ADSENSE_ENABLED = true;

// AdSense のパブリッシャーID。app/layout.tsx のスクリプトと public/ads.txt の
// pub- 番号は、必ずこれと同じものにする。
export const ADSENSE_CLIENT = "ca-pub-7767241090011854";

// 参加しているアフィリエイト・サービス・プロバイダ(ASP)。
// 登録していない事業者の名前は書かないこと(/privacy 第7条)。
// リンクを置いている所だけを書く(2026-12-25。コードは components/ads/A8.tsx)。
export const AFFILIATE_ASPS: string[] = ["A8.net", "レントラックス"];
// /terms 第3条と /about の収益源の列挙に、アフィリエイト広告を足すか。
// /terms と /about の文を変える承認がまだ無いので false。承認が出たら AFFILIATE_ASPS.length > 0 に戻す。
export const AFFILIATE_ENABLED: boolean = false;

// 社労士事務所などの掲載枠を出しているか。
// 障害年金の入口の掲載枠(app/shougainenkin/page.tsx)の出し分けも、このフラグが決める。
export const SHOW_LISTINGS = false;

// 収益源の呼び名。/terms と /about で言い回しが違うので、両方を持つ。
const AD_SOURCES = [
  {
    enabled: ADSENSE_ENABLED,
    terms: "Google AdSense",
    about: "Google AdSense による広告",
  },
  {
    enabled: AFFILIATE_ENABLED,
    terms: "アフィリエイト広告",
    about: "記事内のアフィリエイト広告",
  },
  {
    enabled: SHOW_LISTINGS,
    terms: "社会保険労務士事務所などからの掲載料",
    about: "社会保険労務士事務所などからの掲載料",
  },
] as const;

// ひとつでも稼働していれば true。文面を「運営しています」と「予定しています」で
// 切り替えるのに使う。
export const HAS_ACTIVE_ADS = AD_SOURCES.some((source) => source.enabled);

// 収益源の列挙。稼働しているものがあればそれだけを、ひとつも無ければ
// 予定しているもの全部を並べる。
export function adSourceList(field: "terms" | "about"): string {
  const active = AD_SOURCES.filter((source) => source.enabled);
  const shown = active.length > 0 ? active : AD_SOURCES;
  return shown.map((source) => source[field]).join("、");
}

// 社労士事務所の掲載申込みを受け付けているか。/ads/sharoushi のフォームと
// 「現在の掲載料: 無料」の表示は、このフラグで出し分ける。
export const SHAROUSHI_APPLY_OPEN = true;
// 無料掲載の最低期間(か月)。/ads/sharoushi と規約 第5条の案内文で使う。
export const SHAROUSHI_FREE_MIN_MONTHS = 6;
// 下書きをお送りするまでの営業日数。
export const SHAROUSHI_DRAFT_DAYS = 5;
