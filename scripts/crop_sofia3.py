from PIL import Image
import os

OUT = r"C:\Users\demowiq\Desktop\belarus\public\assets"
SRC = r"C:\Users\demowiq\Downloads\макеты"

header = Image.open(os.path.join(OUT, "avatar-family-chat.png")).convert("RGBA")
print(header.size)
# save several candidate crops
cands = [
    (26, 30, 54, 68),
    (28, 34, 52, 68),
    (24, 32, 56, 70),
    (30, 36, 50, 68),
]
for i, box in enumerate(cands):
    header.crop(box).resize((96, 96), Image.Resampling.LANCZOS).save(os.path.join(OUT, f"sofia-cand-{i}.png"))

home = Image.open(os.path.join(SRC, "Гл. экран взрослого.png")).convert("RGBA")
home.crop((24, 110, 80, 170)).resize((128, 128), Image.Resampling.LANCZOS).save(os.path.join(OUT, "avatar-default.png"))
print("ok")
