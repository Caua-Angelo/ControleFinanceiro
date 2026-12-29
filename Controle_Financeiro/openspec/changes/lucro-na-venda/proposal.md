# Proposal

## Why

Hoje a venda de uma ação é lançada como Receita da categoria "Vendas" com o valor inteiro da venda. Quem compra e vende o mesmo ativo várias vezes vê a receita crescer a cada venda, embora só tenha ganhado a diferença entre o que pagou e o que recebeu. Ao mesmo tempo, a compra entra em Investimentos e nunca sai de lá, então Receitas e Investimentos ficam inflados juntos.

Vender não é ganhar dinheiro: é trocar a ação de volta por dinheiro. A receita de verdade é o lucro. O Cauã quer continuar digitando quanto pagou em cada compra e que o site calcule o preço médio e o lucro sozinho.

## What Changes

- Investimentos e Receitas da categoria "Vendas" ganham um campo opcional **Quantidade**. Na compra, o valor continua sendo quanto a pessoa pagou, com as taxas.
- O site calcula o **preço médio** de cada ativo a partir das compras: total pago dividido pela quantidade comprada. A venda não muda o preço médio, só a quantidade que sobra.
- O **custo da venda** é o preço médio vezes a quantidade vendida. Com ele, a venda passa a contar assim em todos os totais:
  - **Receitas:** só o resultado, valor da venda menos o custo. Lucro soma, prejuízo diminui.
  - **Investimentos:** o custo sai, como um resgate. Num mês em que se vendeu mais do que se comprou, Investimentos fica negativo.
  - **O que sobrou no mês não muda**, porque receitas menos investimentos dá o mesmo valor de antes.
- Exemplo: compra de 10 ações por R$ 200,00 e venda das 10 por R$ 250,00. Antes, Receitas subiam R$ 250,00 e Investimentos ficavam com R$ 200,00 para sempre. Agora, Receitas sobem R$ 50,00 e Investimentos voltam a zero. A sobra continua R$ 50,00.
- No formulário da venda aparecem o preço médio, quantas o site acha que a pessoa tem e o lucro ou o prejuízo, antes de salvar.
- No calendário e na lista de transações, a venda calculada mostra o resultado como valor, em verde ou vermelho, e o valor da venda no detalhe.
- O card de Investimentos mostra "resgatado" quando o mês fica negativo, e os gráficos desenham esse mês em zero.
- "No que você investe" e o "Já tenho investido" da simulação descontam o custo das vendas, e não mais o valor vendido.
- O Imposto de Renda continua mostrando o valor vendido em "Vendas por mês", porque a isenção de R$ 20.000,00 por mês é sobre o valor vendido.
- Quando falta quantidade na venda ou em alguma compra anterior do mesmo ativo, ou a venda tem mais do que a pessoa tinha, a venda conta como hoje, com o valor inteiro na receita, e o formulário diz o que falta. Assim nenhum número muda até as quantidades estarem preenchidas.
- Proventos (categoria "Rendimentos") continuam como receita, sem mudança.

## Capabilities

### New Capabilities

- `venda-de-ativos`: quantidade, preço médio, custo da venda e como a venda conta nos totais.

### Modified Capabilities

- `investimentos`: "No que você investe" e o valor já investido da simulação passam a descontar o custo das vendas.

## Impact

- **Banco**: coluna nova `Quantidade` em `Transacoes`, vazia nos lançamentos atuais. O script do Supabase precisa rodar antes do merge.
- **Back-End**: `Transacao` aceita a quantidade só em Investimento e em Receita da categoria "Vendas", maior que zero. Criar, editar e listar transações levam o campo.
- **Front-End**: `Utils/precoMedio.ts` calcula o custo de cada venda, e `Utils/valorNosTotais.ts` diz quanto cada lançamento soma em Receitas e Investimentos. Os totais do Resumo, da Análise, do relatório, do calendário e dos Investimentos passam a usá-lo. Campo novo nos modais de nova transação e de edição.
- **Lançamentos atuais**: compras e vendas já lançadas ficam sem quantidade. Depois do merge, a skill que lança o Investidor 10 pode preencher as quantidades delas, com o ok do Cauã na rodada, e passa a mandar a quantidade nos lançamentos novos.
- **Exportar lançamentos**: no Excel e no PDF, a venda calculada vira duas linhas, o lucro e o custo, para os totais baterem com o Resumo.
- **Privacidade**: o site passa a guardar a quantidade dos investimentos e das vendas; `PrivacidadePage.tsx` e `README.md` atualizados.
- **Testes**: xUnit e Vitest em cada tarefa.

## Fora do escopo

- Desdobramento, grupamento e bonificação, que mudam a quantidade sem compra nem venda.
- Mostrar o lucro e o imposto devido no Imposto de Renda.
- Preencher as quantidades dos lançamentos atuais no banco por script.
