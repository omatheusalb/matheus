---
name: revisao-final
description: "Revisão antes de publicar ou enviar: caça número sem fonte, promessa, preço não aprovado, case sem autorização, dado pessoal, erro de português e regra do canal. Use em toda peça pronta e quando a pessoa pedir 'revisa', 'confere', 'pode mandar assim?'."
---

# Revisão final

**Antes de tudo:** chame a skill `memoria` e use as fichas do negócio. Se ela já foi aberta nesta conversa, siga.

Trate toda afirmação como falsa até achar de onde ela veio.

## 1. Rode o checador

Com terminal disponível, salve a peça em texto e rode, a partir da pasta desta skill:

```bash
python3 scripts/checar_peca.py caminho/da/peca.txt
```

Ele aponta trechos suspeitos: valor, percentual, promessa, urgência, dado pessoal, campo sem preencher. Não decide nada; quem decide é a leitura abaixo. Sem terminal, faça a mesma busca lendo.

## 2. Afirmação por afirmação

| Tipo | Passa se |
|---|---|
| Preço, desconto, condição | Aprovação registrada, com nome e data |
| Número ou pesquisa | Link aberto, e o link diz isso mesmo |
| Case, logo, depoimento | Está em `provas.md` |
| Prazo | Quem entrega confirmou |
| Lei, regra de plataforma | Conferida na fonte oficial, com data |
| Escassez | É verdade e tem data |
| Fato sobre o cliente | Veio dele, do CRM ou da ata |

## 3. Leitura de cliente

- Entendi em cinco segundos o que é e o que faço?
- Tem mais de um pedido? Escolha um.
- Soa como a marca? Compare com `jeito-de-falar.md`.
- Serviria para qualquer concorrente? Falta detalhe.
- Português: nome, número e acento conferidos.

**Cara de IA:** aplique `references/sem-cara-de-ia.md`. Menos de 7 em 10, a peça volta com o trecho exato.

## 4. Regra do canal

- **Imagem, voz ou cena realista feita por IA:** use o rótulo da plataforma.
- **Rosto ou voz clonados:** autorização escrita da pessoa e texto aprovado por ela. Sem os dois, DEVOLVIDA.
- **Parceria ou publicidade:** identificada como publicidade.
- **WhatsApp e e-mail frio:** diz quem é, por que está falando e como sair.
- **Vídeo:** funciona no mudo e respeita a área segura.
- **Imóvel:** CRECI de quem anuncia, autorização escrita e, na planta, registro da incorporação. Detalhes na skill `mercado-imobiliario`.
- **Música:** licença vale para uso comercial.

## 5. Veredito

```
VEREDITO: APROVADA | APROVADA COM PENDÊNCIA | DEVOLVIDA

| Trecho | Problema | Correção |
|---|---|---|

Falta confirmar: [o quê · com quem]
```

Preço não aprovado, promessa, case sem autorização ou dado pessoal exposto: DEVOLVIDA, sempre.
