## MODIFIED Requirements

### Requirement: Valores em reais não quebram
Um valor em reais (por exemplo "R$ 7.700,00") MUST aparecer inteiro numa só linha em qualquer card, nas larguras a partir de 360px.

#### Scenario: Indicadores do Resumo no celular
- **WHEN** o usuário abre o Resumo numa tela de 390px
- **THEN** Receitas, Despesas, Investimentos e Sobrou, ou Faltou, aparecem um por linha, cada valor inteiro numa linha

#### Scenario: Total da fatura no celular
- **WHEN** o usuário abre o Resumo numa tela de 390px com fatura de R$ 464,00
- **THEN** o total da fatura aparece inteiro numa linha

#### Scenario: Indicadores do Resumo no computador
- **WHEN** o usuário abre o Resumo numa tela de 1440px
- **THEN** os quatro indicadores aparecem lado a lado numa linha
