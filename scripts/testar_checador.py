#!/usr/bin/env python3
"""Casos do checador de peças: o que precisa acusar e o que precisa passar."""
import os, sys
raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(raiz, "skills/revisao-final/scripts"))
from checar_peca import checar
BLOQUEIA = ["Resultado garantido em 30 dias", "Dobre suas vendas com a gente", "Vamos triplicar seu faturamento", "Registro garantido no INPI",
            "Sua marca aprovada em 90 dias", "CNPJ 12.345.678/0001-90", "Valorização garantida na planta", "Valor: [a confirmar: preço]", "Oi, {nome}!"]
CONFERE = ["A partir de R$ 99,90", "Só 500 reais", "20% de desconto", "3 vezes mais leads", "Últimas vagas", "Somos o melhor do Brasil",
           "Atendimento 24h", "Nossos clientes adoram", "Ligue (85) 90000-0000", "Oi! Alguma novidade?", "Em até 6x de 100", "Demonstração gratuita",
           "Transforme sua imobiliária", "Localização privilegiada", "Apartamento de 2 quartos à venda no centro", "Não é só um apartamento, é um estilo de vida"]
LIMPO = ["Oi, Ana! Quantas pessoas respondem o WhatsApp da empresa hoje?", "O protocolo não garante a concessão do registro. A decisão é do INPI.",
         "Reunião na terça às 15h, com 2 pessoas.", "Conte as conversas sem resposta.",
         "Apartamento de 2 quartos à venda. CRECI 0000-J.", "A janela do quarto dá para a rua."]
f = [f"deveria bloquear: {t}" for t in BLOQUEIA if not any(a["nivel"] == "BLOQUEIA" for a in checar(t))]
f += [f"deveria apontar: {t}" for t in CONFERE if not checar(t)]
f += [f"acusou à toa: {t} -> {checar(t)}" for t in LIMPO if checar(t)]
print("\n".join(f) or f"Checador: {len(BLOQUEIA) + len(CONFERE) + len(LIMPO)} casos certos.")
sys.exit(bool(f))
