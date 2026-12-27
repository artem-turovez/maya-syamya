# -*- coding: utf-8 -*-
"""Tighten illustration crops and prepare decorative backgrounds."""
from __future__ import annotations

import os
from collections import deque

from PIL import Image, ImageDraw, ImageFilter

SRC = r"C:\Users\demowiq\Downloads\макеты"
OUT = r"C:\Users\demowiq\Desktop\belarus\public\assets"


def color_dist(a, b):
    return abs(a[0] - b[0]) + abs(a[1] - b[1]) + abs(a[2] - b[2])


def knock_out(im: Image.Image, thresh: int = 38) -> Image.Image:
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()
    samples = [px[0, 0], px[w - 1, 0], px[0, h - 1], px[w - 1, h - 1], px[w // 2, 0], px[0, h // 2]]
    bg = tuple(sum(s[i] for s in samples) // len(samples) for i in range(3))
    visited = [[False] * w for _ in range(h)]
    q = deque()
    for x in range(w):
        q.append((x, 0))
        q.append((x, h - 1))
    for y in range(h):
        q.append((0, y))
        q.append((w - 1, y))
    while q:
        x, y = q.popleft()
        if x < 0 or y < 0 or x >= w or y >= h or visited[y][x]:
            continue
        visited[y][x] = True
        r, g, b, a = px[x, y]
        if color_dist((r, g, b), bg) <= thresh or (
            r > 235 and g > 220 and b > 200 and color_dist((r, g, b), (254, 246, 238)) < 55
        ):
            px[x, y] = (r, g, b, 0)
            q.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
    return im


def crop_save(src_name, box, out_name, knock=True, scale=1):
    im = Image.open(os.path.join(SRC, src_name)).convert("RGBA")
    crop = im.crop(box)
    if knock:
        crop = knock_out(crop)
    if scale != 1:
        crop = crop.resize((crop.size[0] * scale, crop.size[1] * scale), Image.Resampling.LANCZOS)
    crop.save(os.path.join(OUT, out_name))
    print("saved", out_name, crop.size)


def heart_decor():
    im = Image.open(os.path.join(SRC, "При открытии.png")).convert("RGBA")
    crop = im.crop((0, 620, 393, 866))
    # Cover leftover footer text with nearby cream so only the illustration remains.
    draw = ImageDraw.Draw(crop)
    draw.rectangle((18, 168, 375, 246), fill=(254, 249, 246, 255))
    crop.save(os.path.join(OUT, "heart-decor.png"))
    print("saved heart-decor.png", crop.size)


def doodles():
    im = Image.open(os.path.join(SRC, "Семейные задания.png")).convert("RGBA")
    knock_out(im.crop((0, 0, 78, 78)), 28).save(os.path.join(OUT, "doodle-tl.png"))
    knock_out(im.crop((310, 0, 393, 90)), 28).save(os.path.join(OUT, "doodle-tr.png"))
    knock_out(im.crop((0, 760, 80, 852)), 28).save(os.path.join(OUT, "doodle-bl.png"))
    knock_out(im.crop((300, 740, 393, 852)), 28).save(os.path.join(OUT, "doodle-br.png"))
    print("saved doodles")


def main():
    os.makedirs(OUT, exist_ok=True)
    crop_save("Профиль Сям'я.png", (30, 404, 86, 462), "avatar-artem.png")
    crop_save("Профиль Сям'я.png", (30, 494, 86, 552), "avatar-mama.png")
    crop_save("Чат семья.png", (6, 456, 54, 510), "avatar-papa-chat.png", scale=2)
    crop_save("Чат семья.png", (6, 636, 54, 690), "avatar-girl-chat.png", scale=2)
    crop_save("Чат семья.png", (8, 336, 54, 390), "avatar-mama-chat.png", scale=2)
    crop_save("Гл. экран взрослого.png", (20, 30, 76, 90), "logo.png")
    crop_save("Гл. экран взрослого.png", (24, 110, 90, 176), "avatar-default.png")
    crop_save("Статья.png", (36, 214, 358, 372), "art-hero-trust.png")
    heart_decor()
    doodles()
    print("done")


if __name__ == "__main__":
    main()
