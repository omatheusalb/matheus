---
name: edicao-video
description: "Edita vídeo já gravado: tira silêncio e erro, escolhe a melhor tomada, põe legenda, zoom e som, ou entrega o plano de corte para o CapCut. Use quando a pessoa mandar um vídeo e disser 'edita', 'corta as pausas', 'põe legenda', 'qual tomada ficou melhor'."
---

# Edição de vídeo

**Antes de tudo:** chame a skill `memoria` e use as fichas do negócio. Se ela já foi aberta nesta conversa, siga.

O arquivo original nunca é alterado. Todo corte sai em arquivo novo.

## 1. Assista antes de cortar

Com a skill `watch-video`, extraia quadros e transcrição. Sem ela, use ffmpeg para tirar quadros e peça à pessoa o texto falado. Anote com minuto e segundo: tomada repetida, erro, pausa, melhor frase para abrir.

**Veio uma referência?** Preencha a ficha de decupagem de `references/tecnicas-de-corte.md` e leve no máximo dois gestos para o vídeo.

## 2. Escolha a tomada

Na ordem: a frase saiu inteira, soa como conversa, o olho está na câmera, o áudio está limpo. Empatou? Fica a mais curta.

## 3. Corte e legenda

Precisa de terminal com Python e ffmpeg. A partir da pasta desta skill:

```bash
python3 scripts/editar.py silencios bruto.mov limpo.mp4       # tira pausas longas
python3 scripts/editar.py silencios bruto.mov --so-listar     # só mostra o que tiraria
python3 scripts/editar.py zoom limpo.mp4 zoom.mp4 --em 3.2-4.8 --em 9-10.5   # zoom seco na palavra forte
python3 scripts/editar.py legenda zoom.mp4 fala.srt legendado.mp4
python3 scripts/editar.py volume legendado.mp4 final.mp4       # fecha em -14 LUFS
```

Se a pausa for proposital, aumente `--min` (padrão 0,6 s). Muito corte errado? O ambiente tem ruído: suba o limite, por exemplo `--ruido=-28dB`.

**A legenda é feita sobre o vídeo já cortado**, senão perde o tempo. Confira nome, número e marca palavra por palavra.

## 4. Zoom, som e ritmo

As dez técnicas, com quando usar e quando vira exagero, estão em `references/tecnicas-de-corte.md`. Antes de cortar, diga em três linhas a estratégia: como abre, onde respira, onde bate.

- Zoom leve na frase mais importante, não em toda frase.
- Efeito sonoro só onde algo muda na tela.
- Trilha baixa o bastante para entender a fala no celular.
- Anúncio pede troca de imagem perto de cada três segundos. No perfil, pode respirar.

## Sem terminal

Se o pacote `social-media-skills` estiver instalado, use dele o CapCut e as legendas.

Entregue o plano de corte para o CapCut:

| De | Até | Fazer | Texto na tela | Som |
|---|---|---|---|---|

## Confira e entregue

Assista ao arquivo final por quadros. A legenda não cobre rosto nem fica sob os botões do aplicativo. O corte não mudou o sentido do que foi dito.

Entregue o vídeo, a legenda em `.srt`, o que foi cortado e o que ainda depende da pessoa.
