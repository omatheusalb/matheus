#!/usr/bin/env python3
"""Transforma foto parada em plano de câmera, com a frente andando mais que o fundo.

  python3 foto_viva.py foto.jpg plano.mp4 --movimento aproxima --dur 3 --modelo midas.onnx
  python3 foto_viva.py foto.jpg plano.mp4 --movimento esquerda --profundidade foto_prof.png
  python3 foto_viva.py foto.jpg folha.jpg --folha

Sem --modelo nem --profundidade, a câmera anda sobre a foto plana.
Precisa de: Python, numpy, opencv-python e ffmpeg. Com --modelo, também onnxruntime.
"""
import argparse
import os
import shutil
import subprocess
import sys

try:
    import cv2
    import numpy as np
except ImportError:
    sys.exit("Falta instalar: pip install numpy opencv-python")

# movimento: (zoom no começo, zoom no fim, lado, altura). Lado e altura são a direção da câmera.
MOVIMENTOS = {"aproxima": (1.0, 1.1, 0, 0), "afasta": (1.12, 1.0, 0, 0), "esquerda": (1.08, 1.08, -1, 0),
              "direita": (1.08, 1.08, 1, 0), "sobe": (1.08, 1.08, 0, -1), "desce": (1.08, 1.08, 0, 1)}


