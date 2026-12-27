from PIL import Image
from collections import deque
import os

SRC = r"C:\Users\demowiq\Downloads\макеты"
OUT = r"C:\Users\demowiq\Desktop\belarus\public\assets"


def color_dist(a, b):
    return abs(a[0] - b[0]) + abs(a[1] - b[1]) + abs(a[2] - b[2])


def knock_out(im, thresh=36):
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()
    samples = [px[0, 0], px[w - 1, 0], px[0, h - 1], px[w - 1, h - 1]]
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
            r > 232 and g > 218 and b > 198 and color_dist((r, g, b), (254, 246, 238)) < 58
        ):
            px[x, y] = (r, g, b, 0)
            q.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
    return im


def xspan(im, y0, y1, x1=90):
    px = im.convert("RGB").load()
    xs = []
    for y in range(y0, y1 + 1):
        for x in range(0, x1):
            r, g, b = px[x, y]
            if not (r > 235 and g > 220 and b > 200):
                xs.append(x)
    return (min(xs), max(xs)) if xs else None


chat = Image.open(os.path.join(SRC, "Чат семья.png")).convert("RGBA")
print("mama x", xspan(chat, 352, 404, 80))
print("papa x", xspan(chat, 466, 518, 80))

mx0, mx1 = xspan(chat, 352, 404, 70)
px0, px1 = xspan(chat, 466, 518, 70)
mama = knock_out(chat.crop((mx0, 352, mx1 + 1, 405))).resize((96, 96), Image.Resampling.LANCZOS)
papa = knock_out(chat.crop((px0, 466, px1 + 1, 519))).resize((96, 96), Image.Resampling.LANCZOS)
mama.save(os.path.join(OUT, "avatar-mama-chat.png"))
papa.save(os.path.join(OUT, "avatar-papa-chat.png"))
mama.save(os.path.join(OUT, "avatar-mama.png"))

chats = Image.open(os.path.join(SRC, "Чаты.png")).convert("RGBA")
print("family list x", xspan(chats, 304, 367, 120))
print("parent list x", xspan(chats, 417, 484, 120))
fx0, fx1 = xspan(chats, 304, 367, 120)
px0, px1 = xspan(chats, 417, 484, 120)
fam = chats.crop((fx0, 304, fx1 + 1, 368))
fam.save(os.path.join(OUT, "avatar-family.png"))
parent = chats.crop((px0, 417, px1 + 1, 485))
parent.save(os.path.join(OUT, "avatar-parent-chat.png"))

# child from family group: lower-center of family avatar
fw, fh = fam.size
child = knock_out(fam.crop((int(fw * 0.28), int(fh * 0.38), int(fw * 0.78), fh))).resize((96, 96), Image.Resampling.LANCZOS)
child.save(os.path.join(OUT, "avatar-girl-chat.png"))

home = Image.open(os.path.join(SRC, "Гл. экран взрослого.png")).convert("RGBA")
print("home avatar x", xspan(home, 108, 171, 120))
hx0, hx1 = xspan(home, 108, 171, 120)
home.crop((hx0, 108, hx1 + 1, 172)).resize((128, 128), Image.Resampling.LANCZOS).save(os.path.join(OUT, "avatar-default.png"))

famscr = Image.open(os.path.join(SRC, "Профиль Сям'я.png")).convert("RGBA")
print("artem x", xspan(famscr, 427, 477, 100))
print("mama fam x", xspan(famscr, 507, 560, 100))
ax0, ax1 = xspan(famscr, 427, 477, 100)
mx0, mx1 = xspan(famscr, 507, 560, 100)
famscr.crop((ax0, 427, ax1 + 1, 478)).resize((96, 96), Image.Resampling.LANCZOS).save(os.path.join(OUT, "avatar-artem.png"))
famscr.crop((mx0, 507, mx1 + 1, 561)).resize((96, 96), Image.Resampling.LANCZOS).save(os.path.join(OUT, "avatar-mama.png"))

wel = Image.open(os.path.join(SRC, "При открытии.png")).convert("RGBA")
wel.crop((0, 580, 393, 770)).save(os.path.join(OUT, "heart-decor.png"))

det = Image.open(os.path.join(SRC, "Семейные детализитованное.png")).convert("RGBA")
knock_out(det.crop((312, 4, 393, 112)), 26).save(os.path.join(OUT, "doodle-tr.png"))
knock_out(det.crop((0, 772, 86, 852)), 26).save(os.path.join(OUT, "doodle-bl.png"))
knock_out(det.crop((310, 760, 393, 852)), 26).save(os.path.join(OUT, "doodle-br.png"))
knock_out(det.crop((28, 4, 92, 58)), 26).save(os.path.join(OUT, "doodle-tl.png"))
print("saved")
