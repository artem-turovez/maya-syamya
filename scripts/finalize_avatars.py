from PIL import Image, ImageDraw
import os

OUT = r"C:\Users\demowiq\Desktop\belarus\public\assets"
SRC = r"C:\Users\demowiq\Downloads\макеты"

# Sofia: circular crop of the girl face from family chat header
header = Image.open(os.path.join(OUT, "avatar-family-chat.png")).convert("RGBA")
face = header.crop((30, 44, 46, 66)).resize((128, 128), Image.Resampling.LANCZOS)
mask = Image.new("L", (128, 128), 0)
ImageDraw.Draw(mask).ellipse((2, 2, 126, 126), fill=255)
out = Image.new("RGBA", (128, 128), (254, 246, 238, 255))
out.paste(face, (0, 0))
out.putalpha(mask)
# keep peach bg inside circle
bg = Image.new("RGBA", (128, 128), (254, 246, 238, 255))
bg.paste(out, (0, 0), out)
bg.save(os.path.join(OUT, "avatar-sofia.png"))

home = Image.open(os.path.join(SRC, "Гл. экран взрослого.png")).convert("RGBA")
px = home.load()
# find leftmost green circle only
xs, ys = [], []
for y in range(104, 180):
    for x in range(16, 92):
        r, g, b = px[x, y][:3]
        if 70 < g < 190 and g > r + 25 and g > b + 15:
            xs.append(x); ys.append(y)
print("circle", min(xs), min(ys), max(xs), max(ys), "size", max(xs)-min(xs)+1, max(ys)-min(ys)+1)
box = (min(xs), min(ys), max(xs)+1, max(ys)+1)
crop = home.crop(box).resize((128, 128), Image.Resampling.LANCZOS)
mask = Image.new("L", (128, 128), 0)
ImageDraw.Draw(mask).ellipse((1, 1, 127, 127), fill=255)
circ = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
circ.paste(crop, (0, 0))
circ.putalpha(mask)
circ.save(os.path.join(OUT, "avatar-default.png"))
print("saved")
