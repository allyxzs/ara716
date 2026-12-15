#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (820x460): ECG em papel milimetrado."""
import os

from PIL import Image, ImageDraw, ImageFont

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
FONTES = ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
          "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]
MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"


def fonte(tam, mono=False):
    for caminho in ([MONO] if mono else FONTES):
        if os.path.exists(caminho):
            return ImageFont.truetype(caminho, tam)
    return ImageFont.load_default()


FUNCOES = [("consultarBanco", 42.0), ("redimensionarImagem", 17.5),
           ("renderizarTemplate", 13.5), ("verificarHash", 13.5),
           ("serializarJson", 7.5), ("enviarEmail", 3.0)]


def cena(quadro=11):
    img = Image.new("RGB", (820, 460), (255, 248, 248))
    d = ImageDraw.Draw(img)
    for x in range(0, 821, 20):
        d.line([x, 0, x, 460], fill=(243, 198, 198), width=2 if x % 100 == 0 else 1)
    for y in range(0, 461, 20):
        d.line([0, y, 820, y], fill=(243, 198, 198), width=2 if y % 100 == 0 else 1)
    d.rectangle([0, 0, 820, 12], fill=(192, 57, 43))
    d.text((36, 30), "ARA 716 · Profiler — eletrocardiograma do programa",
           font=fonte(25), fill=(140, 29, 24))
    d.text((36, 66), "2000 ms · 1000 amostras · 132096 KB · gargalo: consultarBanco (42%)",
           font=fonte(17), fill=(91, 35, 51))
    base, passo = 320, 740 / len(FUNCOES)
    pontos = [(40, base)]
    for i, (nome, pct) in enumerate(FUNCOES):
        cx = 40 + passo * (i + 0.5)
        pico = min(190, pct * 4.2)
        pontos += [(cx - 28, base), (cx - 12, base - pico * 0.35), (cx, base - pico),
                   (cx + 14, base + 28), (cx + 28, base)]
        d.text((cx - 24, base - pico - 34), f"{pct}%", font=fonte(17, mono=True), fill=(140, 29, 24))
        curto = nome if len(nome) <= 14 else nome[:13] + "…"
        d.text((cx - 52, base + 48 + (22 if i % 2 else 0)), curto, font=fonte(12, mono=True), fill=(91, 35, 51))
    pontos.append((780, base))
    # traço revelado progressivamente + ponto luminoso na ponta
    limite = 40 + (740 * (quadro + 1) / 12)
    visiveis = [p for p in pontos if p[0] <= limite]
    if len(visiveis) > 1:
        d.line(visiveis, fill=(192, 57, 43), width=4, joint="curve")
        px, py = visiveis[-1]
        d.ellipse([px - 8, py - 8, px + 8, py + 8], fill=(192, 57, 43), outline=(255, 255, 255), width=2)
    d.text((36, 420), "self % por função · 127.0.0.1:7160", font=fonte(15, mono=True), fill=(91, 35, 51))
    return img


def main():
    os.makedirs(os.path.join(RAIZ, "assets"), exist_ok=True)
    cena(11).save(os.path.join(RAIZ, "assets", "print.png"))
    quadros = [cena(i) for i in range(12)]
    quadros[0].save(os.path.join(RAIZ, "assets", "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=140, loop=0)
    print("assets do ARA 716 gerados")


if __name__ == "__main__":
    main()
