# python3 scripts/build-site-icon.py  サイトのアイコン(ファビコン)を作る。要るもの: Pillow, numpy
# 元の絵は docs/site-icon/app-icon-1024.png(障害年金のアプリ 1.0.6〜1.0.9 のアイコン。アプリのリポジトリの assets/icon.png と同じ)。
# Google の検索結果では丸く切り抜かれるので、紙の角がまん中の円(直径 70%)に入るように 80% に縮め、
# まわりは絵の空の色(上の青 → まん中の青)でうめる。すみまで色があり、透明な所は無い。
import io, struct
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
N, K = 1024, 0.80
PAPER = ((318, 100), (690, 150), (828, 335), (742, 903), (203, 800))  # 元の絵の中の、紙の角

def master():
    im = Image.open(ROOT / "docs/site-icon/app-icon-1024.png").convert("RGB")
    a = np.asarray(im).astype(float)
    top, mid = np.median(a[:40].reshape(-1, 3), 0), np.median(a[430:560, 20:90].reshape(-1, 3), 0)
    y = np.linspace(0, 1, N)[:, None, None]
    out = Image.fromarray(np.broadcast_to(top * (1 - y) + mid * y, (N, N, 3)).round().astype("uint8"))
    n = round(N * K); p = (N - n) // 2; corners = [(x * K, y * K) for x, y in PAPER]
    def around(width, blur):
        m = Image.new("L", (n, n), 0); d = ImageDraw.Draw(m)
        d.polygon(corners, fill=255); d.line(corners + corners[:2], fill=255, width=width, joint="curve")
        return m.filter(ImageFilter.GaussianBlur(blur))
    mask = around(100, 24)          # 紙のまわりの光は、背景へなじませる
    mask.paste(0, (0, 0, n, 2)); mask.paste(0, (0, n - 2, n, n))
    mask = ImageChops.lighter(mask, around(30, 5))  # 紙そのものは、うすくしない
    out.paste(im.resize((n, n), Image.LANCZOS), (p, p), mask)
    return out

def small(im, size):
    out = im.resize((size, size), Image.LANCZOS)
    return out.filter(ImageFilter.UnsharpMask(0.6, 90, 0)) if size <= 48 else out

def png(im):
    b = io.BytesIO(); im.save(b, "PNG", optimize=True); return b.getvalue()

if __name__ == "__main__":
    im = master()
    # /icon.png の URL は変えない。Google は 48 の倍数の正方形を求めている
    for name, size in (("app/icon.png", 192), ("app/icon1.png", 48), ("app/icon2.png", 96), ("app/icon3.png", 144), ("app/apple-icon.png", 180), ("docs/site-icon/icon-512.png", 512)):
        (ROOT / name).write_bytes(png(small(im, size))); print(name, size)
    # 16 はブラウザのタブ用(丸く切られない)。何の絵か分かるように、まわりを少し落として紙を大きくする
    # 48 を先頭に置く(Next.js は、先頭の大きさを <link> の sizes に書く)
    images = [png(small(im, 48)), png(small(im, 32)), png(small(im.crop((132, 132, 892, 892)), 16))]
    head, body, at = struct.pack("<HHH", 0, 1, 3), b"", 6 + 16 * 3
    for size, data in zip((48, 32, 16), images):
        head += struct.pack("<BBBBHHII", size, size, 0, 0, 1, 24, len(data), at + len(body)); body += data
    (ROOT / "app/favicon.ico").write_bytes(head + body); print("app/favicon.ico 16 32 48")
