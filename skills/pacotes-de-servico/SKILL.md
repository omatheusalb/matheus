---
name: pacotes-de-servico
description: "Organiza serviços para vender separados ou juntos: catálogo, escopo, combinação, conta do preço, três opções e proposta. Use quando a pessoa disser 'quanto cobro', 'monta um pacote', 'vender junto ou separado', 'plano mensal', 'catálogo de serviços'."
---

# Pacotes de serviço

**Antes de tudo:** chame a skill `memoria` e use as fichas do negócio. Se ela já foi aberta nesta conversa, siga.

## 1. Catálogo

Uma linha por serviço. O que não estiver confirmado fica entre colchetes.

| Serviço | Entrega contável | Uma vez ou todo mês | Cliente fornece | Fora do escopo |
|---|---|---|---|---|
| Vídeo pessoal | [n] vídeos de até [s] | Mês | Gravação, aprovação | Verba de anúncio |
| Vídeo para empresa | [n] vídeos, [n] versões | Os dois | Local, porta-voz, marca | Diária extra |
| Direção de post | [n] direções ou artes | Mês | Marca, fotos | Impressão |
| Social media | Calendário, legendas, relatório | Mês | Acesso, aprovação em dia | Atendimento no direct |
| Site | [n] páginas no ar | Uma vez, mais manutenção | Textos, fotos, domínio | Página nova |
| Aplicativo | Protótipo, depois versão 1 | Etapas, depois mês | Regras, quem testa | Função nova |
| Clone de IA com voz | Base, clone testado, [n] vídeos | Uma vez, mais uso mensal | Autorização, gravação | Uso fora do autorizado |

Venda só o que dá para entregar com qualidade hoje. O resto é "em teste", dito assim.

## 2. Separado ou junto

**Separado** quando o cliente tem uma dor só, está testando você ou já tem quem faça o resto. **Junto** quando uma entrega depende da outra ou reaproveita a mesma matéria-prima.

| Combinação | Por que faz sentido junto |
|---|---|
| Clone + vídeo + social media | A base gravada uma vez vira conteúdo do mês |
| Site + direção de post + social media | A mesma identidade e os mesmos textos |
| Vídeo + página + anúncio | A promessa do vídeo continua na página |
| Aplicativo + site + vídeo | Produto, explicação e porta de entrada |

Juntar por juntar vira lista cara. Cada item precisa deixar o outro melhor.

## 3. Conta do preço

Nunca invente valor. Peça os números e faça a conta à vista:

```
Custo = horas x valor da sua hora + ferramentas + terceiros
Reserva = horas de ajuste e imprevisto
Preço = (custo + reserva) / (1 - imposto - margem)
```

- Imposto e margem em decimal, e a soma tem de ficar abaixo de 1. Imposto quem confirma é o contador.
- No pacote, some os preços separados e tire **só o trabalho que deixa de existir** (uma reunião em vez de três, uma gravação em vez de duas). Isso é desconto com motivo.
- Item mensal tem limite de quantidade e de rodadas.
- Preço final é decisão da pessoa ou de quem aprova. Até lá: `[valor a confirmar]`.

## 4. Três opções no máximo

1. **Completa:** resolve a dor inteira. Mostre primeiro.
2. **Recomendada:** o que você faria no lugar do cliente.
3. **Entrada:** um serviço só, com entrega e fim claros.

Diga qual recomenda e por quê. Cliente pediu menos preço? Tire escopo, não margem.

## 5. Quem compra o quê

Faça três perguntas antes de oferecer: o que já tentou, o que acontece se ficar igual por mais três meses, quem aprova. A resposta escolhe o pacote. Não abra a conversa com o catálogo inteiro.

## Entregue

Catálogo, pacote recomendado e versão separada, conta aberta, o que está fora, mensagem curta para apresentar e lista do que falta confirmar. Proposta formal: skill `proposta`.

**Técnica:** ancoragem com escopo. Mostrar primeiro a opção completa dá a referência, e o cliente compara o que perde, não só o que paga.
