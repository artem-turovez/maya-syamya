from PIL import Image
from collections import deque
import os

SRC = r"C:\Users\demowiq\Downloads\макеты"
OUT = r"C:\Users\demowiq\Desktop\belarus\public\assets"


def color_dist(a, b):
    return abs(a[0] - b[0]) + abs(a[1] - b[1]) + abs(a[2] - b[2])


def knock_out(im, thresh=38):
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()
    samples = [px[0, 0], px[w - 1, 0], px[0, h - 1], px[w - 1, h - 1], px[min(2, w - 1), min(2, h - 1)]]
    bg = tuple(sum(s[i] for s in samples) // len(samples) for i in range(3))
    vis = [[False] * w for _ in range(h)]
    q = deque()
    for x in range(w):
        q.append((x, 0))
        q.append((x, h - 1))
    for y in range(h):
        q.append((0, y))
        q.append((w - 1, y))
    while q:
        x, y = q.popleft()
        if x < 0 or y < 0 or x >= w or y >= h or vis[y][x]:
            continue
        vis[y][x] = True
        r, g, b, a = px[x, y]
        if color_dist((r, g, b), bg) <= thresh or (
            r > 232 and g > 218 and b > 198 and color_dist((r, g, b), (254, 246, 238)) < 60
        ):
            px[x, y] = (r, g, b, 0)
            q.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
    return im


def bounds(im, box, pred):
    px = im.convert("RGB").load()
    x0, y0, x1, y1 = box
    xs, ys = [], []
    for y in range(y0, y1):
        for x in range(x0, x1):
            if pred(px[x, y]):
                xs.append(x)
                ys.append(y)
    if not xs:
        return None
    return min(xs), min(ys), max(xs), max(ys)


chat = Image.open(os.path.join(SRC, "Чат семья.png")).convert("RGBA")
print("papa", bounds(chat, (0, 450, 80, 530), lambda c: c[0] < 230 or c[1] < 215 or c[2] < 195))
print("mama", bounds(chat, (0, 340, 80, 420), lambda c: c[0] < 230 or c[1] < 215 or c[2] < 195))
print("family", bounds(chat, (40, 40, 130, 130), lambda c: c[0] < 230 or c[1] < 215 or c[2] < 195))

papa = knock_out(chat.crop((8, 464, 56, 520))).resize((96, 108), Image.Resampling.LANCZOS)
papa.save(os.path.join(OUT, "avatar-papa-chat.png"))
mama = knock_out(chat.crop((8, 350, 56, 406))).resize((96, 108), Image.Resampling.LANCZOS)
mama.save(os.path.join(OUT, "avatar-mama-chat.png"))

fam = chat.crop((48, 48, 112, 112))
fam.save(os.path.join(OUT, "avatar-family.png"))
child = knock_out(chat.crop((66, 76, 102, 114))).resize((80, 88), Image.Resampling.LANCZOS)
child.save(os.path.join(OUT, "avatar-girl-chat.png"))

det = Image.open(os.path.join(SRC, "Семейные детализитованное.png")).convert("RGBA")
knock_out(det.crop((318, 8, 393, 108)), 28).save(os.path.join(OUT, "doodle-tr.png"))
knock_out(det.crop((0, 768, 78, 852)), 28).save(os.path.join(OUT, "doodle-bl.png"))
knock_out(det.crop((318, 768, 393, 852)), 28).save(os.path.join(OUT, "doodle-br.png"))
knock_out(det.crop((36, 8, 96, 62)), 28).save(os.path.join(OUT, "doodle-tl.png"))

wel = Image.open(os.path.join(SRC, "При открытии.png")).convert("RGBA")
wel.crop((0, 430, 393, 770)).save(os.path.join(OUT, "heart-decor.png"))
print("heart", (393, 340))

home = Image.open(os.path.join(SRC, "Гл. экран взрослого.png")).convert("RGBA")
hb = bounds(home, (0, 60, 120, 190), lambda c: c[1] < 190 and c[0] < 180)
print("home avatar", hb)
if hb:
    x0, y0, x1, y1 = hb
    av = home.crop((x0 - 2, y0 - 2, x1 + 3, y1 + 3)).resize((128, 128), Image.Resampling.LANCZOS)
    av.save(os.path.join(OUT, "avatar-default.png"))

famscr = Image.open(os.path.join(SRC, "Профиль Сям'я.png")).convert("RGBA")
print("artem family", bounds(famscr, (10, 430, 90, 530), lambda c: c[0] < 230 or c[1] < 210 or c[2] < 190))
print("mama family", bounds(famscr, (10, 530, 90, 630), lambda c: c[0] < 230 or c[1] < 210 or c[2] < 190))

for name in [
    "papa-try.png",
    "mama-try.png",
    "girl-try.png",
    "doodle-tr-try.png",
    "doodle-bl-try.png",
    "doodle-br-try.png",
    "doodle-tl-try.png",
    "papa-region.png",
    "mama-region.png",
    "girl-region.png",
    "header-region.png",
]:
    path = os.path.join(OUT, name)
    if os.path.exists(path):
        os.remove(path)

print("done")
