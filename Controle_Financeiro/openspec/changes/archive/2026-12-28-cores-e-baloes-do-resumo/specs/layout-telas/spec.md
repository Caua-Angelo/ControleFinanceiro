## MODIFIED Requirements

### Requirement: Valores em reais não quebram
Um valor em reais (por exemplo "R$ 7.700,00") MUST aparecer inteiro numa só linha em qualquer card, nas larguras a partir de 360px.

#### Scenario: Indicadores do Resumo no celular
- **WHEN** o usuário abre o Resumo numa tela de 390px
- **THEN** Receitas, Despesas e Investimentos aparecem com cada valor inteiro numa linha

#### Scenario: Total da fatura no celular
- **WHEN** o usuário abre o Resumo numa tela de 390px com fatura de R$ 464,00
- **THEN** o total da fatura aparece inteiro numa linha

#### Scenario: Indicadores do Resumo no computador
- **WHEN** o usuário abre o Resumo numa tela de 1440px
- **THEN** os três indicadores aparecem lado a lado numa linha

### Requirement: Visão geral sem avisos do WAVE
Na Visão geral, nenhuma letra SHALL ter 10px ou menos, os valores grandes dos totais MUST NOT ser parágrafos, e nenhuma dica SHALL repetir um texto do próprio elemento.

#### Scenario: Medidor da meta
- **WHEN** a pessoa tem uma meta com prazo ou sem prazo
- **THEN** o número e o "%" do medidor têm pelo menos 11px

#### Scenario: Valores dos totais
- **WHEN** a pessoa avalia a Visão geral com o WAVE
- **THEN** os valores dos totais não aparecem como possíveis títulos
