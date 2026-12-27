from PIL import Image
import os

SRC = r"C:\Users\demowiq\Downloads\макеты"
OUT = r"C:\Users\demowiq\Desktop\belarus\public\assets"


def rows(path, x0, x1, pred, min_count=8):
    im = Image.open(path).convert("RGB")
    px = im.load()
    w, h = im.size
    print("FILE", os.path.basename(path), im.size)
    active = False
    start = 0
    for y in range(h):
        count = sum(1 for x in range(x0, min(x1, w)) if pred(px[x, y]))
        if count >= min_count and not active:
            active = True
            start = y
        elif count < min_count and active:
            active = False
            print(f"  band y {start}-{y-1} h={y-start}")
    if active:
        print(f"  band y {start}-{h-1}")


def not_bg(c):
    r, g, b = c
    return not (r > 235 and g > 220 and b > 200)


wel = os.path.join(SRC, "При открытии.png")
print("WELCOME buttons/heart")
rows(wel, 40, 350, lambda c: c[1] > 140 and c[0] < 160, 20)  # green button
rows(wel, 40, 350, lambda c: c[0] > 200 and c[1] < 170 and c[2] < 160, 20)  # coral
rows(wel, 0, 393, not_bg, 30)

print("CHAT left avatars")
chat = os.path.join(SRC, "Чат семья.png")
rows(chat, 0, 70, not_bg, 10)

print("CHATS list avatars")
rows(os.path.join(SRC, "Чаты.png"), 20, 110, not_bg, 12)

print("HOME avatar")
rows(os.path.join(SRC, "Гл. экран взрослого.png"), 10, 100, lambda c: c[1] < 190 and c[0] < 170, 8)

print("FAMILY members")
rows(os.path.join(SRC, "Профиль Сям'я.png"), 20, 90, not_bg, 10)
