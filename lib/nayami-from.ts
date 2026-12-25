/* カードから来た人の目印。行き先のアドレスに ?from=nayami を付ける(個人の情報は入れない)。
   着いた先が対象のコラムでも、この目印があれば、そのページではカードを出さない。 */
export const withFrom = (href: string): string => { const [path, hash] = href.split("#"); return `${path}?from=nayami${hash ? `#${hash}` : ""}`; };
