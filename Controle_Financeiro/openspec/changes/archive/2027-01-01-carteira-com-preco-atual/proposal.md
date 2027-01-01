# Proposal

## Why

A aba Investimentos abre direto num gráfico com um título que ocupa quase metade da tela. Ela não diz quais ativos a pessoa tem, quantos, quanto pagou, quanto valem hoje nem quanto ganhou ao vender. Desde `venda-de-ativos` o site já sabe a quantidade e o preço médio, mas só usa isso para contar o lucro da venda.

O Cauã quer aprimorar a aba e ver o preço atual dos ativos na carteira. Ele escolheu a brapi, no plano grátis, como fonte dos preços.

## What Changes

- Card novo **Sua carteira**, no topo da aba, inspirado na tabela do Investidor 10 que o Cauã gosta: um ativo por linha, com o logo da empresa, quantidade, preço médio, preço atual, variação, rentabilidade, proventos recebidos, saldo e % da carteira. As colunas podem ser ordenadas.
- O alto do card resume a carteira: quantos ativos, valor total, variação, rentabilidade e a % que os proventos renderam nos últimos 12 meses, a mesma taxa que a Simulação já usa.
- O **preço atual** vem da brapi, buscado pela API do Octapod e guardado por 30 minutos para todas as contas. O navegador não fala com a brapi, e nenhum dado da pessoa sai do Octapod.
- Card novo **Vendas**, com o lucro ou o prejuízo de cada venda e o total.
- O painel de proventos fica com o título do tamanho dos outros cards e, no modo escuro, com a cor deles.
- Ativo sem preço na brapi, como Bitcoin e Tesouro, conta pelo valor pago, e o card diz quais são.
- A **rentabilidade** soma a variação do preço, os proventos e o lucro das vendas. Um **"i" de informação** explica cada número quando a pessoa passa o mouse, e o texto que dizia o que são proventos vai para um "i" também.

## Capabilities

### New Capabilities

- `carteira-de-investimentos`: a carteira por ativo, o preço atual e a lista de vendas.

### Modified Capabilities

- `investimentos`: a aba passa a reunir também a carteira e as vendas.

## Impact

- **Banco**: nada muda.
- **Back-End**: rota nova `GET /api/cotacoes`, só para quem entrou na conta, e `GET /api/cotacoes/logos/{ativo}`, com os logos da brapi, as duas com cache em memória. Chave opcional `Brapi__Chave` no Render.
- **Front-End**: `Utils/carteira.ts`, `Services/CotacaoService.ts` e dois componentes. A política de conteúdo passa a aceitar imagens da API do Octapod.
- **Lançamentos atuais**: nada muda. Compra sem quantidade deixa o ativo sem preço médio e sem ganho, e o card avisa.
- **README**: a variável nova e a fonte dos preços.
- **Testes**: xUnit e Vitest em cada tarefa.

## Fora do escopo

- "% Ideal" e "Comprar?" do Investidor 10, que pedem uma meta para cada ativo.
- "Yield on Cost", que precisa do dividendo por cota de cada empresa.
- Preço de criptomoedas e do Tesouro Direto.
- Histórico do valor da carteira e gráfico do preço de cada ativo.
- Desdobramento, grupamento e bonificação.
- Preço em contas que usam outra moeda.
