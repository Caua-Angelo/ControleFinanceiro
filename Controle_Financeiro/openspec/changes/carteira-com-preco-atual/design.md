# Design

## Context

- `Utils/precoMedio.ts` percorre as compras e vendas por ativo, mas só devolve o resultado de cada venda, não a posição final.
- O nome do ativo é a descrição da transação, como `PETR4`.
- Testado em 01/01/2027: `GET https://brapi.dev/api/quote/list?limit=10000` devolve numa só resposta (cerca de 490 KB) o último preço de 2.000 ativos da B3: ações, units, BDRs, ETFs e fundos imobiliários. PETR4 e VALE3 vieram com o mesmo preço da consulta individual. A lista respondeu sem chave; a consulta individual de MXRF11 exige chave.
- O plano grátis tem 1.000 consultas por mês, atualiza a cada 30 minutos e aceita 1 ativo por consulta individual.

## Goals / Non-Goals

**Goals:**
- Mostrar o que a pessoa tem, quanto pagou e quanto vale hoje.
- Caber no plano grátis com qualquer número de contas.
- A aba continuar funcionando se a brapi cair.

**Non-Goals:**
- Preço em tempo real.

## Decisions

1. **A API busca a lista inteira, e não ativo por ativo.** Uma consulta serve todas as contas. A busca só acontece quando alguém abre a aba. Fora do pregão (dias úteis, das 10h às 18h30 de Brasília) o preço guardado vale até o próximo pregão. São no máximo 18 buscas por dia útil, cerca de 400 por mês.
2. **Cache em memória, sem tabela.** Se a API reiniciar, a próxima visita busca de novo. Pedidos ao mesmo tempo esperam a mesma busca.
3. **Falha da brapi devolve o último preço guardado, com a hora dele.** Sem nenhum guardado, a lista vem vazia, e a carteira mostra só o que foi pago. Depois de uma falha, a API espera 5 minutos para tentar de novo.
4. **A chave é opcional e vai no cabeçalho `Authorization`, lida de `Brapi__Chave`.** Hoje a lista responde sem chave; com ela, o site continua funcionando se isso mudar.
5. **A rota devolve todos os preços, e não só os da pessoa,** em formato curto (`{ "PETR4": 41.8 }`), para os nomes dos ativos não irem no endereço. A resposta é comprimida e guardada pelo navegador por 10 minutos.
6. **Ativo sem quantidade completa** não mostra preço médio, valor de hoje nem ganho. O card diz que falta a quantidade e conta pelo valor pago.
7. **Conta em outra moeda** não mostra preço atual, porque a brapi cota em real e o site não converte.

8. **Variação e rentabilidade.** Variação é o valor de hoje contra o valor pago. Rentabilidade soma ao valor de hoje os proventos recebidos desde que a pessoa começou a posição atual. As vendas ficam de fora, no card delas; por isso o número pode ser menor que o do Investidor 10, que parece somar o lucro de vendas antigas.
9. **Logos pela API do Octapod.** Carregar direto de `icons.brapi.dev` contaria à brapi quais ativos cada visitante tem. A API busca o logo de um código que existe na lista, guarda em memória e o entrega como imagem, com `Content-Security-Policy` que impede script no SVG. A rota não exige login, porque a tag de imagem não manda o token. Sem logo, aparecem as duas primeiras letras do nome.
10. **Uma linha por ativo vira cartão abaixo de 1280 px**, porque as 9 colunas não cabem.

## Risks / Trade-offs

- [A brapi passar a exigir chave ou mudar a resposta] → a carteira volta a mostrar só o valor pago, e a chave pode ser posta no Render sem publicar de novo.
- [Os termos da brapi proíbem redistribuir os dados] → a rota exige login. Antes de abrir o site para muita gente, confirmar com a brapi.
- [Preço de fundo ou ação com pouca negociação pode ser antigo] → o card diz a hora da última busca, e não a do negócio.
