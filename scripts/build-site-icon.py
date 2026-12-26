# python3 scripts/build-site-icon.py  サイトのアイコン(ファビコン)を作る。要るもの: Pillow, numpy
# 元の絵は docs/site-icon/app-icon-1024.png(障害年金のアプリ 1.0.6〜1.0.9 のアイコン。アプリのリポジトリの assets/icon.png と同じ)。
# Google の検索結果では丸く切り抜かれるので、元の絵(星空・光の輪・雲)をそのまま使い、2つだけ直す。
#   1. 絵を 85% に縮めて、紙の角を円のふちから離す。まわりは、元の絵のふちの星空と雲でつなぐ
#   2. ふち(とくに下の白い雲)に青をかけて、白い画面の上でも丸い形が見えるようにする
# すみまで色があり、透明な所は無い。
import io, struct
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
N, K = 1024, 0.85
PAPER = ((318, 100), (690, 150), (828, 335), (742, 903), (203, 800))  # 元の絵の中の、紙の角
BLUE, TINT = np.array([50, 130, 238]) / 255, 0.9

def blur(v, s):
    k = np.exp(-0.5 * (np.arange(-3 * s, 3 * s + 1) / s) ** 2); k /= k.sum()
    v = np.pad(v, ((3 * s,) * 2, (3 * s,) * 2, (0, 0)), mode="edge")
    for axis in (0, 1): v = np.apply_along_axis(lambda row: np.convolve(row, k, "valid"), axis, v)
    return v

def soft(draw, width):
    m = Image.new("L", (N, N), 0); draw(ImageDraw.Draw(m))
    return np.asarray(m.filter(ImageFilter.GaussianBlur(width))).astype(float)[..., None] / 255

def erase(d):
    """ふちに残すと、縮めた絵と二重に見えるもの(大きな星、左の星、左右の光の輪)"""
    d.ellipse((790, -15, 1020, 215), fill=255); d.line((950, 150, 965, 200, 930, 275), fill=255, width=46)
    d.line((905, 250, 950, 330, 955, 400, 925, 480, 880, 560), fill=255, width=90, joint="curve")
    d.line((215, 300, 130, 360, 95, 440, 110, 520), fill=255, width=44, joint="curve"); d.ellipse((85, 130, 175, 240), fill=255)

def master():
    im = Image.open(ROOT / "docs/site-icon/app-icon-1024.png").convert("RGB")
    a = np.asarray(im).astype(float); half = N / 2; y, x = np.mgrid[0:N, 0:N]
    sky = np.median(a[:, :200], axis=1)
    sky = np.stack([np.convolve(np.pad(sky[:, c], 30, mode="edge"), np.ones(61) / 61, "valid") for c in range(3)], 1); sky[500:] = sky[500]
    m = soft(erase, 10); edge = a * (1 - m) + sky[:, None] * m
    n = round(N * K); p = (N - n) // 2; e = n / 2 - 2
    art, inside = np.zeros_like(a), np.zeros((N, N), bool)
    art[p:p + n, p:p + n] = np.asarray(im.resize((n, n), Image.LANCZOS)); inside[p + 2:p + n - 2, p + 2:p + n - 2] = True
    dx, dy = abs(x - half + 0.5), abs(y - half + 0.5)
    # つぎ目の色の差を測って、まわりへなだらかに足す
    seam = (inside & ((dx > e - 26) | (dy > e - 18)))[..., None].astype(float)
    quarter = lambda v: v.reshape(N // 4, 4, N // 4, 4, -1).mean((1, 3))
    gap = blur(quarter((art - edge) * seam), 14) / (blur(quarter(seam), 14) + 1e-4)
    edge += np.stack([np.asarray(Image.fromarray(gap[..., c].astype("float32")).resize((N, N), Image.BICUBIC)) for c in range(3)], 2)
    ramp = lambda v, start: np.clip((e - v) / (e - start), 0, 1)
    cloud = np.clip((y - 470) / 40, 0, 1)
    w = np.minimum(ramp(dx, e - 60) * (1 - cloud) + ramp(dx, e - 20) * cloud, np.where(y < half, ramp(dy, e - 16), ramp(dy, e - 36)))
    w = (w * w * (3 - 2 * w))[..., None]; out = edge * (1 - w) + art * w
    # ふちの青。まん中 72% の円の中は変えない
    t = np.clip((np.hypot(x - half, y - half) / half - 0.72) / 0.28, 0, 1); t = t * t * (3 - 2 * t)
    q = (TINT * t * (0.2 + 0.8 * np.clip((y / N - 0.45) / 0.25, 0, 1)))[..., None]
    return Image.fromarray((out * (1 - q) + out * BLUE * q).clip(0, 255).round().astype("uint8"))

def around_blue(im, strength):
    """小さい絵で、紙がまわりの光にとけないように、紙の外がわだけ青を濃くする"""
    at = [((x - N / 2) * K + N / 2, (y - N / 2) * K + N / 2) for x, y in PAPER]
    m = (1 - soft(lambda d: d.polygon(at, fill=255), 6)) * strength; a = np.asarray(im).astype(float)
    return Image.fromarray((a * (1 - m) + a * np.array([20, 95, 205]) / 255 * m).round().astype("uint8"))

def small(im, size):
    if size <= 48: im = around_blue(im, {16: 0.7, 32: 0.5, 48: 0.35}[size])
    # 16 はブラウザのタブ用(丸く切られない)。まわりを少し落として、紙を大きくする
    if size == 16: im = im.crop((132, 132, N - 132, N - 132))
    out = im.resize((size, size), Image.LANCZOS)
    return out.filter(ImageFilter.UnsharpMask(0.6, 90, 0)) if size <= 48 else out

def png(im):
    b = io.BytesIO(); im.save(b, "PNG", optimize=True); return b.getvalue()

if __name__ == "__main__":
    im = master()
    # /icon.png の URL は変えない。Google は 48 の倍数の正方形を求めている
    for name, size in (("app/icon.png", 192), ("app/icon1.png", 48), ("app/icon2.png", 96), ("app/icon3.png", 144), ("app/apple-icon.png", 180), ("docs/site-icon/icon-512.png", 512)):
        (ROOT / name).write_bytes(png(small(im, size))); print(name, size)
    # 48 を先頭に置く(Next.js は、先頭の大きさを <link> の sizes に書く)
    images = [png(small(im, size)) for size in (48, 32, 16)]
    head, body, at = struct.pack("<HHH", 0, 1, 3), b"", 6 + 16 * 3
    for size, data in zip((48, 32, 16), images):
        head += struct.pack("<BBBBHHII", size, size, 0, 0, 1, 24, len(data), at + len(body)); body += data
    (ROOT / "app/favicon.ico").write_bytes(head + body); print("app/favicon.ico 16 32 48")
