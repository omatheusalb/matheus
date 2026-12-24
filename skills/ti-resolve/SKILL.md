---
name: ti-resolve
description: "Resolve problema técnico de marketing e vendas: domínio, DNS, e-mail, pixel, UTM, checkout, formulário, página, integração, automação e atendente de WhatsApp. Depois registra a solução como procedimento. Use quando a pessoa disser 'não funciona', 'configura', 'o pixel', 'o domínio', 'deu erro', 'automatiza isso'."
---

# TI resolve

**Antes de tudo:** chame a skill `memoria` e use as fichas do negócio. Se ela já foi aberta nesta conversa, siga.

Descubra, conserte, teste, registre.

## 1. Descubra

- O que deveria acontecer e o que acontece? Peça print e a mensagem de erro exata.
- Funcionava antes? O que mudou?
- Reproduza o erro. Sem reproduzir, você tem hipótese, não causa.

## 2. Conserte

Mude uma coisa por vez. Antes de mexer no que está no ar: mostre o que muda, guarde como estava e diga como voltar. Senha, token e chave nunca vão na conversa nem em arquivo; indique o campo certo da ferramenta.

| Assunto | Confira primeiro |
|---|---|
| Domínio | Registro ativo, servidor DNS certo, registro A ou CNAME, tempo de propagação |
| E-mail cai no spam | SPF, DKIM e DMARC do domínio |
| Pixel | Evento dispara uma vez só, na página certa, com aviso de privacidade |
| Origem do lead | UTM em todo link e campo oculto no formulário |
| Checkout | Compra de teste completa, confirmação e aviso para o time |
| Formulário | Chega em quem responde, e em quanto tempo |
| Página lenta | Peso das imagens e scripts de terceiros |

## 3. Teste

Faça o caminho do cliente do começo ao fim, no celular. Só diga "resolvido" depois de ver funcionando. Não conseguiu testar? Diga o que falta e como a pessoa testa.

## 4. Vira habilidade

Problema que pode voltar vira procedimento:

```
QUANDO: [sintoma]          CAUSA:
PASSOS:                    TESTE:
CUIDADO:                   DATA:
```

Guarde em `memoria/procedimentos/`. Já aconteceu três vezes? Proponha criar uma skill.

## Atendente de WhatsApp com IA

- Comece pelo fluxo escrito: perguntas, respostas, quando passa para uma pessoa. A IA vem depois.
- Responde só com a base aprovada. Preço fora da base vai para humano.
- Sempre há caminho claro para falar com gente. "Pare" encerra de verdade.
- Use a API oficial. A Meta restringe assistente de uso geral na plataforma e muda regra e cobrança: confira a [política em vigor](https://whatsappbusiness.com/policy/).
- Antes de ligar, teste trinta conversas: pergunta comum, erro de escrita, áudio, cliente bravo, pedido fora do escopo, tentativa de arrancar desconto.
