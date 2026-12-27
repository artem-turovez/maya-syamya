from PIL import Image
import os
SRC = r"C:\Users\demowiq\Downloads\макеты"
OUT = r"C:\Users\demowiq\Desktop\belarus\public\assets"
chat = Image.open(os.path.join(SRC, "Чат семья.png")).convert("RGBA")
chat.crop((40, 60, 145, 155)).resize((210, 190), Image.Resampling.NEAREST).save(os.path.join(OUT, "header-view.png"))
print("ok")
