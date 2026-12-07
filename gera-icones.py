#!/usr/bin/env python3
# gera-icones.py — gera a identidade visual do Entregador de Sonhos 3D.
# Desenha com PIL (sem assets externos): céu índigo "Noite Acolhedora",
# lua dourada com halo, estrelas, cidade com janelas âmbar e o pequeno
# entregador voando com o sonho luminoso. Saída em icons/.
# Uso: python3 gera-icones.py
import math
import random
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

BASE = Path(__file__).resolve().parent
OUT = BASE / "icons"
OUT.mkdir(exist_ok=True)

random.seed(20261207)


def gradiente(w, h):
    # céu índigo profundo -> azul-petróleo -> brilho quente no horizonte
    topo = (8, 12, 32)
    meio = (26, 35, 64)
    base = (58, 42, 74)
    img = Image.new("RGB", (w, h))
    px = img.load()
    for y in range(h):
        t = y / max(h - 1, 1)
        if t < 0.55:
            f = t / 0.55
            c = tuple(int(topo[i] + (meio[i] - topo[i]) * f) for i in range(3))
        else:
            f = (t - 0.55) / 0.45
            c = tuple(int(meio[i] + (base[i] - meio[i]) * f) for i in range(3))
        for x in range(w):
            px[x, y] = c
    return img


def halo(img, cx, cy, raio, cor, intensidade=1.0):
    # brilho radial suave (camadas concêntricas com alfa decrescente)
    camada = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(camada)
    passos = 24
    for i in range(passos, 0, -1):
        r = raio * i / passos
        alfa = int(10 * intensidade * (1 - i / passos) + 2)
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=cor + (alfa,))
    img.alpha_composite(camada)


def estrelas(d, w, h, n=42, ymin=0.04, ymax=0.55):
    for _ in range(n):
        x = random.uniform(0.03, 0.97) * w
        y = random.uniform(ymin, ymax) * h
        r = random.uniform(0.004, 0.011) * w
        brilho = random.randint(150, 255)
        cor = (brilho, brilho, min(255, brilho + 20))
        d.ellipse([x - r, y - r, x + r, y + r], fill=cor)


def cidade(d, w, h):
    # silhueta de telhados escuros com janelas âmbar acesas
    base_y = h * 0.98
    x = -w * 0.02
    while x < w * 1.02:
        lw = random.uniform(0.10, 0.17) * w
        lh = random.uniform(0.10, 0.20) * h
        topo_y = base_y - lh
        d.rectangle([x, topo_y, x + lw, base_y], fill=(13, 18, 38))
        # telhado triangular
        d.polygon([(x - lw * 0.06, topo_y), (x + lw * 0.5, topo_y - lh * 0.45),
                   (x + lw * 1.06, topo_y)], fill=(10, 14, 30))
        # janelas âmbar (algumas apagadas)
        for _ in range(random.randint(2, 4)):
            jx = x + random.uniform(0.12, 0.8) * lw
            jy = topo_y + random.uniform(0.2, 0.75) * lh
            jw = w * 0.016
            jh = h * 0.02
            cor = (255, 180, 94) if random.random() < 0.75 else (90, 110, 150)
            d.rectangle([jx, jy, jx + jw, jy + jh], fill=cor)
        x += lw + w * 0.012