def profundidade(img, modelo):
    """Lê a distância de cada ponto (1 perto, 0 longe) e cola a borda na borda da foto."""
    try:
        import onnxruntime as ort
    except ImportError:
        sys.exit("Falta instalar: pip install onnxruntime")
    s = ort.InferenceSession(modelo)
    nome = s.get_inputs()[0].name

    def le(x):
        y = cv2.cvtColor(cv2.resize(x, (384, 384), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB) / 255.0
        y = (y - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
        return s.run(None, {nome: y.transpose(2, 0, 1)[None].astype(np.float32)})[0].squeeze()

    d = (le(img) + le(img[:, ::-1])[:, ::-1]) / 2
    d = (d - d.min()) / max(1e-6, d.max() - d.min())
    h, w = img.shape[:2]
    tam = (1200, round(h * 1200 / w))
    d = cv2.resize(d.astype(np.float32), tam, interpolation=cv2.INTER_CUBIC)
    g = cv2.cvtColor(cv2.resize(img, tam, interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY).astype(np.float32) / 255
    for r, e in ((24, 1e-3), (8, 4e-4)):
        def media(a):
            return cv2.blur(a, (2 * r + 1, 2 * r + 1))
        mg, md = media(g), media(d)
        a = (media(g * d) - mg * md) / (media(g * g) - mg * mg + e)
        d = media(a) * g + media(md - a * mg)
    return cv2.GaussianBlur(np.clip(d, 0, 1), (0, 0), 1.5)


class Plano:
    def __init__(self, img, dep, w, h, mov, forca, centro):
        self.d, self.w, self.h, self.forca = dep, w, h, forca
        self.z0, self.z1, self.lx, self.ly = MOVIMENTOS[mov]
        self.fh, self.fw = img.shape[:2]
        self.k0 = max(w / self.fw, h / self.fh)
        self.cx, self.cy = centro[0] * self.fw, centro[1] * self.fh
        self.niveis = [img]
        while min(self.niveis[-1].shape[:2]) > 700:
            self.niveis.append(cv2.resize(self.niveis[-1], None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA))
        y, x = np.mgrid[0:h // 2, 0:w // 2].astype(np.float32)
        self.x, self.y = x * 2 + 0.5 - w / 2, y * 2 + 0.5 - h / 2

    def quadro(self, p):
        f = self.forca
        z = self.z0 + (self.z1 - self.z0) * p
        k = self.k0 * (1 + (z - 1) * max(1, f))
        u = (p - 0.5) * 2 * f
        folga_x, folga_y = self.fw / 2 - self.w / 2 / k, self.fh / 2 - self.h / 2 / k
        cx = self.cx + self.lx * u * self.w * 0.05 / k
        cy = self.cy + self.ly * u * self.h * 0.035 / k
        cx = min(max(cx, self.fw / 2 - folga_x), self.fw / 2 + folga_x)
        cy = min(max(cy, self.fh / 2 - folga_y), self.fh / 2 + folga_y)
        sx, sy = cx + self.x / k, cy + self.y / k
        if self.d is not None:
            fundo = 0.22 * f * (p if self.z1 > self.z0 else 1 - p) if self.z0 != self.z1 else 0
            px, py = -self.lx * u * self.w * 0.034, -self.ly * u * self.h * 0.02
            dh, dw = self.d.shape
            q = np.full_like(self.x, 0.6)
            for i in range(9):
                r = q - 0.4
                m = k * (1 + fundo * r)
                sx, sy = cx + (self.x - px * r) / m, cy + (self.y - py * r) / m
                n = cv2.remap(self.d, sx * (dw / self.fw), sy * (dh / self.fh), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
                q = n if i < 2 else q * 0.45 + n * 0.55
        sx, sy = (cv2.resize(a.astype(np.float32), (self.w, self.h), interpolation=cv2.INTER_LINEAR) for a in (sx, sy))
        i = 0
        while i + 1 < len(self.niveis) and k * 2 ** (i + 1) <= 1.02:
            i += 1
        e = self.niveis[i].shape[1] / self.fw
        return cv2.remap(self.niveis[i], sx * e, sy * e, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)


def main():
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("foto"); a.add_argument("saida")
    a.add_argument("--movimento", choices=MOVIMENTOS, default="aproxima")
    a.add_argument("--dur", type=float, default=3); a.add_argument("--fps", type=int, default=30)
    a.add_argument("--formato", default="1080x1920", help="largura x altura")
    a.add_argument("--forca", type=float, default=1, help="0.5 discreto, 1 padrão, 1.6 forte")
    a.add_argument("--centro", default="0.5,0.5", help="assunto na foto, de 0 a 1: lado,altura")
    a.add_argument("--profundidade"); a.add_argument("--modelo", help="modelo MiDaS em .onnx")
    a.add_argument("--folha", action="store_true", help="só 6 quadros em uma imagem, para conferir")
    o = a.parse_args()
    if os.path.realpath(o.foto) == os.path.realpath(o.saida):
        sys.exit("A saída não pode ser a foto original.")
    img = cv2.imread(o.foto)
    if img is None:
        sys.exit(f"Não consegui abrir a foto: {o.foto}")
    try:
        w, h = (int(x) // 2 * 2 for x in o.formato.lower().split("x"))
        centro = [float(x) for x in o.centro.split(",")]
        assert len(centro) == 2 and w > 0 and h > 0 and o.dur > 0 and 0 < o.forca <= 2
    except (ValueError, AssertionError):
        sys.exit("Confira --formato (1080x1920), --centro (0.5,0.5), --dur e --forca (até 2).")
    dep = None
    if o.profundidade:
        dep = cv2.imread(o.profundidade, 0)
        if dep is None:
            sys.exit(f"Não consegui abrir a profundidade: {o.profundidade}")
        dep = dep.astype(np.float32) / 255
    elif o.modelo:
        if not os.path.isfile(o.modelo):
            sys.exit(f"Modelo não encontrado: {o.modelo}")
        dep = profundidade(img, o.modelo)
        cv2.imwrite(os.path.splitext(o.saida)[0] + "_prof.png", (dep * 255).astype(np.uint8))
    else:
        print("Aviso: sem profundidade, a foto anda inteira. Para separar frente e fundo, use --modelo.")
    pl = Plano(img, dep, w, h, o.movimento, o.forca, centro)
    if pl.k0 * max(pl.z0, pl.z1) > 1.15:
        print(f"Aviso: foto pequena para {w}x{h}, vai ampliar {pl.k0 * max(pl.z0, pl.z1):.1f} vezes. Peça a original.")
    if o.folha:
        qs = [cv2.resize(pl.quadro(i / 5), (w // 4, h // 4), interpolation=cv2.INTER_AREA) for i in range(6)]
        cv2.imwrite(o.saida, np.hstack(qs))
        print(f"Pronto: {o.saida}"); return
    if not shutil.which("ffmpeg"):
        sys.exit("Falta o ffmpeg no computador.")
    ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{w}x{h}", "-r", str(o.fps), "-i", "-",
                           "-vf", "scale=out_color_matrix=bt709:out_range=tv", "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p",
                           "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", o.saida], stdin=subprocess.PIPE)
    n = max(2, round(o.dur * o.fps))
    for i in range(n):  # velocidade constante: o corte cai no meio do movimento
        ff.stdin.write(pl.quadro(i / (n - 1)).tobytes())
    ff.stdin.close()
    if ff.wait():
        sys.exit("O ffmpeg falhou.")
    print(f"Pronto: {o.saida} ({n / o.fps:.1f}s, {w}x{h}, {o.movimento})")


if __name__ == "__main__":
    main()
