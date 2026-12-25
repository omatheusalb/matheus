#!/usr/bin/env python3
"""Edição básica com ffmpeg. Nunca altera o arquivo original.

  python3 editar.py silencios entrada.mp4 saida.mp4 [--min 0.6] [--ruido=-34dB] [--folga 0.12]
  python3 editar.py silencios entrada.mp4 --so-listar
  python3 editar.py zoom entrada.mp4 saida.mp4 --em 3.2-4.8 --em 9-10.5 [--forca 1.14] [--altura 0.38]
  python3 editar.py legenda entrada.mp4 fala.srt saida.mp4
  python3 editar.py volume entrada.mp4 saida.mp4 [--alvo -14]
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


def emenda(d, f=0.02):
    """Sobe e desce o som em 20 ms: sem isso, cada corte dá um estalo."""
    return f"afade=t=in:d={f},afade=t=out:st={max(0, d - f):.3f}:d={f}"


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
                f"[0:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,{emenda(b - a)}[a{i}];" for i, (a, b) in enumerate(manter))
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


def zoom(o):
    dur, _ = sondar(o.entrada)
    proteger(o.entrada, o.saida)
    quando = []
    for x in o.em:
        m = re.fullmatch(r"([\d.]+)-([\d.]+)", x)
        if not m or not 0 <= float(m[1]) < float(m[2]) or float(m[1]) >= dur:
            sys.exit(f"Trecho inválido: {x}. Use início-fim em segundos, dentro do vídeo: --em 3.2-4.8")
        quando.append(f"gte(t,{m[1]})*lt(t,{m[2]})")
    if not 1.02 <= o.forca <= 2 or not 0 <= o.altura <= 1:
        sys.exit("--forca vai de 1.02 a 2 e --altura de 0 a 1.")
    f = (f"[0:v]split[a][b];[b]crop=trunc(iw/{o.forca}/2)*2:trunc(ih/{o.forca}/2)*2:(iw-ow)/2:min(max(ih*{o.altura}-oh/2\\,0)\\,ih-oh)[c];"
         f"[c][a]scale2ref=flags=lanczos[z][f];[f][z]overlay=enable='{'+'.join(quando)}'[v]")
    rodar(["ffmpeg", "-y", "-v", "error", "-i", o.entrada, "-filter_complex", f, "-map", "[v]", "-map", "0:a?", "-c:v", "libx264", "-crf", "19",
           "-preset", "veryfast", "-pix_fmt", "yuv420p", "-c:a", "copy", "-movflags", "+faststart", o.saida])
    print(f"Pronto: {o.saida}. Zoom em {len(quando)} trecho(s).")


def volume(o):
    _, audio = sondar(o.entrada)
    if not audio:
        sys.exit("O vídeo não tem áudio.")
    proteger(o.entrada, o.saida)
    base = f"loudnorm=I={o.alvo}:TP=-1.5:LRA=11"
    def medir(arq):
        log = rodar(["ffmpeg", "-hide_banner", "-nostats", "-i", arq, "-vn", "-af", base + ":print_format=json", "-f", "null", "-"]).stderr
        return json.loads(log[log.rindex("{"):log.rindex("}") + 1])
    m = medir(o.entrada)
    if "inf" in m["input_i"]:
        sys.exit("O áudio está mudo.")
    f = (f"{base}:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
         f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    rodar(["ffmpeg", "-y", "-v", "error", "-i", o.entrada, "-map", "0:v", "-map", "0:a:0", "-c:v", "copy", "-af", f, "-ar", "48000",
           "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", o.saida])
    print(f"Pronto: {o.saida}. Volume foi de {m['input_i']} para {medir(o.saida)['input_i']} LUFS.")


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
    z = sub.add_parser("zoom")
    z.add_argument("entrada"); z.add_argument("saida"); z.add_argument("--em", action="append", required=True)
    z.add_argument("--forca", type=float, default=1.14); z.add_argument("--altura", type=float, default=0.38)
    z.set_defaults(f=zoom)
    v = sub.add_parser("volume")
    v.add_argument("entrada"); v.add_argument("saida"); v.add_argument("--alvo", type=float, default=-14)
    v.set_defaults(f=volume)
    o = ap.parse_args()
    o.f(o)


if __name__ == "__main__":
    main()
