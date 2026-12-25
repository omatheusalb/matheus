# Time de Agentes: vídeo, site, app, marketing e vendas no Claude

Um Diretor e 21 especialistas que trabalham em português. Você diz o que precisa, eles preparam, você aprova. Nada é publicado, enviado ou pago sem o seu ok.

## Comece em três passos

**1. Instale.** No Claude Code:

```
/plugin marketplace add omatheusalb/matheus
/plugin install time-de-agentes@matheus
```

Ou abra este repositório no Claude Code (macOS, Linux ou nuvem): o time já carrega.

**2. Responda cinco perguntas.** Diga `Diretor, vamos começar`. Ele pergunta o que você vende, como as pessoas compram, o que você já tem, qual é o seu jeito e o que não pode dizer.

**3. Aprove ou ajuste.** Peça do seu jeito:

| Você diz | O time entrega |
|---|---|
| "Preciso de R$ 1.000 até sexta" | A conta de vendas e conversas por dia, e quem abordar primeiro |
| "Estuda esses três concorrentes" | A brecha que ninguém ocupou, com link e data |
| "Monta a campanha inteira" | Oferta, copy, vídeo, carrossel, página, anúncio desligado e respostas |
| "O cliente perguntou quanto custa" | A mensagem pronta para colar |
| "Tenho reunião com X amanhã" | Uma página: objetivo, perguntas, objeção e fechamento |
| "Treino de objeção" | O Claude vira o cliente e dá nota |
| "Quero um vídeo para a empresa" | Briefing, roteiro, folha de produção e o que gravar |
| "Clona a minha voz" | Autorização, roteiro da gravação e ficha de teste |
| "Vendo site e vídeo juntos ou separados?" | As duas versões, com a conta aberta |
| "Quebra a cabeça comigo nessa conversa" | A dor que ninguém falou, três saídas e o teste da semana |
| "Monta um projeto com essa ideia" | Opinião franca, primeiro público, peças, conta, riscos e 30 dias |
| "Time hoje" | Três prioridades e o que espera você |

## O time

| Agente | Faz |
|---|---|
| **diretor** | Pergunta, divide, confere e entrega o pacote |
| **espiao** | Concorrentes, anúncios, tendências |
| **estrategista** | Meta, oferta, preço, pacote junto ou separado |
| **copywriter** | Anúncio, e-mail, legenda, roteiro com três começos |
| **produtor-video** | Vídeo pessoal ou de empresa, do briefing ao final |
| **clone-ia** | Clone com rosto e voz, só com autorização |
| **motion** | Motion design: conceito, tipografia animada, vinheta, transição e som |
| **editor** | Corte de pausas, legenda, plano de edição |
| **social-media** | Calendário, canais, leitura dos números |
| **diretor-arte** | Direção de post e padrão do feed |
| **carrossel** | Sete lâminas, com imagem pronta |
| **pagina** | Página de venda com um botão só |
| **sites** | Site completo, do mapa à entrega |
| **apps** | Aplicativo: protótipo, primeira versão, loja |
| **trafego** | Campanha pronta para aprovar, desligada |
| **comercial** | Resposta para cliente e quebra de objeção |
| **suporte-ti** | Domínio, pixel, checkout, automação |
| **prospector** | Conta, gatilho, primeira mensagem, cadência |
| **closer** | Reunião, proposta, negociação, follow-up |
| **especialista-marca** | Registro e renovação no INPI |
| **imobiliario** | Construtora, imobiliária e corretor: dor, pauta, vídeo, stand e regra de anúncio |
| **revisor** | Última porta: número sem fonte e promessa não passam |

São 34 skills em [`skills/`](skills/). O Diretor escolhe a certa; você não precisa decorar nenhuma.

## As travas

Antes de um conector enviar mensagem, publicar, agendar, compartilhar, comentar ou mexer em campanha, o Claude Code para e pede a sua confirmação. É uma regra do sistema ([`hooks/hooks.json`](hooks/hooks.json)), não só uma instrução para a IA.

**O que a trava não cobre:** ela reconhece a ação pelo nome da ferramenta. Conector com nome fora do padrão, comando de terminal e navegador passam por ela. E ela funciona no Claude Code; em outros aplicativos, valem a instrução das skills e as confirmações do próprio aplicativo. Leia antes de aprovar.

## A memória

Três fichas guiam tudo: **negócio**, **jeito de falar** e **o que não pode dizer**. Os modelos em branco estão em [`skills/memoria/references/`](skills/memoria/references/). As suas ficam na pasta `memoria/` do seu projeto, que não sobe para o GitHub.

## O que roda de verdade

| Script | Resultado | Precisa de |
|---|---|---|
| `video-motion/scripts/render_motion.js` | Animação em mp4, com desfoque de movimento e efeitos sonoros | Node, Playwright, ffmpeg |
| `video-motion/scripts/foto_viva.py` | Foto vira plano de câmera, com profundidade | Python, OpenCV, ffmpeg |
| `carrossel-sete/scripts/render_carrossel.js` | PNGs 1080x1350 | Node, Playwright |
| `edicao-video/scripts/editar.py` | Corte de pausas, zoom, legenda e volume | Python, ffmpeg |
| `revisao-final/scripts/checar_peca.py` | Lista de trechos suspeitos | Python |

Sem esses programas, o time entrega roteiro e plano de edição para CapCut ou Canva.

## Limites honestos

- O time prepara o clone de IA, mas não cria: isso acontece na ferramenta, na conta de quem é dono do rosto e da voz.
- O vídeo de motion sai sem voz: grave a narração ou use uma ferramenta de voz.
- Instagram e bibliotecas de anúncio costumam bloquear leitura automática. Mande print ou gravação de tela.
- Chamar vários agentes gasta bem mais do seu limite de uso. Para tarefa simples, o Diretor usa uma skill só.
- Nenhum resultado de venda é prometido.

## Testes

```bash
bash scripts/validar.sh           # estrutura, travas, checador, privacidade
bash scripts/validar.sh --midia   # também gera vídeo, carrossel e corte
```

De onde vieram as ideias e os números: [`FONTES.md`](FONTES.md).
