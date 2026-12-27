from PIL import Image
import os

OUT = r"C:\Users\demowiq\Desktop\belarus\public\assets"
SRC = r"C:\Users\demowiq\Downloads\макеты"
home = Image.open(os.path.join(SRC, "Гл. экран взрослого.png")).convert("RGBA")
crop = home.crop((20, 104, 102, 182))
crop.resize((128, 128), Image.Resampling.LANCZOS).save(os.path.join(OUT, "avatar-default.png"))
crop.resize((246, 234), Image.Resampling.NEAREST).save(os.path.join(OUT, "avatar-debug4.png"))
print(crop.size)
