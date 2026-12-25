/* カードから来た人の目印。行き先のアドレスに ?from=nayami(悩みのカード)か ?from=tanomu(社労士に頼むカード)を付ける(個人の情報は入れない)。
   着いた先が対象のコラムでも、この目印があれば、そのページではカードを出さない。 */
export type CardFrom = "nayami" | "tanomu";
export const withFrom = (href: string, from: CardFrom = "nayami"): string => { const [path, hash] = href.split("#"); return `${path}?from=${from}${hash ? `#${hash}` : ""}`; };
export const cameFromCard = (search: string): boolean => ["nayami", "tanomu"].includes(new URLSearchParams(search).get("from") ?? "");
