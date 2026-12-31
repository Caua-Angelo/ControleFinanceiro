## ADDED Requirements

### Requirement: Menu da conta com as iniciais
O cabeçalho SHALL ter um botão redondo com as iniciais da pessoa, igual no computador e no celular, que abre o menu da conta: Perfil, Versão (só para a conta do dono) e Sair. O menu SHALL fechar com Esc, devolvendo o foco ao botão, com clique fora e ao escolher. O logo SHALL levar ao Resumo; Transações e Cartões MUST NOT aparecer no menu, porque são abertos pelas abas do Resumo.

#### Scenario: Abrir o menu
- **WHEN** Ana Souza, que não é a dona do site, clica no botão "AS"
- **THEN** aparecem "Perfil" e "Sair", e não aparece "Versão"

#### Scenario: Nome ainda não carregou
- **WHEN** a consulta da conta não respondeu ou falhou
- **THEN** o botão mostra um desenho de pessoa e o menu funciona do mesmo jeito

## MODIFIED Requirements

### Requirement: Cores com significado financeiro
Receitas SHALL aparecer em verde, despesas em vermelho e investimentos em azul em cards, listas, gráficos e saldos. Nos totais da Visão geral, cada valor SHALL ter a mesma cor da sua parte na barra, e o que sobrou SHALL usar o verde das receitas. No modo escuro, essas cores SHALL ser `#7CC4A0`, `#E6A3A3` e `#8DB6E0`; no claro, os tons fortes da paleta, para manter o contraste. Saldo negativo MUST aparecer em vermelho.

#### Scenario: Card de saldo negativo
- **WHEN** o saldo do período é negativo
- **THEN** o valor do saldo aparece em vermelho

#### Scenario: Investimento na lista
- **WHEN** a lista mostra um investimento
- **THEN** o valor aparece na cor de investimento, e não na de despesa

#### Scenario: Receitas no card de totais
- **WHEN** a pessoa abre a Visão geral
- **THEN** Receitas e a parte "sobrou" da barra têm o mesmo verde, Despesas e "gasto" o mesmo vermelho, e Investimentos e "investido" o mesmo azul

### Requirement: Barras e contornos visíveis no card
Nos modos claro e escuro, barras, colunas e contornos coloridos SHALL ter contraste de pelo menos 3:1 com o fundo do card, e o texto dentro de uma barra, de pelo menos 4,5:1 com ela. A regra não vale para botões cheios nem para as colunas esmaecidas dos meses anteriores.

#### Scenario: Barras no modo escuro
- **WHEN** a pessoa abre a Visão geral ou a Análise no modo escuro
- **THEN** as barras de receita, despesa e investimento têm contraste de pelo menos 3:1 com o card

#### Scenario: Porcentagem dentro da barra de totais
- **WHEN** a barra de totais tem 54% gasto
- **THEN** a porcentagem aparece na legenda, fora da barra, com contraste de pelo menos 4,5:1 com o card

#### Scenario: Trilho das barras
- **WHEN** a pessoa vê "Gastos por categoria" ou "Metas"
- **THEN** a parte cheia da barra tem contraste de pelo menos 3:1 com o trilho

### Requirement: Degradê na barra da receita
No modo claro, cada parte da barra da receita SHALL ir da sua cor para um tom mais forte da mesma cor. No modo escuro, cada parte SHALL ter uma cor só, para não brilhar demais sobre o fundo escuro.

#### Scenario: Parte "sobrou"
- **WHEN** a pessoa vê a barra no modo claro
- **THEN** a parte "sobrou" vai do verde das receitas a um verde mais forte

## REMOVED Requirements

### Requirement: Mesmos destinos no menu do computador e do celular
**Reason**: O topo foi redesenhado.
**Migration**: Substituído por "Menu da conta com as iniciais".
