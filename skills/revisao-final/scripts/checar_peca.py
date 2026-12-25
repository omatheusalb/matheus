#!/usr/bin/env python3
"""Aponta trechos que precisam de conferência antes de uma peça sair.

Uso: python3 checar_peca.py peca.txt      (ou texto pela entrada padrão)
     python3 checar_peca.py --json peca.txt

Saída 0: nada a conferir. Saída 1: há pontos a conferir. Saída 2: erro de uso.
O script não aprova nada: só mostra onde olhar.
"""
import json
import re
import sys

I = re.IGNORECASE
REGRAS = [
    ("BLOQUEIA", "campo sem preencher", r"\[(?:a confirmar|a preencher|a aprovar|a definir|suposi[cç][aã]o|validar)[^\]]*\]|\{[a-z_]+\}|\bXXX+\b|\blorem ipsum\b", I),
    ("BLOQUEIA", "promessa de resultado", r"\b(?:garantid[oa]s?|garantimos|resultado certo|sem risco|risco zero|100% seguro|(?:dobr|triplic|triplique|multipli[cq])\w*\s+(?:(?:os?|as?|seus?|suas?|nossos?|de)\s+){0,2}(?:vend|fatur|client|lucr|result)\w*)", I),
    ("BLOQUEIA", "promessa sobre o INPI", r"(?:registro|aprova[cç][aã]o|concess[aã]o)\s+(?:garantid|cert|assegurad|em \d+ (?:dias|meses))\w*|\bmarca aprovada em\b", I),
    ("BLOQUEIA", "CPF ou CNPJ", r"\b\d{3}\.\d{3}\.\d{3}-\d{2}\b|\b\d{2}\.\d{3}\.\d{3}/\d{4}-\d{2}\b", 0),
    ("CONFERE", "preço ou valor", r"R\$\s?\d[\d.]*(?:,\d{2})?(?:\s?(?:mil|milh[oõ]es|k))?|\b\d[\d.]*\s?reais\b", I),
    ("CONFERE", "desconto ou condição", r"\b(?:desconto|gr[aá]tis|gratuit[oa]s?|b[oô]nus|cashback|parcel\w+|sem juros|\d+\s?x de)\b", I),
    ("CONFERE", "número sem fonte à vista", r"\b\d+(?:[.,]\d+)?\s?%|\b\d+\s?(?:x|vezes)\s+(?:mais|menos|maior|menor)\b|\b\d+ em cada \d+\b", I),
    ("CONFERE", "urgência: é verdade e tem data?", r"\b(?:s[oó] hoje|[uú]ltim[ao]s? (?:vaga|unidade|chance|dia)s?|por tempo limitado|corre que|acaba (?:hoje|amanh[aã])|vagas limitadas)\b", I),
    ("CONFERE", "superlativo", r"\b(?:o melhor|a melhor|[uú]nic[oa]s? (?:do|da|no|na)|l[ií]der (?:de|do|em)|n[uú]mero 1|n[ºo°] ?1|maior do)\b", I),
    ("CONFERE", "atendimento 24h ou IA pronta", r"\b24\s?(?:h|horas|/\s?7)\b|\bIA pronta\b", I),
    ("CONFERE", "prova de cliente: está autorizada?", r"\b(?:nossos? clientes?|depoimento|case)\b|\bclientes? como\b", I),
    ("CONFERE", "telefone ou e-mail: pode aparecer?", r"\(?\b\d{2}\)?\s?9?\d{4}[-\s]\d{4}\b|[\w.+-]+@[\w-]+\.[\w.]+", 0),
    ("BLOQUEIA", "promessa de ganho com imóvel", r"\b(?:valoriza[cç][aã]o (?:certa|garantida|assegurada)|retorno certo|lucro certo|n[aã]o tem como perder)\b", I),
    ("CONFERE", "cara de IA: frase pronta", r"\b(?:no mundo (?:de hoje|atual)|cada vez mais|(?:transforme|eleve|potencialize|revolucione) (?:sua?s?|seus?|o|a)\b|descubra o poder|leve .{2,30} para o pr[oó]ximo n[ií]vel|e a melhor parte\?|n[aã]o [eé] s[oó] .{2,50}[,:.] [eé]\b)", I),
    ("CONFERE", "elogio vazio: qual detalhe prova?", r"\b(?:localiza[cç][aã]o privilegiada|alto padr[aã]o|acabamento impec[aá]vel|oportunidade [uú]nica|im[oó]vel dos (?:seus )?sonhos|solu[cç][oõ]es? inovador\w+)\b", I),
    ("CONFERE", "follow-up sem motivo novo", r"\b(?:alguma novidade|passando (?:s[oó] )?(?:para|pra) saber|teve tempo de ver)\b", I),
]


def checar(texto):
    achados = []
    for numero, linha in enumerate(texto.splitlines(), 1):
        for nivel, motivo, padrao, flags in REGRAS:
            for m in re.finditer(padrao, linha, flags):
                achados.append({"nivel": nivel, "linha": numero, "trecho": m.group(0).strip(), "motivo": motivo})
    venda = re.search(r"\b(?:apartamento|casa|im[oó]vel|sala comercial|terreno|cobertura)s?\b.{0,60}\b(?:[aà] venda|para alugar)\b|\b(?:vendo|alugo)\b.{0,30}\b(?:apartamento|casa|im[oó]vel|terreno)\b", texto, I | re.S)
    if venda and not re.search(r"\bCRECI\b", texto, I):
        achados.append({"nivel": "CONFERE", "linha": texto[:venda.start()].count("\n") + 1, "trecho": " ".join(venda.group(0).split()), "motivo": "anúncio de imóvel sem CRECI à vista"})
    achados.sort(key=lambda a: (a["nivel"] != "BLOQUEIA", a["linha"]))
    return achados


def main():
    args = sys.argv[1:]
    em_json = "--json" in args
    args = [a for a in args if a != "--json"]
    if len(args) > 1:
        print(__doc__, file=sys.stderr)
        return 2
    try:
        texto = open(args[0], encoding="utf-8").read() if args else sys.stdin.read()
    except (OSError, UnicodeDecodeError) as erro:
        print(f"Não consegui ler o arquivo: {erro}", file=sys.stderr)
        return 2
    achados = checar(texto)
    if em_json:
        print(json.dumps(achados, ensure_ascii=False, indent=2))
    elif not achados:
        print("Nada a conferir pelo checador. Ainda falta a leitura humana.")
    else:
        for a in achados:
            print(f"{a['nivel']:<8} linha {a['linha']:<3} \"{a['trecho']}\": {a['motivo']}")
        n = sum(a["nivel"] == "BLOQUEIA" for a in achados)
        print(f"\n{n} bloqueio(s), {len(achados) - n} ponto(s) a conferir.")
    return 1 if achados else 0


if __name__ == "__main__":
    sys.exit(main())
