from PIL import Image
import os

SRC = r"C:\Users\demowiq\Downloads\макеты"
OUT = r"C:\Users\demowiq\Desktop\belarus\public\assets"

home = Image.open(os.path.join(SRC, "Гл. экран взрослого.png")).convert("RGBA")
home.crop((22, 108, 90, 172)).resize((128, 128), Image.Resampling.LANCZOS).save(os.path.join(OUT, "avatar-default.png"))

fam = Image.open(os.path.join(OUT, "avatar-family.png")).convert("RGBA")
w, h = fam.size
print("family size", w, h)
# girl is lower-center of the family group
girl = fam.crop((int(w * 0.30), int(h * 0.42), int(w * 0.72), h))
girl = girl.resize((96, 96), Image.Resampling.LANCZOS)
girl.save(os.path.join(OUT, "avatar-sofia.png"))

login = Image.open(os.path.join(SRC, "Вход.png")).convert("RGBA")
login.crop((0, 545, 393, 852)).save(os.path.join(OUT, "heart-login.png"))

tasks = Image.open(os.path.join(SRC, "Семейные задания.png")).convert("RGBA")
# decorative corners
tasks.crop((300, 8, 393, 110)).save(os.path.join(OUT, "doodle-tr.png"))
tasks.crop((0, 8, 70, 70)).save(os.path.join(OUT, "doodle-tl.png"))
tasks.crop((0, 740, 90, 852)).save(os.path.join(OUT, "doodle-bl.png"))
tasks.crop((300, 740, 393, 852)).save(os.path.join(OUT, "doodle-br.png"))
print("done")
