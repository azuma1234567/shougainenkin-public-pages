/* 「部分的に社労士に頼む」のカードの、頼める先。1件ずつ、ここだけで決める(足す・外す・料金を直す手順は docs/tanomu-unyou.md)。
   - 出す場面(bamen)は、data/tanomu.ts の記号。"all" は、すべての場面。
   - 料金を直したら、kakaku(料金の帯)と kakunin(確かめた日)も直す。
   - dasu を false にすると、その先だけ出なくなる。先が0になった行は、押すと「システム開発中」の形になる。
   - id は GA4 の saki の値になる。一度決めたら変えない。
   決まりに合っているかは npm run test:tanomu、開けるかは npm run check:tanomu-links で確かめる。 */
import type { Bamen, Shurui } from "@/data/tanomu";

/* 置き場。ことばは、小さい札になる */
export const OKIBA_IDS = ["jimusho", "coconala"] as const;
export type Okiba = (typeof OKIBA_IDS)[number];
export const OKIBA: Record<Okiba, string> = { jimusho: "事務所のサイト", coconala: "ココナラ" };

/* 料金の帯。a: 5千円まで / b: 3万円まで / c: 3万円をこえる(税や「〜」をふくめて、いちばん安い額で決める) */
export const KAKAKU_IDS = ["a", "b", "c"] as const;
export type Kakaku = (typeof KAKAKU_IDS)[number];

export type TanomuSaki = {
  id: string;
  name: string;
  setsumei: string;
  ryoukin: string;
  shurui: Shurui;
  okiba: Okiba;
  kakaku: Kakaku;
  bamen: readonly Bamen[] | "all";
  url: string;
  /* 確かめた日(YYYY-MM-DD) */
  kakunin: string;
  dasu: boolean;
};

