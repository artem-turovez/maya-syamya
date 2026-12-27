from PIL import Image
import os

OUT = r"C:\Users\demowiq\Desktop\belarus\public\assets"
SRC = r"C:\Users\demowiq\Downloads\макеты"

header = Image.open(os.path.join(OUT, "avatar-family-chat.png")).convert("RGBA")
print("header", header.size)
# girl face only, lower center
cands = [
    (26, 40, 50, 72),
    (28, 42, 48, 70),
    (24, 38, 52, 74),
    (27, 41, 49, 71),
]
for i, box in enumerate(cands):
    header.crop(box).resize((96, 96), Image.Resampling.NEAREST).save(os.path.join(OUT, f"sofia-try-{i}.png"))

home = Image.open(os.path.join(SRC, "Гл. экран взрослого.png")).convert("RGBA")
home.crop((22, 108, 82, 172)).resize((128, 128), Image.Resampling.LANCZOS).save(os.path.join(OUT, "avatar-default-try.png"))

# recrop family chat header a bit tighter on left
chat = Image.open(os.path.join(SRC, "Чат семья.png")).convert("RGBA")
chat.crop((70, 74, 140, 150)).save(os.path.join(OUT, "avatar-family-chat-try.png"))
print("ok")
