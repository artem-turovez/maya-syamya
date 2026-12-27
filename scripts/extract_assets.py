# -*- coding: utf-8 -*-
"""Crop original illustrations from 393x852 mockups and knock out cream backgrounds."""
from __future__ import annotations

import os
from collections import deque

from PIL import Image

SRC = r"C:\Users\demowiq\Downloads\макеты"
OUT = r"C:\Users\demowiq\Desktop\belarus\public\assets"

# (filename, crop box L,T,R,B, output name, knock_out)
CROPS = [
    ("Гл. экран взрослого.png", (18, 28, 78, 92), "logo.png", True),
    ("Гл. экран взрослого.png", (22, 108, 92, 178), "avatar-default.png", True),
    ("Гл. экран взрослого.png", (292, 278, 352, 338), "icon-calendar.png", True),
    ("Задания  ребенок.png", (28, 188, 168, 328), "illust-house.png", True),
    ("Задания  ребенок.png", (28, 368, 168, 508), "illust-child.png", True),
    ("Задания  ребенок.png", (28, 548, 168, 688), "illust-trophy.png", True),
    ("Профиль Сям'я.png", (118, 88, 278, 198), "illust-house-lg.png", True),
    ("Профиль Сям'я.png", (28, 268, 92, 338), "icon-progress-cal.png", True),
    ("Профиль Сям'я.png", (28, 398, 92, 468), "avatar-artem.png", True),
    ("Профиль Сям'я.png", (28, 488, 92, 558), "avatar-mama.png", True),
    ("Профиль Сям'я.png", (28, 618, 118, 708), "ach-7days.png", True),
    ("Профиль Сям'я.png", (148, 618, 248, 708), "ach-team.png", True),
    ("Профиль Сям'я.png", (268, 618, 368, 708), "ach-10tasks.png", True),
    ("Статьи.png", (188, 48, 338, 168), "illust-books.png", True),
    ("Статьи.png", (22, 268, 62, 312), "cat-parenting.png", True),
    ("Статьи.png", (198, 268, 242, 312), "cat-psych.png", True),
    ("Статьи.png", (22, 328, 62, 372), "cat-relations.png", True),
    ("Статьи.png", (198, 328, 242, 372), "cat-study.png", True),
    ("Статьи.png", (22, 388, 62, 432), "cat-safety.png", True),
    ("Статьи.png", (198, 388, 242, 432), "cat-games.png", True),
    ("Статьи.png", (22, 448, 62, 492), "cat-future.png", True),
    ("Статьи.png", (198, 448, 242, 492), "cat-pregnancy.png", True),
    ("Статьи.png", (28, 528, 108, 598), "art-trust.png", True),
    ("Статьи.png", (28, 628, 108, 698), "art-stroller.png", True),
    ("Чаты.png", (228, 58, 378, 178), "illust-chats.png", True),
    ("Чаты.png", (28, 288, 108, 368), "avatar-family.png", True),
    ("Чаты.png", (28, 398, 108, 478), "avatar-parent-chat.png", True),
    ("Чаты.png", (28, 508, 108, 588), "avatar-psych.png", True),
    ("Поощрения родитель.png", (22, 168, 128, 268), "illust-trophy-week.png", True),
    ("Поощрения родитель.png", (32, 308, 118, 388), "rew-movie.png", True),
    ("Поощрения родитель.png", (32, 418, 118, 498), "rew-game.png", True),
    ("Поощрения родитель.png", (32, 528, 118, 608), "rew-sleepover.png", True),
    ("Семейные задания.png", (28, 198, 108, 278), "task-broom.png", True),
    ("Семейные задания.png", (28, 308, 108, 388), "task-games.png", True),
    ("Семейные задания.png", (28, 418, 108, 498), "task-walk.png", True),
    ("Семейные задания.png", (28, 528, 108, 608), "task-cook.png", True),
    ("Воспитание.png", (18, 88, 168, 188), "illust-family-read.png", True),
    ("Воспитание.png", (22, 268, 108, 348), "art-hands-heart.png", True),
    ("Воспитание.png", (22, 378, 108, 458), "art-clipboard.png", True),
    ("Воспитание.png", (22, 488, 108, 568), "art-chat.png", True),
    ("Воспитание.png", (22, 608, 108, 698), "art-sprout.png", True),
    ("Статья.png", (28, 208, 365, 378), "art-hero-trust.png", True),
    ("Статья.png", (38, 598, 108, 668), "art-bulb.png", True),
    ("Поиск статей.png", (22, 218, 108, 298), "art-hands-heart2.png", True),
    ("Поиск статей.png", (22, 328, 108, 408), "art-heart-check.png", True),
    ("Поиск статей.png", (22, 448, 108, 528), "art-bubbles.png", True),
    ("Поиск статей.png", (22, 568, 108, 648), "art-sprout2.png", True),
    ("Чат семья.png", (48, 48, 118, 118), "avatar-family-sm.png", True),
    ("Чат семья.png", (8, 338, 52, 388), "avatar-mama-chat.png", True),
    ("Чат семья.png", (8, 458, 52, 508), "avatar-papa-chat.png", True),
    ("Чат семья.png", (8, 638, 52, 688), "avatar-girl-chat.png", True),
    ("При открытии.png", (0, 400, 393, 866), "bg-heart.png", False),
    ("Семейные детализитованное.png", (28, 128, 108, 208), "task-broom-lg.png", True),
]


def color_dist(a, b):
    return abs(a[0] - b[0]) + abs(a[1] - b[1]) + abs(a[2] - b[2])


def knock_out(im: Image.Image, thresh: int = 42) -> Image.Image:
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()
    # sample corners as background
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
        if color_dist((r, g, b), bg) <= thresh or (r > 235 and g > 220 and b > 200 and color_dist((r, g, b), (254, 246, 238)) < 55):
            px[x, y] = (r, g, b, 0)
            q.extend(((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)))
    return im


def main():
    os.makedirs(OUT, exist_ok=True)
    for src_name, box, out_name, do_knock in CROPS:
        path = os.path.join(SRC, src_name)
        im = Image.open(path).convert("RGBA")
        crop = im.crop(box)
        if do_knock:
            crop = knock_out(crop)
        crop.save(os.path.join(OUT, out_name))
        print("saved", out_name, crop.size)
    # also copy decorative backgrounds from welcome screens
    for src_name, out_name in [
        ("При открытии.png", "welcome-bg.png"),
        ("Вход.png", "login-bg.png"),
        ("Выбор семьи.png", "family-choice-bg.png"),
        ("Регистрация.png", "register-bg.png"),
    ]:
        im = Image.open(os.path.join(SRC, src_name)).convert("RGBA")
        # keep only lower decorative illustration by knocking near-white top? just save full for CSS crop
        im.save(os.path.join(OUT, out_name))
    print("done")


if __name__ == "__main__":
    main()
