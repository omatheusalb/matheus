#!/usr/bin/env python3
"""Edição básica com ffmpeg. Nunca altera o arquivo original.

  python3 editar.py silencios entrada.mp4 saida.mp4 [--min 0.6] [--ruido=-34dB] [--folga 0.12]
  python3 editar.py silencios entrada.mp4 --so-listar
  python3 editar.py legenda entrada.mp4 fala.srt saida.mp4
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile


def rodar(cmd, **kw):
    r = subprocess.run(cmd, capture_output=True, text=True, **kw)
    if r.returncode:
        sys.exit(f"Erro no {cmd[0]}: {r.stderr.strip()[-600:]}")
    return r


def sondar(arq):
    if not os.path.isfile(arq):
        sys.exit(f"Arquivo não encontrado: {arq}")
    d = json.loads(rodar(["ffprobe", "-v", "error", "-show_format", "-show_streams", "-of", "json", arq]).stdout)
    tipos = [s["codec_type"] for s in d["streams"]]
    if "video" not in tipos:
        sys.exit("O arquivo não tem vídeo.")
    return float(d["format"]["duration"]), "audio" in tipos


def proteger(entrada, saida):
    if os.path.realpath(entrada) == os.path.realpath(saida):
        sys.exit("A saída não pode ser o arquivo original.")


def trechos_com_fala(arq, dur, minimo, ruido, folga):
    log = rodar(["ffmpeg", "-hide_banner", "-nostats", "-i", arq, "-vn", "-af",
                 f"silencedetect=noise={ruido}:d={minimo}", "-f", "null", "-"]).stderr
    ini = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", log)]
    fim = [float(x) for x in re.findall(r"silence_end: (-?[\d.]+)", log)]
    fim += [dur] * (len(ini) - len(fim))
    manter, cursor = [], 0.0
    for a, b in zip(ini, fim):
        a = max(0.0, a + folga) if a > 0 else 0.0
        b = min(dur, b - folga) if b < dur else dur
        if b - a <= 0.05:
            continue
        if a - cursor > 0.05:
            manter.append((cursor, a))
        cursor = b
    if dur - cursor > 0.05:
        manter.append((cursor, dur))
    return manter


def silencios(o):
    dur, audio = sondar(o.entrada)
    if not audio:
        sys.exit("O vídeo não tem áudio: não há silêncio para detectar.")
    manter = trechos_com_fala(o.entrada, dur, o.min, o.ruido, o.folga)
    if not manter:
        sys.exit("Tudo foi lido como silêncio. Diminua o limite, por exemplo --ruido=-45dB.")
    fica = sum(b - a for a, b in manter)
    print(f"Original {dur:.1f}s, fica {fica:.1f}s, sai {dur - fica:.1f}s em {len(manter)} trecho(s).")
    for a, b in manter:
        print(f"  mantém {a:7.2f} até {b:7.2f}")
    if o.so_listar:
        return
    if not o.saida:
        sys.exit("Falta o arquivo de saída (ou use --so-listar).")
    proteger(o.entrada, o.saida)
    p = "".join(f"[0:v]trim={a:.3f}:{b:.3f},setpts=PTS-STARTPTS[v{i}];"
                f"[0:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS[a{i}];" for i, (a, b) in enumerate(manter))
    p += "".join(f"[v{i}][a{i}]" for i in range(len(manter))) + f"concat=n={len(manter)}:v=1:a=1[v][a]"
    rodar(["ffmpeg", "-y", "-v", "error", "-i", o.entrada, "-filter_complex", p, "-map", "[v]", "-map", "[a]",
           "-c:v", "libx264", "-crf", "20", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k",
           "-movflags", "+faststart", o.saida])
    print(f"Pronto: {o.saida}")


def legenda(o):
    sondar(o.entrada)
    if not os.path.isfile(o.srt):
        sys.exit(f"Legenda não encontrada: {o.srt}")
    proteger(o.entrada, o.saida)
    # MarginV conta na escala interna do libass (altura 288): 70 deixa a base livre para os botões do aplicativo.
    estilo = "FontName=Inter,FontSize=13,Bold=1,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,BorderStyle=1,Outline=1.6,Shadow=0,Alignment=2,MarginV=70,MarginL=24,MarginR=24"
    with tempfile.TemporaryDirectory() as tmp:  # nome simples evita problema com caminho com espaço ou aspas
        shutil.copy(o.srt, os.path.join(tmp, "l.srt"))
        rodar(["ffmpeg", "-y", "-v", "error", "-i", os.path.abspath(o.entrada), "-vf", f"subtitles=l.srt:force_style='{estilo}'",
               "-c:v", "libx264", "-crf", "20", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "copy",
               "-movflags", "+faststart", os.path.abspath(o.saida)], cwd=tmp)
    print(f"Pronto: {o.saida}")


def main():
    if not shutil.which("ffmpeg") or not shutil.which("ffprobe"):
        sys.exit("Falta o ffmpeg no computador.")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="acao", required=True)
    s = sub.add_parser("silencios")
    s.add_argument("entrada"); s.add_argument("saida", nargs="?")
    s.add_argument("--min", type=float, default=0.6); s.add_argument("--ruido", default="-34dB")
    s.add_argument("--folga", type=float, default=0.12); s.add_argument("--so-listar", action="store_true")
    s.set_defaults(f=silencios)
    l = sub.add_parser("legenda")
    l.add_argument("entrada"); l.add_argument("srt"); l.add_argument("saida")
    l.set_defaults(f=legenda)
    o = ap.parse_args()
    o.f(o)


if __name__ == "__main__":
    main()
