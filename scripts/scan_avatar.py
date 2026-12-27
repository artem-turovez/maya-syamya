from PIL import Image
home = Image.open(r"C:\Users\demowiq\Downloads\макеты\Гл. экран взрослого.png").convert("RGBA")
px = home.load()
for y in (120, 140, 160):
    row = []
    for x in range(18, 110):
        r,g,b = px[x,y][:3]
        row.append(f"{x}:{r},{g},{b}")
    print("y", y)
    print(" ".join(row[::4]))
