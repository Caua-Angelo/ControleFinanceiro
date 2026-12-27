# Proventos recebidos e a receber na Análise

## Why

- Os proventos futuros já são lançados no Octapod, mas não há onde ver, mês a mês, quanto já caiu e quanto falta receber.
- Uma página ou um card novo só para isso deixaria o site mais espalhado. O painel do topo da Análise já é o lugar do gráfico mês a mês.

## What Changes

- O painel escuro do topo da Análise ganha um botão com duas opções: "Gastos e investimentos", que continua abrindo primeiro, e "Proventos".
- Em "Proventos", o painel mostra:
  - em destaque, a soma de tudo que falta receber e até que mês vai;
  - quanto já foi recebido nos meses do gráfico e quanto cai no próximo mês;
  - uma barra por mês, cheia para o que já foi recebido e tracejada para o que falta receber;
  - os 3 próximos pagamentos, com dia, ativo e valor. Passar o mouse, tocar ou chegar pelo teclado num mês troca a lista pelos pagamentos daquele mês.
- O filtro de 3, 6 ou 12 meses vale para trás e para a frente, com o mês atual no meio. O que for pago depois do último mês do gráfico continua na soma do destaque.
- Com 12 meses são 25 barras: o valor aparece só no mês apontado, para um número não cobrir o outro.
- Provento é toda Receita da categoria "Rendimentos", a mesma regra do resumo do imposto de renda. É "a receber" enquanto a data não chega.
- Quem não tem nenhum provento não vê o botão.
- O olhinho esconde os valores e deixa todas as barras da mesma altura.

## Impact

- Só o site. Sem mudança na API nem no banco.
- O gráfico, os totais e as regras de "Gastos e investimentos" não mudam.
- Fora desta mudança: filtro por ativo, visão anual e buscar proventos sozinho no Investidor 10.
