# Proposal

## Why

Hoje a venda de uma ação é lançada como Receita da categoria "Vendas" com o valor inteiro da venda. Quem compra e vende o mesmo ativo várias vezes vê a receita crescer a cada venda, embora só tenha ganhado a diferença entre o que pagou e o que recebeu. Ao mesmo tempo, a compra entra em Investimentos e nunca sai de lá, então Receitas e Investimentos ficam inflados juntos.

Vender não é ganhar dinheiro: é trocar a ação de volta por dinheiro. A receita de verdade é o lucro.

## What Changes

- A Receita da categoria "Vendas" ganha um campo opcional **"Quanto você pagou"**: o custo das ações vendidas, ou seja, o preço médio vezes a quantidade, com as taxas da compra.
- Com o custo preenchido, a venda passa a contar assim em todos os totais do site:
  - **Receitas:** só o resultado, valor da venda menos o custo. Lucro soma, prejuízo diminui.
  - **Investimentos:** o custo sai, como um resgate. Num mês em que se vendeu mais do que se comprou, Investimentos fica negativo.
  - **O que sobrou no mês não muda**, porque receitas menos investimentos dá o mesmo valor de antes.
- Exemplo: compra de 10 ações a R$ 20,00 e venda a R$ 25,00. Antes, Receitas subiam R$ 250,00 e Investimentos ficavam com R$ 200,00 para sempre. Agora, Receitas sobem R$ 50,00 e Investimentos voltam a zero. A sobra continua R$ 50,00.
- No calendário e na lista de transações, a venda com custo mostra o resultado como valor, em verde ou vermelho, e o valor da venda no detalhe.
- "No que você investe" e o "Já tenho investido" da simulação descontam o custo das vendas, e não mais o valor vendido.
- O Imposto de Renda continua mostrando o valor vendido em "Vendas por mês", porque a isenção de R$ 20.000,00 por mês é sobre o valor vendido.
- Venda sem custo preenchido continua contando como hoje, com o valor inteiro na receita. Assim nenhum número muda até a pessoa preencher o custo.
- Proventos (categoria "Rendimentos") continuam como receita, sem mudança.

## Capabilities

### New Capabilities

- `venda-de-ativos`: custo da venda e como a venda conta nos totais.

### Modified Capabilities

- `investimentos`: "No que você investe" e o valor já investido da simulação passam a descontar o custo das vendas.

## Impact

- **Banco**: coluna nova `CustoDaVenda` em `Transacoes`, vazia nos lançamentos atuais. O script do Supabase precisa rodar antes do merge.
- **Back-End**: `Transacao` aceita o custo só em Receita da categoria "Vendas", maior ou igual a zero. Criar, editar e listar transações levam o campo.
- **Front-End**: um lugar só (`Utils/valorNosTotais.ts`) diz quanto cada lançamento soma em Receitas e em Investimentos, e os totais do Resumo, da Análise, do relatório, do calendário e dos Investimentos passam a usá-lo. Campo novo nos modais de nova transação e de edição.
- **Exportar lançamentos**: o Excel ganha a coluna do custo.
- **Privacidade**: o site passa a guardar o custo das vendas; `PrivacidadePage.tsx` e `README.md` atualizados.
- **Testes**: xUnit e Vitest em cada tarefa.

## Fora do escopo

- Calcular o preço médio sozinho a partir das compras. Isso pediria a quantidade em cada compra e venda.
- Mostrar o lucro e o imposto devido no Imposto de Renda.
- Preencher o custo das vendas já lançadas: a pessoa edita cada venda.
