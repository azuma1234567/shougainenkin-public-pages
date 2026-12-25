/* 文字をコピーする。できたら true。
   新しいやり方(navigator.clipboard)が使えないアプリの中のブラウザなどでは、古いやり方(execCommand)を試す。 */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch { /* 使えない・断られた。下の古いやり方へ */ }
  const area = document.createElement("textarea"), before = document.activeElement;
  try {
    area.value = text;
    area.readOnly = true;     // 画面のキーボードを出さない
    area.style.cssText = "position:fixed;top:0;opacity:0";
    document.body.append(area);
    area.select();
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    area.remove();
    if (before instanceof HTMLElement) before.focus({ preventScroll: true });
  }
}
