#!/usr/bin/env bash
# Confere o time inteiro. Com --midia, também gera vídeo, carrossel e corte de teste.
set -u
cd "$(dirname "$0")/.." || exit 2
falhas=0
ok() { echo "ok      $1"; }
erro() { echo "FALHOU  $1"; falhas=$((falhas + 1)); }
passo() { local nome="$1"; shift; local s; if s=$("$@" 2>&1); then ok "$nome"; else erro "$nome"; echo "$s"; fi; }

passo "travas" python3 scripts/testar_travas.py
passo "checador" python3 scripts/testar_checador.py
if command -v claude >/dev/null; then passo "estrutura do plugin" claude plugin validate ./; else echo "pulei   estrutura do plugin (sem o comando claude)"; fi

referencias() {
  python3 - <<'P'
import glob, os, re, sys
sk = {os.path.basename(os.path.dirname(p)) for p in glob.glob("skills/*/SKILL.md")}
ag = {os.path.basename(p)[:-3] for p in glob.glob("agents/*.md")}
f = []
for p in glob.glob("agents/*.md") + glob.glob("skills/*/SKILL.md"):
    t = open(p, encoding="utf-8").read(); topo = t.split("---")[1]
    nome = re.search(r"^name: (.+)$", topo, re.M).group(1)
    esperado = os.path.basename(os.path.dirname(p)) if p.startswith("skills") else os.path.basename(p)[:-3]
    if nome != esperado: f.append(f"{p}: nome {nome} diferente do arquivo")
    # O claude.ai recusa o envio fora destas regras, mesmo quando o comando claude aprova.
    if not re.fullmatch(r"[a-z0-9][a-z0-9-]{1,48}[a-z0-9]", nome): f.append(f"{p}: nome {nome} precisa de 3 a 50 letras minúsculas, números ou hífen")
    desc = re.search(r'^description: *"?(.*?)"?$', topo, re.M)
    if not desc or not 10 <= len(desc.group(1)) <= 1024 or re.search("[<>]", desc.group(1)): f.append(f"{p}: descrição ausente, fora de 10 a 1024 letras ou com < >")
    f += [f"{p}: skill {s} não existe" for s in re.findall(r"^  - (.+)$", topo, re.M) if s not in sk]
    for s in re.findall(r"skill `([\w-]+)`", t):
        if s not in sk and s != "watch-video": f.append(f"{p}: cita skill {s}, que não existe")
    for r in re.findall(r"`((?:references|scripts|assets)/[\w./-]+)`", t):
        if p.startswith("skills") and not os.path.exists(os.path.join(os.path.dirname(p), r)): f.append(f"{p}: falta {r}")
f += [f"{p}: não manda abrir a skill memoria" for p in glob.glob("skills/*/SKILL.md") if "/memoria/" not in p and "skill `memoria`" not in open(p, encoding="utf-8").read()]
d = open("skills/diretor/SKILL.md", encoding="utf-8").read()
f += [f"o Diretor não conhece a skill {s}" for s in sk - {"diretor"} if f"`{s}`" not in d]
f += [f"o README não cita o agente {a}" for a in ag if f"**{a}**" not in open("README.md", encoding="utf-8").read()]
print("\n".join(f)); sys.exit(bool(f))
P
}
passo "nomes e referências" referencias

privacidade() {
  local r='[0-9]{2}\.[0-9]{3}\.[0-9]{3}/[0-9]{4}-[0-9]{2}|[0-9]{3}\.[0-9]{3}\.[0-9]{3}-[0-9]{2}|\(?[0-9]{2}\)? ?9?[0-9]{4}-[0-9]{4}|[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z]{2,}'
  ! git ls-files -co --exclude-standard | grep -v -e '^scripts/testar_' -e '^scripts/validar.sh' | tr '\n' '\0' | xargs -0 grep -nEI "$r" 2>/dev/null
}
passo "sem telefone, e-mail, CPF ou CNPJ" privacidade

if [ "${1:-}" = "--midia" ]; then
  t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
  node skills/video-motion/scripts/render_motion.js skills/video-motion/assets/exemplo.html "$t/m.mp4" --rascunho >"$t/m.log" 2>&1 & a=$!
  { node skills/video-motion/scripts/render_motion.js skills/video-motion/assets/exemplo-trena.html "$t/p.png" --folha && python3 skills/video-motion/scripts/foto_viva.py "$t/p.png" "$t/v.mp4" --dur 0.3 --formato 270x480 && test -s "$t/v.mp4"; } >"$t/p.log" 2>&1 & d=$!
  node skills/carrossel-sete/scripts/render_carrossel.js skills/carrossel-sete/assets/exemplo-carrossel.json "$t/c" >"$t/c.log" 2>&1 & b=$!
  { ffmpeg -y -v error -f lavfi -i testsrc=s=270x480:r=15:d=6 -f lavfi -i "sine=440:d=6,volume='if(between(t,2,4),0,1)':eval=frame" -shortest "$t/f.mp4" &&
    python3 skills/edicao-video/scripts/editar.py silencios "$t/f.mp4" "$t/l.mp4" &&
    python3 -c "import subprocess,sys;d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',sys.argv[1]]));sys.exit(not 3.9<d<4.6)" "$t/l.mp4" &&
    python3 skills/edicao-video/scripts/editar.py zoom "$t/l.mp4" "$t/z.mp4" --em 1-2 && python3 skills/edicao-video/scripts/editar.py volume "$t/z.mp4" "$t/w.mp4"; } >"$t/e.log" 2>&1 & c=$!
  wait $a && ! grep -q Aviso "$t/m.log" && ok "vídeo" || { erro "vídeo"; cat "$t/m.log"; }
  wait $d && ! grep -q "legível" "$t/p.log" && ok "padrão Trena e foto viva" || { erro "padrão Trena e foto viva"; cat "$t/p.log"; }
  wait $b && [ "$(ls "$t/c" | wc -l)" = 7 ] && ok "carrossel" || { erro "carrossel"; cat "$t/c.log"; }
  wait $c && ok "corte, zoom e volume" || { erro "corte, zoom e volume"; cat "$t/e.log"; }
fi
[ $falhas = 0 ] && echo "Tudo certo." || { echo "$falhas item(ns) para corrigir."; exit 1; }
