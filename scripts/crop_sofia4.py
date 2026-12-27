from PIL import Image
import os

SRC = r"C:\Users\demowiq\Downloads\макеты"
OUT = r"C:\Users\demowiq\Desktop\belarus\public\assets"
chat = Image.open(os.path.join(SRC, "Чат семья.png")).convert("RGBA")
px = chat.load()

def not_bg(c):
    r, g, b = c[:3]
    return not (r > 238 and g > 224 and b > 206)

xs, ys = [], []
for y in range(68, 150):
    for x in range(48, 140):
        if not_bg(px[x, y]):
            xs.append(x); ys.append(y)
print(min(xs), min(ys), max(xs), max(ys))
header = chat.crop((min(xs), min(ys), max(xs)+1, max(ys)+1))
header.save(os.path.join(OUT, "avatar-family-chat.png"))
print("header", header.size)
hw, hh = header.size
# girl occupies lower-middle
girl = header.crop((int(hw*0.32), int(hh*0.42), int(hw*0.70), int(hh*0.98)))
girl.resize((96, 96), Image.Resampling.LANCZOS).save(os.path.join(OUT, "avatar-sofia.png"))

home = Image.open(os.path.join(SRC, "Гл. экран взрослого.png")).convert("RGBA")
# tighter circle, avoid greeting text
home.crop((26, 112, 78, 168)).resize((128, 128), Image.Resampling.LANCZOS).save(os.path.join(OUT, "avatar-default.png"))
print("ok")
