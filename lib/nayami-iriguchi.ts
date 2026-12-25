import { CHITEN, type ChitenId } from "@/data/nayami-chiten";
import { NAYAMI_IRIGUCHI } from "@/data/nayami-iriguchi";
import { COLUMNS } from "@/lib/columns";

/* そのコラムのカードに出す中身を決める(サーバー側だけで使う)。
   1. data/nayami-iriguchi.ts に個別の指定があれば、それをそのまま使う(kobetsu)。
   2. 無ければ、data/nayami-chiten.ts の地点の型を使う。
      - 悩みの行き先が、開いている記事と同じか、今は無いコラムなら、その場所に予備1(だめなら予備2)を出す。
      - どれでもない方の行き先が、開いている記事と同じなら、hokaJishin を使う。
   3. どの地点にも入っていないコラムには、カードを出さない(null)。
   悩みが3つそろわない・どれでもない方の行き先が無いときは、ビルドを止める。 */
export type NayamiCardData = {
  chiten: ChitenId;
  kobetsu: boolean;
  items: { id: string; text: string; href: string }[];
  hoka: { short: string; href: string };
};

const column = (slug: string) => `/columns/${slug}`;

export function nayamiCardData(slug: string): NayamiCardData | null {
  const chiten = (Object.keys(CHITEN) as ChitenId[]).find((id) => CHITEN[id].slugs.includes(slug));
  if (!chiten) return null;

  const own = NAYAMI_IRIGUCHI[slug];
  if (own) return { chiten, kobetsu: true, items: own.nayami.map(({ id, text, to }) => ({ id, text, href: to })), hoka: { short: own.hoka.short, href: own.hoka.to } };

  const kata = CHITEN[chiten].kata;
  if (!kata) return null;
  const usable = ({ to }: { to: string }) => to !== slug && COLUMNS.some((item) => item.slug === to);
  const yobi = kata.yobi.map((item, index) => ({ ...item, id: `${chiten}_yobi${index + 1}` })).filter(usable);
  const items = kata.nayami
    .map((item, index) => ({ ...item, id: `${chiten}${index + 1}` }))
    .map((item) => (usable(item) ? item : yobi.shift()))
    .flatMap((item) => (item ? [{ id: item.id, text: item.text, href: column(item.to) }] : []));
  const hoka = [kata.hoka, kata.hokaJishin].find((item) => item && usable(item));
  if (items.length !== 3 || !hoka) throw new Error(`悩みのカードの中身がそろいません: ${slug}(地点 ${chiten})`);
  return { chiten, kobetsu: false, items, hoka: { short: hoka.short, href: column(hoka.to) } };
}
