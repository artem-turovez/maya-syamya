from PIL import Image
import os

SRC = r"C:\Users\demowiq\Downloads\макеты"
OUT = r"C:\Users\demowiq\Desktop\belarus\public\assets"

chats = Image.open(os.path.join(SRC, "Чаты.png")).convert("RGBA")
chats.crop((38, 304, 115, 368)).save(os.path.join(OUT, "avatar-family.png"))

chat = Image.open(os.path.join(SRC, "Чат семья.png")).convert("RGBA")
header = chat.crop((50, 72, 128, 142))
header.save(os.path.join(OUT, "avatar-family-chat.png"))
hw, hh = header.size
girl = header.crop((int(hw * 0.30), int(hh * 0.40), int(hw * 0.72), int(hh * 0.98)))
girl.resize((96, 96), Image.Resampling.LANCZOS).save(os.path.join(OUT, "avatar-sofia.png"))

home = Image.open(os.path.join(SRC, "Гл. экран взрослого.png")).convert("RGBA")
home.crop((24, 110, 82, 170)).resize((128, 128), Image.Resampling.LANCZOS).save(os.path.join(OUT, "avatar-default.png"))
print(header.size)
