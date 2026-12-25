---
name: video-motion
description: "Motion design para vídeo: conceito, storyboard, tipografia em movimento, transição, ritmo, som e o mp4 gerado quando houver terminal. Use quando a pessoa disser 'motion', 'motion design', 'animação', 'vídeo animado', 'não quero aparecer', 'vídeo com texto', 'anima esse logo', 'abertura', 'vinheta'."
---

# Motion design

**Antes de tudo:** chame a skill `memoria` e use as fichas do negócio. Se ela já foi aberta nesta conversa, siga.

Texto que aparece e some é slide. Motion é quando o movimento conta a história. Leia `references/motion-design.md` antes de desenhar e `references/padrao-trena.md`, que é a identidade de movimento do time. Ela vale em todo vídeo; para cliente, muda cor, fonte e objeto, e o jeito de mover continua.

## 1. Conceito em três linhas

- **Ideia:** o que muda do começo ao fim, em uma frase.
- **Metáfora visual:** uma coisa que se vê e faz a ideia acontecer. Pergunta que esfria, pilha que cai, porta que fecha.
- **Fio:** um objeto que atravessa o vídeo e se transforma. Ele segura as cenas juntas.

Mostre dois conceitos diferentes, recomende um. Não anime nada antes do ok.

## 2. Storyboard

De 4 a 7 momentos, 10 a 40 segundos.

| Tempo | Quadro parado | O que se move e por quê | Como vira o próximo | Tela | Som |
|---|---|---|---|---|---|

- O quadro zero já tem algo em movimento e o assunto visível.
- Cada quadro parado precisa ser um bom cartaz. Se não for, movimento não salva.
- Frase na tela de até 6 palavras. Leitura: 0,4 s mais 0,25 s por palavra, com o texto já parado.
- Com narração, a voz manda no tempo: cerca de 2,5 palavras por segundo.

## 3. Direção

Duas fontes no máximo, três cores, uma delas só para o que importa. O caráter, as curvas, os tempos e as transições vêm do padrão Trena. Só fuja dele quando a memória trouxer o padrão de um cliente. Recebeu referência nova? Siga o fim de `references/padrao-trena.md`.

## 4. Produza

Com terminal, Node, Playwright e ffmpeg: copie a pasta desta skill para o projeto, veja `assets/exemplo.html` para entender o motor e **componha um HTML novo**. O exemplo é aula, não modelo para trocar o texto. Comandos em `references/motor.md`.

```bash
node scripts/render_motion.js video.html folha.png --folha      # 24 quadros em uma imagem
node scripts/render_motion.js video.html teste.mp4 --rascunho   # rápido, sem desfoque
node scripts/render_motion.js video.html final.mp4              # com desfoque e som
```

Acrescente `--voz arquivo` e `--trilha arquivo` quando houver. `--fino` deixa o desfoque mais liso e dobra o tempo.

Sem terminal: entregue storyboard, tempos, curvas e textos para montar no CapCut, After Effects ou Canva.

**Foto parada vira plano de câmera** com `scripts/foto_viva.py`, com frente e fundo separados. Os planos saem prontos para a edição.

## 5. Critique antes de mostrar

Abra a folha de quadros. Depois tire quadros seguidos de cada virada:

```bash
ffmpeg -v error -ss 5 -i teste.mp4 -vf "fps=15,scale=240:-1,tile=8x3" -frames:v 1 virada.png
```

Dê nota de 0 a 5 e refaça o que ficar abaixo de 4:

- **Ideia:** no mudo, dá para contar a história?
- **Hierarquia:** o olho sabe para onde ir em cada momento?
- **Continuidade:** cada cena nasce da anterior, ou é troca de slide?
- **Ritmo:** tem pausa e pancada, ou tudo anda igual?
- **Acabamento:** acento, corte, sobreposição, margem e contraste.

Resolva os avisos do gerador: texto sem tempo de leitura, fora da área segura ou tela parada. Você não ouve o som: diga à pessoa para conferir com fone.

## Voz

O motor não cria voz. A pessoa grava, usa a ferramenta dela ou o vídeo vai só com texto e som. Voz clonada: skill `clone-ia`, com autorização.

## Entregue

Conceito, storyboard e legenda do post. O vídeo e o `.srt`, quando a pessoa pediu o arquivo. Conversa ou cena inventada é encenação: nome fictício e nunca como caso real.
