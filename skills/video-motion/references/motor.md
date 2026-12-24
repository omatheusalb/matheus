# Motor: comandos

O quadro depende só do tempo. Não use `setTimeout`, `Math.random`, transição ou animação de CSS, nem vídeo ou GIF dentro do HTML: o gerador não acompanha.

```html
<div id="mundo"> ... </div>           <!-- o que a câmera move -->
<h1 data-ler>Texto</h1>               <!-- data-ler: o gerador confere tempo e área segura -->
<script src="../scripts/motor.js"></script>
<script>
const { anima, quebra, camera, deriva, vida, som, fala } = Motion;
Motion.video({ dur: 12, fps: 30, w: 1080, h: 1920 });   // 1920x1080 e 1080x1080 também servem
</script>
```

| Comando | Faz |
|---|---|
| `anima(alvo, {y: [200, 0], op: [0, 1]}, quando, duração, curva, passo)` | Move de um valor a outro. Um número só (`{y: 0}`) parte de onde parou. `passo` atrasa cada elemento |
| `quebra(alvo, 'palavra' ou 'letra')` | Separa o texto atrás de máscara e devolve as partes para `anima` |
| `camera(quando, {x, y, z, r}, duração, curva)` | Move `#mundo`. `x` e `y` são o ponto no centro do quadro, `z` é o zoom |
| `deriva(alvo, {y: 6, r: 0.4}, período)` | Vida mínima, sem parar |
| `vida(alvo, de, ate)` | O elemento só existe nesse intervalo |
| `som(tipo, quando, volume)` | `sopro`, `estalo`, `toque`, `baque`, `sobe`. Gerados pelo próprio script |
| `fala(de, ate, texto)` | Vai para a legenda `.srt` |

**Propriedades:** `x` `y` (px), `s` `sx` `sy` (escala), `r` `rx` `ry` (graus), `inclina`, `op`, `blur`, `traco` (desenha linha de SVG, de 0 a 1), `num` (contador), `corte: [cima, direita, baixo, esquerda]` em %, `circulo: [raio, x, y]`, e qualquer variável CSS, como `'--cor'`, para misturar cor, largura ou peso de fonte.

**Curvas:** `saida`, `entrada`, `ambos`, `suave`, `passa`, `mola`, `linear`, ou uma função sua.

## Cuidados

- Todo elemento animado precisa de estado inicial: use `[de, para]` na primeira vez.
- O mesmo elemento não recebe `quebra` duas vezes.
- Fonte vai em arquivo junto do projeto, com licença. A pasta `assets/fontes` traz a Archivo, de licença aberta (OFL), com largura e peso variáveis.
- `letter-spacing` negativo cola as palavras: compense com `word-spacing: .1em`.
- Logo em SVG, com caminhos separados, anima melhor que imagem.
- Foto e vídeo gravado entram como imagem ou na edição, com a skill `edicao-video`.
