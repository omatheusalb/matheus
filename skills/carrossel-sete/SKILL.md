---
name: carrossel-sete
description: "Cria carrossel de sete lâminas para Instagram ou LinkedIn: gancho, desenvolvimento, pedido, legenda e as imagens prontas quando houver terminal. Use quando a pessoa disser 'faz um carrossel', 'transforma isso em post', 'post para salvar'."
---

# Carrossel de sete lâminas

**Antes de tudo:** chame a skill `memoria` e use as fichas do negócio. Se ela já foi aberta nesta conversa, siga.

| Lâmina | Trabalho |
|---|---|
| 1 | Parar o dedo. Uma promessa ou tensão, até 10 palavras |
| 2 | Aprofundar o problema. Muita gente só vê a segunda: ela também precisa funcionar sozinha |
| 3 a 5 | Uma ideia por lâmina, com exemplo concreto |
| 6 | A virada: o resumo que a pessoa quer salvar |
| 7 | Um pedido só |

Até 30 palavras por lâmina. Tem mais assunto? Vire dois carrosséis. Tem menos? Use cinco lâminas, sem encher.

## Escreva

1. A ideia única, em uma frase.
2. Três opções de primeira lâmina, com mecânicas diferentes (veja `ganchos.md`).
3. O texto final de cada lâmina.
4. Legenda: primeira linha forte, contexto, pergunta no fim.

Não numere lâmina que não tem ordem, nem pinte uma palavra só para enfeitar.

Teste: leia só os títulos em sequência. A história fecha? Se não, refaça os títulos.

## Gere as imagens

Com terminal, Node e Playwright, copie `assets/exemplo-carrossel.json`, troque o conteúdo e rode a partir da pasta desta skill:

```bash
node scripts/render_carrossel.js carrossel.json pasta-de-saida
```

Saem PNGs 1080x1350. Abra cada um e confira ortografia, corte e contraste. Sem terminal, entregue o texto com a direção visual para o Canva.

## Entregue

Imagens ou texto por lâmina, legenda, texto alternativo de cada imagem, as duas aberturas que sobraram e o que falta confirmar. Diga o objetivo: envio, salvamento ou comentário.
