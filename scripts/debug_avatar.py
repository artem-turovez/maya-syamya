from PIL import Image
home = Image.open(r"C:\Users\demowiq\Downloads\макеты\Гл. экран взрослого.png").convert("RGBA")
home.crop((18, 100, 110, 185)).resize((276, 255), Image.Resampling.NEAREST).save(r"C:\Users\demowiq\Desktop\belarus\public\assets\avatar-debug.png")
print(home.size)
