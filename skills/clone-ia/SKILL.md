---
name: clone-ia
description: "Cria e usa clone de IA de uma pessoa que autorizou, com rosto e voz: autorização, gravação da base, criação na ferramenta, teste, roteiro, rótulo e entrega. Use quando a pessoa disser 'clone de IA', 'clonar minha voz', 'avatar', 'vídeo sem eu gravar', 'clone para o cliente'."
---

# Clone de IA com voz

**Antes de tudo:** chame a skill `memoria` e use as fichas do negócio. Se ela já foi aberta nesta conversa, siga.

## 1. Porta de entrada

Responda antes de qualquer gravação:

1. O clone é de quem? A própria pessoa está pedindo ou autorizou por escrito?
2. Para quê, em quais canais e por quanto tempo?
3. Quem aprova cada texto?

Sem autorização, pare. Modelo em `references/autorizacao.md`. **Não faça:** figura pública sem contrato, menor, falecido sem herdeiros, conteúdo íntimo, política sem revisão jurídica, golpe, depoimento falso ou fala que a pessoa não aprovou.

## 2. Como as ferramentas funcionam

Regras conferidas por busca em 24/12/2026. Confira na página oficial antes de fechar com cliente.

- **Rosto (HeyGen):** o gêmeo digital exige vídeo de consentimento da própria pessoa. O cliente pode gravar por um link; envio de arquivo pronto fica no plano Enterprise ([documentação](https://developers.heygen.com/docs/avatar-consent)).
- **Voz profissional (ElevenLabs):** só da própria voz, com verificação. **Nem com autorização** você pode clonar a de outra pessoa ([regra](https://elevenlabs.io/docs/help-center/product/voices/voice-cloning/can-i-create-a-professional-voice-clone-of-someone-elses-voice)). O cliente cria na conta dele e compartilha por link privado ([como](https://elevenlabs.io/docs/help-center/product/voices/my-voices/how-do-i-share-a-voice)). Se ele parar de compartilhar, o acesso acaba.
- **Quantidade de áudio:** pelo menos 30 minutos; o ideal fica perto de 2 a 3 horas ([documentação](https://elevenlabs.io/docs/eleven-creative/voices/voice-cloning/professional-voice-cloning)).
- Português, preço e uso comercial: `[a confirmar no plano escolhido]`.

**Para cliente:** conta, rosto e voz no nome dele. Você entra como quem opera.

## 3. Grave a base

- **Voz:** lugar sem eco, mesmo microfone e distância, só a pessoa falando, no tom que o clone vai usar. Sem música, sem outra voz.
- **Imagem:** luz de frente, câmera parada na altura dos olhos, roupa que não data, gestos naturais, pausas com a boca fechada.
- Use texto parecido com o que o clone vai dizer. O clone copia também o tom cansado.

## 4. Teste antes de prometer

Faça uma amostra de 20 a 30 segundos com nome próprio, número, sigla, pergunta e uma frase com emoção. A própria pessoa dá nota de 0 a 5:

| Parece comigo | Pronúncia | Boca e voz juntas | Gesto natural | Eu publicaria |
|---|---|---|---|---|

Qualquer nota abaixo de 4 volta para a base ou para o texto.

## 5. Escreva para o clone

Frase curta. Número e sigla por extenso como se fala. Vírgula onde a pessoa respira. Troque o plano ou cubra com imagem nos trechos longos. Emoção forte, pedido de desculpa e notícia delicada: a pessoa grava de verdade.

## 6. Publique com rótulo

- Vídeo realista ou voz que parece real, feitos ou alterados por IA, pedem o rótulo da plataforma no Instagram ([regra](https://help.instagram.com/761121959519495)). Desde dezembro de 2026, conteúdo realista sem rótulo perde recomendação ([TechCrunch](https://techcrunch.com/2026/12/02/instagram-cracks-down-on-undisclosed-realistic-ai-generated-content/)).
- Em publicidade, o guia do Conar em vigor desde junho de 2026 pede transparência com IA e avatar ([Propmark](https://propmark.com.br/digital/conar-atualiza-guia-de-publicidade-com-influenciadores-e-inclui-regras-sobre-ia/)).
- Cada peça tem registro: texto, quem aprovou, data e onde saiu.

## 7. Venda sem exagerar

O cliente compra tempo e constância: grava a base uma vez e aprova textos depois. Não prometa "ninguém percebe", alcance ou venda. Pode ir sozinho (criação do clone) ou com roteiro, edição e social media: skill `pacotes-de-servico`.

## Encerramento

A pessoa pode desistir. Combine antes: parar o uso, apagar o clone e a base, tirar acessos e o que acontece com as peças já publicadas.

## Entregue

Autorização preenchida, roteiro da base, ficha de teste, textos para o clone, rótulo por canal e o que falta confirmar.
