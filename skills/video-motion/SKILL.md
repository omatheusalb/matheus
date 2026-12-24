---
name: video-motion
description: "Faz vídeo vertical só com animação, texto e narração, sem ninguém aparecer: roteiro em cenas, tempos, narração, legenda e o mp4 gerado quando houver terminal. Use quando a pessoa disser 'não quero aparecer', 'vídeo animado', 'motion', 'vídeo com texto', 'faz o vídeo inteiro'."
---

# Vídeo em motion

**Antes de tudo:** chame a skill `memoria` e use as fichas do negócio. Se ela já foi aberta nesta conversa, siga.

## 1. Roteiro em cenas

De 5 a 9 cenas, 15 a 40 segundos. Cada cena: uma frase na tela (até 9 palavras), um movimento com motivo e a narração correspondente.

Tempo mínimo de leitura: 1 segundo mais 0,3 por palavra na tela. A narração manda no tempo quando for maior: 2,5 palavras por segundo.

Ordem que funciona: cena que incomoda, consequência, virada, como funciona (até três itens), pedido.

## 2. Gere o vídeo

Precisa de terminal com Node, Playwright e ffmpeg. Copie `assets/exemplo-cenas.json`, troque o conteúdo e rode a partir da pasta desta skill:

```bash
node scripts/render_motion.js cenas.json saida.mp4
```

Sai o mp4 1080x1920 e a legenda `saida.srt`, feita a partir da narração.

| Tipo de cena | Campos | Serve para |
|---|---|---|
| `frase` | `titulo`, `destaque` | Gancho, virada, afirmação |
| `chat` | `titulo`, `itens` (`{de, texto}`) | Conversa de WhatsApp fictícia |
| `lista` | `titulo`, `itens` | Até três passos ou itens |
| `contraste` | `antes`, `depois` | Antes e depois, errado e certo |
| `final` | `titulo`, `botao`, `rodape` | Pedido |

Cores e fonte em `marca`. Áudio pronto em `narracao` e `trilha` (caminho do arquivo); a trilha entra baixa por baixo da voz.

## 3. Narração

O script não cria voz. Três caminhos: a pessoa grava no celular lendo o texto; ferramenta de voz que ela já use; ou vídeo só com texto e trilha. Clonar voz de alguém, só com autorização dessa pessoa.

## 4. Assista antes de entregar

```bash
ffmpeg -v error -i saida.mp4 -vf "fps=1,scale=270:-1,tile=6x5" -frames:v 1 quadros.png
```

Abra a imagem. Confira: texto cortado, acento, contraste, área livre no topo e na base, tempo de leitura.

## Sem terminal

Entregue a tabela de cenas (tempo, texto, movimento, narração, som) pronta para CapCut ou Canva.

## Entregue

Vídeo ou tabela, texto da narração, legenda do post, três ganchos alternativos para a primeira cena e o que falta (voz, trilha, logo).

Conversa inventada na tela é encenação: use nome fictício e nunca apresente como cliente real.
