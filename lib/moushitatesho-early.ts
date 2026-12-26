/* 画面を描く前に、この端末に下書きがあるかだけを見る、ごく短いスクリプト(2026-12-19)。
   部品が届いてから分かると、そこで画面がずれたり、もう1ページ読むぶん待たせたりするため。
   見るのは「あるか・ないか」だけ。中身は読み取らず、どこにも送らない。動かなくても、あとから部品が同じことをする。 */
import { KATA_JS, type Kata } from "@/lib/iriguchi";
import { STORAGE_KEY, STORAGE_KEY_V1, STORAGE_KEY_V2 } from "@/lib/moushitatesho-storage";

const HAS = `[${[STORAGE_KEY, STORAGE_KEY_V2, STORAGE_KEY_V1].map((k) => JSON.stringify(k)).join(",")}].some(function(k){return localStorage.getItem(k)})`;

/* はじめの画面のいちばん上。
   - 下書きがあるときは「前回の続きがあります」の枠の高さを、先に空けておく(moushitatesho.css の [data-draft])
   - data-mada は、上の部品がそろうまでの印(下の SOROTTA が外す)
   - 開いた端末を見分けて、.mt に印を付ける(data-kata。lib/iriguchi.ts)。いつもの形(hoka)のときは付けない */
export const MARK_START = `(function(){var s=document.currentScript;try{if(${HAS})s.closest(".mt-start").setAttribute("data-draft","")}catch(e){}try{var k=${KATA_JS};if(k!=="hoka"){var m=s.closest(".mt");m.setAttribute("data-kata",k);m.setAttribute("data-mada","")}}catch(e){}})()`;

/* 入口の出し分け(2026-12-26)。すぐ前の空の入れ物に中身を入れる。画面を描く前に済むので、ちらつかず、下もずれない。
   中身は HTML の本文に書かず、このスクリプトだけが持つ。検索エンジンが読む本文は、いつもの形のまま変わらない。
   部品が動きはじめたら、同じ形の部品に置きかわる(components/tools/MoushitateshoTool.tsx) */
const js = (value: string) => JSON.stringify(value).replace(/</g, "\\u003c");
const when = (kata: Exclude<Kata, "hoka"> | null, run: string) =>
  `(function(){try{var s=document.currentScript,k=s.closest(".mt").getAttribute("data-kata");if(${kata ? `k==="${kata}"` : "k"}){${run}}}catch(e){}})()`;
export const fillSlot = (kata: Exclude<Kata, "hoka">, html: string) => when(kata, `s.previousElementSibling.innerHTML=${js(html)}`);
/* ボタンの字だけを変える。outline は、白地に線のボタンにするとき */
export const nameButton = (kata: Exclude<Kata, "hoka"> | null, text: string, outline = false) =>
  when(kata, `var b=s.parentNode.querySelector("button");b.textContent=${js(text)};${outline ? 'b.classList.add("kz-button-outline")' : ""}`);

/* 導入の文より上に来る部品が、全部 HTML から読めた。ここまでは、導入の文を見せない(2026-12-26)。
   遅い端末では、ページを途中まで読んだ所で描くことがある。導入の文が先に出て、あとから入る枠に押されて下へとぶのを防ぐ */
export const SOROTTA = `(function(){try{document.currentScript.closest(".mt").removeAttribute("data-mada")}catch(e){}})()`;

/* 印刷の画面。下書きが無いのに直接開いたときは、すぐ入力の画面へ移る */
export const LEAVE_WITHOUT_DRAFT = `(function(){try{if(window.name.indexOf("moushitatesho:")!==0&&!${HAS})location.replace("/dougu/moushitatesho")}catch(e){}})()`;
