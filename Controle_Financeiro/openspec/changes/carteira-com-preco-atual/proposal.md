# Proposal

## Why

A aba Investimentos abre direto num gráfico com um título que ocupa quase metade da tela. Ela não diz quais ativos a pessoa tem, quantos, quanto pagou, quanto valem hoje nem quanto ganhou ao vender. Desde `venda-de-ativos` o site já sabe a quantidade e o preço médio, mas só usa isso para contar o lucro da venda.

O Cauã quer aprimorar a aba e ver o preço atual dos ativos na carteira. Ele escolheu a brapi, no plano grátis, como fonte dos preços.

## What Changes

- Card novo **Sua carteira**, com um ativo por linha: quantidade, preço médio, preço atual, quanto a pessoa pagou, quanto vale hoje, ganho ou perda e proventos recebidos.
- O **preço atual** vem da brapi, buscado pela API do Octapod e guardado por 30 minutos para todas as contas. O navegador não fala com a brapi, e nenhum dado da pessoa sai do Octapod.
- **Quatro números no topo**: quanto a carteira vale hoje, o ganho ou a perda sobre o que pagou, os proventos dos últimos 12 meses e o lucro ou o prejuízo nas vendas.
- Card novo **Vendas**, com o lucro ou o prejuízo de cada venda.
- O painel de proventos fica com o título do tamanho dos outros cards e, no modo escuro, com a cor deles.
- Ativo sem preço na brapi, como Bitcoin e Tesouro, conta pelo valor pago, e o card diz quais são.

## Capabilities

### New Capabilities

- `carteira-de-investimentos`: a carteira por ativo, o preço atual, os números do topo e a lista de vendas.

### Modified Capabilities

- `investimentos`: a aba passa a reunir também os números do topo, a carteira e as vendas.

## Impact

- **Banco**: nada muda.
- **Back-End**: rota nova `GET /api/cotacoes`, só para quem entrou na conta, com o cache em memória. Chave opcional `Brapi__Chave` no Render.
- **Front-End**: `Utils/carteira.ts`, `Services/CotacaoService.ts` e três componentes. A política de conteúdo não muda, porque o navegador só fala com a API do Octapod.
- **Lançamentos atuais**: compra sem quantidade deixa o ativo sem preço médio e sem ganho. Preencher as quantidades é um trabalho nos dados do Cauã, separado deste código e só com o ok dele.
- **README**: a variável nova e a fonte dos preços.
- **Testes**: xUnit e Vitest em cada tarefa.

## Fora do escopo

- Preço de criptomoedas e do Tesouro Direto.
- Histórico do valor da carteira e gráfico do preço de cada ativo.
- Desdobramento, grupamento e bonificação.
- Preço em contas que usam outra moeda.
