from PIL import Image
home = Image.open(r"C:\Users\demowiq\Downloads\макеты\Гл. экран взрослого.png").convert("RGBA")
home.crop((24, 108, 96, 180)).resize((216, 216), Image.Resampling.NEAREST).save(r"C:\Users\demowiq\Desktop\belarus\public\assets\avatar-debug2.png")
Image.open(r"C:\Users\demowiq\Desktop\belarus\public\assets\avatar-default.png").resize((216, 216), Image.Resampling.NEAREST).save(r"C:\Users\demowiq\Desktop\belarus\public\assets\avatar-debug3.png")
print("ok")
