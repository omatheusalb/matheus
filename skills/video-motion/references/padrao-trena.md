# Padrão Trena: a identidade de movimento

Use em todo vídeo, a menos que a memória traga o padrão de um cliente. A ideia: no mercado imobiliário tudo é medido, e a distância que mais custa é a que existe entre a pergunta do cliente e a resposta. A trena mostra essa distância.

**Caráter em uma palavra: preciso.** Puxa, trava, recolhe. Nada flutua à toa.

## O que é fixo

| Item | Regra |
|---|---|
| Gesto principal | **Puxa e trava:** estica com `ambos`, para com um tranco pequeno em `mola` e estalo |
| Gesto da virada | **Recolhe:** volta de uma vez em 0,45 s, com baque. Uma vez por vídeo |
| Rumo | Tudo avança para a direita, então a imagem corre para a esquerda. Voltar para a esquerda só na virada |
| Três tempos | Rápido 0,3 s · padrão 0,6 s · lento 1 s |
| Entrada de título | Palavra por palavra, de trás da linha, 0,07 s de diferença. Sempre a mesma |
| Saída | Metade do tempo da entrada |
| Letra | Archivo, peso 900, largura 92%. Apoio em peso 600. Caixa normal, sem ponto final no título |
| Alinhamento | À esquerda, margem de 76 px em 1080 |
| Cor | Base concreto `#dcdeda`, tinta `#17191b`, fita `#ffc21a`. Vermelho `#d5281b` só nos múltiplos de cinco da fita |
| Fundo | Planta baixa em traço fino. É lugar, não enfeite: a câmera anda por ela |
| Som | Sobe na puxada, estalo na trava, baque na recolhida. Silêncio de meio segundo antes da virada |
| Fecho | A cor da fita toma o quadro a partir do carretel. Frase final de até 4 palavras |

## O que muda de vídeo para vídeo

A fita não precisa aparecer sempre. O que se repete é o jeito de mover. Ela pode medir tempo de resposta, etapas de obra, distância até a praia, passos do atendimento. Troque a história, o cenário e o enquadramento. Não troque só o texto do exemplo.

## Para cliente

A trena é a identidade do dono do time. Para cliente, mude o bloco de cores e a fonte em `assets/padrao-trena.css` conforme a marca dele e **troque o objeto condutor**: chave, porta, planta, linha do logo. Curva, tempo, rumo e entrada de texto continuam. Logo real só com arquivo e autorização.

## Transições permitidas

Até três por vídeo.

| Nome | Quando | Como |
|---|---|---|
| Corte no embalo | Passar de uma cena a outra | A cena A sai acelerando 12% do quadro e a B entra do mesmo lado, já em movimento, freando. O corte cai no ponto mais rápido |
| Câmera segue | A próxima ideia mora no mesmo espaço | A câmera anda com o objeto condutor |
| Mergulho | Aprofundar um detalhe | Zoom de 1 para 1,2 na saída, a outra cena vem de 0,75 para 1 |
| Afasta | Mostrar o tamanho do problema | Uma vez, antes da virada |

**A regra por trás:** a direção em que uma cena sai decide de onde a próxima entra. Se uma sai para a esquerda e a outra entra de cima, o olho se perde.

## Proibido

Fade de baixo para cima em tudo, balanço sem motivo, brilho roxo ou neon, vidro fosco, partícula, texto girando em 3D, sombra pesada, três efeitos ao mesmo tempo, palavra de cor diferente no título só para enfeitar.

## Código

```html
<link rel="stylesheet" href="padrao-trena.css">
<div id="quadro" class="cheio"><div id="mundo" class="cheio"> ... </div></div>
<script src="../scripts/motor.js"></script><script src="../scripts/padrao-trena.js"></script>
```

| Comando | Faz |
|---|---|
| `Trena.monta('#fita', {comp, passo})` | Desenha fita e carretel. `passo` é a distância entre dois números |
| `Trena.puxa('#fita', px, quando, duração)` | Estica e trava, com som. Devolve a hora da trava |
| `Trena.recolhe('#fita', px, quando)` | Volta de uma vez |
| `Trena.titulo('#t', quando)` e `Trena.some('#t', quando)` | Entrada e saída de texto |
| `Trena.corte('#a', '#b', quando, 'esquerda')` | Corte no embalo entre duas cenas `.cheio` |
| `Trena.inunda('#fecho', x, y, quando)` | A cor toma a tela a partir de um ponto |
| `Trena.balao('#b', quando)` e `Trena.tranco(quando, força)` | Mensagem e impacto |

Exemplo completo: `assets/exemplo-trena.html`.

## Foto de imóvel com vida

`scripts/foto_viva.py` transforma foto em plano de câmera, com a frente andando mais que o fundo.

```bash
python3 scripts/foto_viva.py sala.jpg folha.jpg --folha --modelo midas.onnx      # confere
python3 scripts/foto_viva.py sala.jpg sala.mp4 --movimento esquerda --dur 2.4 --profundidade folha_prof.png
```

- O modelo de profundidade não vem no pacote. O MiDaS (isl-org) tem versão em `.onnx`. Sem ele, a foto anda inteira.
- Planos seguidos andam para o mesmo lado. `aproxima` leva ao detalhe, `afasta` revela o espaço.
- Linha reta entortou? Baixe `--forca` para 0,6.
- Movimento não muda a foto: não acrescenta vista, móvel nem acabamento. Imagem de projeto leva "imagem ilustrativa".

## Quando chegar referência nova

1. Decupe com a ficha da skill `edicao-video`.
2. Separe de 3 a 5 gestos que se repetem na referência.
3. Para cada um: já temos, combina, ou briga com o caráter "preciso"?
4. Traduza no máximo dois para esta tabela, com curva e tempo. Copie a gramática, nunca a peça.
5. Refaça o exemplo e mostre antes e depois. A mudança vale com o ok da pessoa e vai para a memória.
