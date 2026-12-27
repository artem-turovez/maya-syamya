from PIL import Image
import os

OUT = r"C:\Users\demowiq\Desktop\belarus\public\assets"
SRC = r"C:\Users\demowiq\Downloads\макеты"
header = Image.open(os.path.join(OUT, "avatar-family-chat.png")).convert("RGBA")
boxes = [
    (30, 44, 46, 66),
    (31, 45, 45, 65),
    (29, 43, 47, 68),
    (32, 46, 44, 64),
]
for i, box in enumerate(boxes):
    header.crop(box).resize((128, 128), Image.Resampling.NEAREST).save(os.path.join(OUT, f"sofia-face-{i}.png"))

home = Image.open(os.path.join(SRC, "Гл. экран взрослого.png")).convert("RGBA")
# scan green circle
px = home.load()
xs, ys = [], []
for y in range(100, 185):
    for x in range(10, 100):
        r, g, b = px[x, y][:3]
        if g > 120 and g > r + 20 and g > b + 10 and r < 180:
            xs.append(x); ys.append(y)
print("green", min(xs), min(ys), max(xs), max(ys))
pad = 2
home.crop((min(xs)-pad, min(ys)-pad, max(xs)+1+pad, max(ys)+1+pad)).resize((128, 128), Image.Resampling.LANCZOS).save(os.path.join(OUT, "avatar-default-try2.png"))
print("ok")
