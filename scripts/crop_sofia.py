from PIL import Image
import os

SRC = r"C:\Users\demowiq\Downloads\макеты"
OUT = r"C:\Users\demowiq\Desktop\belarus\public\assets"

chat = Image.open(os.path.join(SRC, "Чат семья.png")).convert("RGBA")
px = chat.load()
w, h = chat.size

def not_bg(c):
    r, g, b = c[:3]
    return not (r > 235 and g > 220 and b > 200)

# header avatar band around y 50-140, x 30-140
xs, ys = [], []
for y in range(40, 150):
    for x in range(30, 150):
        if not_bg(px[x, y]):
            xs.append(x)
            ys.append(y)
print("header bounds", min(xs), min(ys), max(xs), max(ys))
box = (min(xs), min(ys), max(xs) + 1, max(ys) + 1)
header = chat.crop(box)
header.save(os.path.join(OUT, "avatar-family.png"))
print("header size", header.size)

# girl is lower center of header
hw, hh = header.size
girl = header.crop((int(hw * 0.28), int(hh * 0.42), int(hw * 0.74), hh))
girl.resize((96, 96), Image.Resampling.LANCZOS).save(os.path.join(OUT, "avatar-sofia.png"))

home = Image.open(os.path.join(SRC, "Гл. экран взрослого.png")).convert("RGBA")
home.crop((24, 110, 84, 170)).resize((128, 128), Image.Resampling.LANCZOS).save(os.path.join(OUT, "avatar-default.png"))
print("saved")