export const TANOMU_SAKI: readonly TanomuSaki[] = [
  {
    id: "wakamiya", name: "若宮社会保険労務士事務所（群馬・全国対応）",
    setsumei: "申立書を書いてもらう。精神・発達・知的の障害が対象", ryoukin: "55,000円。支給されたときだけ払う",
    shurui: "makaseru", okiba: "jimusho", kakaku: "c", bamen: ["moushitate"],
    url: "https://wakamiya-sr.com/", kakunin: "2026-12-25", dasu: true,
  },
  {
    id: "iwasaki", name: "岩崎社会保険労務士事務所（千葉）",
    setsumei: "申立書を書いてもらい、提出もまかせる", ryoukin: "30,000円＋税",
    shurui: "makaseru", okiba: "jimusho", kakaku: "c", bamen: ["moushitate"],
    url: "http://www.syougai-sien.jp/", kakunin: "2026-12-25", dasu: true,
  },
  {
    id: "kyoto", name: "京都年金相談所（京都）",
    setsumei: "自分で請求する人向けに、申立書を中心とした書類作りを手伝う", ryoukin: "33,000円。成功報酬なし",
    shurui: "makaseru", okiba: "jimusho", kakaku: "c", bamen: ["moushitate"],
    url: "https://www.nenkinkyoto.jp/17899593477474", kakunin: "2026-12-25", dasu: true,
  },
  {
    id: "bestpia", name: "ベストピア社会保険労務士事務所（小田原）",
    setsumei: "申立書を書いてもらう（それだけの依頼）", ryoukin: "55,000〜110,000円",
    shurui: "makaseru", okiba: "jimusho", kakaku: "c", bamen: ["moushitate"],
    url: "https://odawara-shogainenkin.com/service", kakunin: "2026-12-25", dasu: true,
  },
  {
    id: "farrier-miru", name: "ファーリア社会保険労務士法人（福島）",
    setsumei: "自分で作った書類（受診状況等証明書・診断書・申立書）を見てもらい、助言をもらう", ryoukin: "22,000円〜",
    shurui: "miru", okiba: "jimusho", kakaku: "b", bamen: ["shoshinbi", "moushitate", "teishutsu"],
    url: "https://farrier-sr.com/syougainenkin_fee.html", kakunin: "2026-12-25", dasu: true,
  },
  {
    id: "farrier-kaku", name: "ファーリア社会保険労務士法人（福島）",
    setsumei: "申立書を書いてもらう（それだけの依頼）", ryoukin: "55,000円〜",
    shurui: "makaseru", okiba: "jimusho", kakaku: "c", bamen: ["moushitate"],
    url: "https://farrier-sr.com/syougainenkin_fee.html", kakunin: "2026-12-25", dasu: true,
  },
  {
    id: "coco-himawari-tensaku", name: "社会保険労務士ひまわり",
    setsumei: "自分で書いた申立書を添削してもらう", ryoukin: "40,000円",
    shurui: "miru", okiba: "coconala", kakaku: "c", bamen: ["moushitate", "teishutsu"],
    url: "https://coconala.com/services/1280017", kakunin: "2026-12-20", dasu: true,
  },
  {
    id: "coco-himawari-set", name: "社会保険労務士ひまわり",
    setsumei: "申立書の添削と、診断書の点検のセット", ryoukin: "70,000円",
    shurui: "miru", okiba: "coconala", kakaku: "c", bamen: ["moushitate", "teishutsu"],
    url: "https://coconala.com/services/1287559", kakunin: "2026-12-20", dasu: true,
  },
  {
    id: "coco-himawari-soudan", name: "社会保険労務士ひまわり",
    setsumei: "質問と回答を1回だけ", ryoukin: "3,000円",
    shurui: "soudan", okiba: "coconala", kakaku: "a", bamen: "all",
    url: "https://coconala.com/services/1868501", kakunin: "2026-10-27", dasu: true,
  },
  {
    id: "coco-hakumata-kaku", name: "ハクマタ社労士",
    setsumei: "申立書を作るのを手伝ってもらう", ryoukin: "18,000円",
    shurui: "makaseru", okiba: "coconala", kakaku: "b", bamen: ["moushitate"],
    url: "https://coconala.com/services/3590409", kakunin: "2026-10-27", dasu: true,
  },
  {
    id: "coco-hakumata-soudan", name: "ハクマタ社労士",
    setsumei: "障害年金の相談", ryoukin: "4,000円",
    shurui: "soudan", okiba: "coconala", kakaku: "a", bamen: "all",
    url: "https://coconala.com/services/3590779", kakunin: "2026-10-27", dasu: true,
  },
  {
    id: "coco-naoto-kaku", name: "なおと 社労士幸せコーチ",
    setsumei: "申立書を書いてもらう", ryoukin: "50,000円",
    shurui: "makaseru", okiba: "coconala", kakaku: "c", bamen: ["moushitate"],
    url: "https://coconala.com/services/4418748", kakunin: "2026-10-27", dasu: true,
  },
  {
    id: "coco-fukumi-soudan", name: "福見社会保険労務士事務所",
    setsumei: "うつ病・双極性障害の当事者の立場で相談にのる", ryoukin: "2,500円",
    shurui: "soudan", okiba: "coconala", kakaku: "a", bamen: "all",
    url: "https://coconala.com/services/3067715", kakunin: "2026-10-27", dasu: true,
  },
  {
    id: "coco-massan-soudan", name: "社労士まっさん",
    setsumei: "60分の相談", ryoukin: "3,000円",
    shurui: "soudan", okiba: "coconala", kakaku: "a", bamen: "all",
    url: "https://coconala.com/services/4201405", kakunin: "2026-10-27", dasu: true,
  },
  {
    id: "coco-yuito-soudan", name: "結糸ゆいと（社労士×精神保健福祉士）",
    setsumei: "障害年金と福祉サービスの相談", ryoukin: "3,000円〜",
    shurui: "soudan", okiba: "coconala", kakaku: "a", bamen: "all",
    url: "https://coconala.com/services/3995812", kakunin: "2026-10-27", dasu: true,
  },
  {
    id: "coco-hitochikara-soudan", name: "社労士事務所ヒトチカラ",
    setsumei: "質問に回答", ryoukin: "1,000円",
    shurui: "soudan", okiba: "coconala", kakaku: "a", bamen: "all",
    url: "https://coconala.com/services/4211931", kakunin: "2026-10-27", dasu: true,
  },
];