def entregador(d, img, cx, cy, s):
    # pequeno entregador mágico voando: capa escura, cachecol dourado,
    # segurando o sonho luminoso (orbe dourado com halo) à frente.
    # s = escala (altura aproximada da figura em px)
    # rastro de luz do sonho (arco de pontinhos dourados atrás)
    for i in range(9):
        t = i / 9
        rx = cx - s * (0.55 + t * 0.85)
        ry = cy + s * (0.28 - t * 0.55) + s * 0.10 * math.sin(t * 5)
        r = s * (0.045 - t * 0.02)
        d.ellipse([rx - r, ry - r, rx + r, ry + r], fill=(255, 211, 74))
    halo(img, cx + s * 0.62, cy - s * 0.05, s * 0.42, (255, 211, 74), 1.0)
    # sonho luminoso (orbe)
    ox, oy, orr = cx + s * 0.62, cy - s * 0.05, s * 0.16
    d.ellipse([ox - orr, oy - orr, ox + orr, oy + orr], fill=(255, 226, 122))
    d.ellipse([ox - orr * 0.55, oy - orr * 0.55, ox + orr * 0.45, oy + orr * 0.45],
              fill=(255, 244, 190))
    # corpo: capa em forma de gota inclinada para a frente
    d.polygon([(cx - s * 0.28, cy - s * 0.30), (cx + s * 0.34, cy - s * 0.10),
               (cx + s * 0.18, cy + s * 0.42), (cx - s * 0.42, cy + s * 0.30)],
              fill=(38, 48, 96))
    # cabeça
    hx, hy, hr = cx - s * 0.05, cy - s * 0.42, s * 0.17
    d.ellipse([hx - hr, hy - hr, hx + hr, hy + hr], fill=(255, 214, 170))
    # gorro noturno
    d.polygon([(hx - hr * 1.05, hy - hr * 0.25), (hx + hr * 1.05, hy - hr * 0.25),
               (hx + hr * 0.35, hy - hr * 1.25)], fill=(26, 35, 64))
    d.ellipse([hx + hr * 0.15, hy - hr * 1.45, hx + hr * 0.55, hy - hr * 1.05],
              fill=(255, 211, 74))
    # cachecol dourado esvoaçante
    d.polygon([(hx - hr * 0.4, hy + hr * 0.55), (hx + hr * 0.9, hy + hr * 0.45),
               (hx - hr * 0.55, hy + hr * 0.95), (hx - hr * 0.9, hy + hr * 0.75)],
              fill=(255, 211, 74))
    # braço estendido até o sonho
    d.line([cx + s * 0.10, cy - s * 0.08, ox - orr * 0.7, oy + orr * 0.2],
           fill=(255, 214, 170), width=max(2, int(s * 0.09)))
    # asa de pena clara atrás
    d.polygon([(cx - s * 0.30, cy - s * 0.05), (cx - s * 0.85, cy - s * 0.45),
               (cx - s * 0.55, cy + s * 0.10)], fill=(191, 230, 255))


def compor(tamanho, margem=0.0):
    """Compõe o ícone. margem = fração de borda vazia (maskable usa 0.10)."""
    w = h = tamanho
    img = gradiente(w, h).convert("RGBA")
    d = ImageDraw.Draw(img)
    # lua dourada com halo (canto superior direito)
    lx, ly, lr = w * 0.74, h * 0.22, w * 0.115
    halo(img, lx, ly, lr * 2.6, (255, 214, 120), 0.9)
    d.ellipse([lx - lr, ly - lr, lx + lr, ly + lr], fill=(255, 226, 150))
    d.ellipse([lx - lr * 0.55, ly - lr * 0.5, lx - lr * 0.1, ly - lr * 0.05],
              fill=(255, 240, 200))
    estrelas(d, w, h)
    cidade(d, w, h)
    # entregador no centro, levemente acima da cidade
    entregador(d, img, w * 0.44, h * 0.52, w * 0.20)
    if margem:
        # maskable: recolhe a arte para dentro da zona segura (80% central)
        m = int(w * margem)
        segura = img.crop((m, m, w - m, h - m)).resize((w, h), Image.LANCZOS)
        fundo = gradiente(w, h).convert("RGBA")
        fundo.alpha_composite(segura)
        img = fundo
    return img.convert("RGB")


def favicon(tamanho=48):
    # versão simplificada: lua + orbe + cidade (legível minúsculo)
    w = h = tamanho
    img = gradiente(w, h).convert("RGBA")
    d = ImageDraw.Draw(img)
    lx, ly, lr = w * 0.72, h * 0.24, w * 0.16
    halo(img, lx, ly, lr * 2.2, (255, 214, 120), 0.9)
    d.ellipse([lx - lr, ly - lr, lx + lr, ly + lr], fill=(255, 226, 150))
    estrelas(d, w, h, n=10)
    cidade(d, w, h)
    ox, oy, orr = w * 0.38, h * 0.45, w * 0.13
    halo(img, ox, oy, orr * 2.4, (255, 211, 74), 1.0)
    d.ellipse([ox - orr, oy - orr, ox + orr, oy + orr], fill=(255, 226, 122))
    return img.convert("RGB")


def main():
    compor(512).save(OUT / "icon-512.png")
    compor(192).save(OUT / "icon-192.png")
    compor(512, margem=0.10).save(OUT / "icon-maskable-512.png")
    compor(180).save(OUT / "apple-touch-icon.png")
    favicon(48).save(OUT / "favicon-48.png")
    for p in sorted(OUT.glob("*.png")):
        im = Image.open(p)
        print(f"{p.name}: {im.size[0]}x{im.size[1]} {im.mode} {p.stat().st_size} bytes")


if __name__ == "__main__":
    main()
