/* 画面を描く前に、この端末に下書きがあるかだけを見る、ごく短いスクリプト(2026-12-19)。
   部品が届いてから分かると、そこで画面がずれたり、もう1ページ読むぶん待たせたりするため。
   見るのは「あるか・ないか」だけ。中身は読み取らず、どこにも送らない。動かなくても、あとから部品が同じことをする。 */
import { STORAGE_KEY, STORAGE_KEY_V1, STORAGE_KEY_V2 } from "@/lib/moushitatesho-storage";

const HAS = `[${[STORAGE_KEY, STORAGE_KEY_V2, STORAGE_KEY_V1].map((k) => JSON.stringify(k)).join(",")}].some(function(k){return localStorage.getItem(k)})`;

/* はじめの画面。下書きがあるときは「前回の続きがあります」の枠の高さを、先に空けておく(moushitatesho.css の [data-draft]) */
export const MARK_DRAFT = `(function(){try{if(${HAS})document.currentScript.closest(".mt-start").setAttribute("data-draft","")}catch(e){}})()`;

/* 印刷の画面。下書きが無いのに直接開いたときは、すぐ入力の画面へ移る */
export const LEAVE_WITHOUT_DRAFT = `(function(){try{if(window.name.indexOf("moushitatesho:")!==0&&!${HAS})location.replace("/dougu/moushitatesho")}catch(e){}})()`;
