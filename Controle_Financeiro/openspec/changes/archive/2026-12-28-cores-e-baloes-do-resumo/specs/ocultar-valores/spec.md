## MODIFIED Requirements

### Requirement: Valores escondidos em todas as telas de consulta
Com os valores escondidos, todo valor em dinheiro exibido para consulta SHALL ser substituído por `R$ ••••`, mantendo o sinal de receita ou despesa quando a tela o mostra. Isso MUST valer para a faixa de totais, a aba Cartões, as transações, as compras parceladas, o calendário, a fatura do cartão e os gráficos de Evolução.

#### Scenario: Faixa de totais escondida
- **WHEN** os valores estão escondidos
- **THEN** Receitas, Despesas e Investimentos mostram `R$ ••••`
- **AND** nenhum número em reais nem a porcentagem gasta aparece no texto da faixa

#### Scenario: Lista de transações escondida
- **WHEN** os valores estão escondidos e a pessoa abre a aba Transações
- **THEN** cada transação mostra a descrição, a data e a categoria normalmente
- **AND** o valor aparece como `+ R$ ••••` ou `- R$ ••••`, conforme o tipo

#### Scenario: Calendário e fatura escondidos
- **WHEN** os valores estão escondidos
- **THEN** os lançamentos do calendário, o total da fatura e o rótulo "Cartões · R$ ••••" não mostram números em reais

#### Scenario: Leitor de tela não lê valores escondidos
- **WHEN** os valores estão escondidos
- **THEN** os `aria-label` que antes continham valores em reais não contêm nenhum número em reais

### Requirement: Limite do total escondido
Com os valores escondidos, a marca do limite na barra da receita MUST NOT aparecer, e os valores e a % do limite SHALL aparecer como `R$ ••••` e `••%`.

#### Scenario: Limite escondido
- **WHEN** os valores estão escondidos e existe limite para o total
- **THEN** o card não mostra a marca nem se o gasto está dentro do limite
