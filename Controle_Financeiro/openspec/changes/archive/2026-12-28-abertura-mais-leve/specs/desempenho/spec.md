## MODIFIED Requirements

### Requirement: Primeiro carregamento leve
O site SHALL baixar de início só o que a tela aberta precisa. A biblioteca dos gráficos de barras, as janelas e as abas que não estão abertas MUST NOT atrasar a Visão geral. Elas SHALL ser baixadas logo depois que a tela aparece.

#### Scenario: Abrir o login
- **WHEN** a pessoa abre o login
- **THEN** o login aparece sem esperar pela biblioteca dos gráficos nem pelas telas menos usadas

#### Scenario: Abrir a aba Cartões
- **WHEN** a pessoa abre a aba Cartões depois de ver a Visão geral
- **THEN** a fatura e o gráfico aparecem

#### Scenario: Abrir uma aba ou janela
- **GIVEN** a Visão geral apareceu há alguns segundos
- **WHEN** a pessoa abre a aba Análise ou clica em "+ Nova transação"
- **THEN** ela aparece sem espera

## ADDED Requirements

### Requirement: Bibliotecas guardadas entre publicações
As bibliotecas usadas em todas as telas SHALL ficar num arquivo separado do código do site. Uma publicação que não muda essas bibliotecas MUST NOT fazer o navegador baixá-las de novo.

#### Scenario: Visita depois de uma publicação
- **GIVEN** a pessoa visitou o site há menos de 7 dias
- **WHEN** uma versão nova muda só o código do site e a pessoa volta
- **THEN** o navegador baixa o código novo e usa as bibliotecas que já tinha
