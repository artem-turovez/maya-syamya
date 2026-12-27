from PIL import Image
import os

SRC = r"C:\Users\demowiq\Downloads\макеты"
OUT = r"C:\Users\demowiq\Desktop\belarus\public\assets"

home = Image.open(os.path.join(SRC, "Гл. экран взрослого.png")).convert("RGBA")
home.crop((23, 109, 86, 171)).resize((128, 128), Image.Resampling.LANCZOS).save(os.path.join(OUT, "avatar-default.png"))

fam = Image.open(os.path.join(OUT, "avatar-family.png")).convert("RGBA")
fam.crop((24, 28, 54, 62)).resize((96, 96), Image.Resampling.LANCZOS).save(os.path.join(OUT, "avatar-sofia.png"))

login = Image.open(os.path.join(SRC, "Вход.png")).convert("RGBA")
login.crop((0, 590, 393, 760)).save(os.path.join(OUT, "heart-login.png"))

det = Image.open(os.path.join(SRC, "Семейные детализитованное.png")).convert("RGBA")
det.crop((318, 6, 393, 108)).save(os.path.join(OUT, "doodle-tr.png"))
det.crop((18, 6, 78, 52)).save(os.path.join(OUT, "doodle-tl.png"))
det.crop((0, 786, 78, 852)).save(os.path.join(OUT, "doodle-bl.png"))
det.crop((318, 778, 393, 852)).save(os.path.join(OUT, "doodle-br.png"))
print("ok")
