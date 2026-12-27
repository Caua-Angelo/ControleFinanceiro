# Aba Investimentos, com proventos e projeção

## Why

- Os proventos e o card "No que você investe" ficam no meio dos gastos, na aba Análise.
- Não há como ver quanto a carteira pode pagar em dividendos daqui a alguns anos.

## What Changes

- O Resumo ganha a aba "Investimentos", depois de "Análise", com o mesmo filtro de 3, 6 e 12 meses. No celular, para as cinco abas caberem numa linha, "Visão geral" vira "Geral" e "Investimentos" vira "Investir".
- Saem da Análise e vão para a aba nova os proventos e o card "No que você investe". A Análise continua comparando gastos e investimentos por mês, porque a média do que sobra depende dos dois.
- **Proventos** ganham outro visual: uma área na largura toda, cheia até o mês atual e tracejada dali em diante, com uma linha que se arrasta. Uma ficha acompanha a linha com o mês, a distância até ele ("Daqui a 2 meses"), o recebido e o a receber. Embaixo ficam os pagamentos do mês.
- **Projeção** é nova: mostra quanto a carteira pagaria por mês em dividendos, comparando dois valores de aporte. A pessoa define:
  - quanto já tem investido, que começa com a soma da conta;
  - quanto investe por mês e o valor para comparar;
  - o tempo, de 1 a 40 anos;
  - o rendimento em dividendos por ano;
  - a variação anual do valor dos ativos, que pode ser negativa;
  - se reinveste os dividendos.
- As escolhas da simulação ficam no navegador, separadas por conta, e somem quando a conta é excluída. A política de privacidade passa a dizer isso.
- O CI passa a medir a aba nova no Lighthouse e a conferir os nomes dos meses nos gráficos dela.

## Impact

- Só o site. Sem mudança na API nem no banco. A simulação não acompanha a pessoa em outro aparelho.
- O visual vem de uma ideia do React Bits Pro (Hero 57), com código próprio e sem pacote novo.
- Fora desta mudança: cotação dos ativos, inflação, imposto e projeção por ativo.
