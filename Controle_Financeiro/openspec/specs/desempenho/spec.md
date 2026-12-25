# desempenho Specification

## Purpose

Garantir que o Octapod abra rápido, principalmente no celular, baixando primeiro só o que a tela aberta precisa e mantendo o conteúdo no lugar enquanto o resto chega.

## Requirements

### Requirement: Primeiro carregamento leve
O site SHALL baixar de início só o que a tela aberta precisa. A biblioteca dos gráficos de barras MUST NOT atrasar a Visão geral.

#### Scenario: Abrir o login
- **WHEN** a pessoa abre o login
- **THEN** o login aparece sem esperar pela biblioteca dos gráficos nem pelas telas menos usadas

#### Scenario: Abrir a aba Cartões
- **WHEN** a pessoa abre a aba Cartões depois de ver a Visão geral
- **THEN** a fatura e o gráfico aparecem

### Requirement: Sinal de que o site está abrindo
Enquanto o app carrega, a página SHALL mostrar o polvo sobre o fundo azul, e nunca uma tela branca.

#### Scenario: Internet lenta
- **WHEN** a pessoa abre o site com 4G lento
- **THEN** o polvo aparece antes da tela

### Requirement: Site aberto durante uma publicação
Se um arquivo do site não existe mais porque uma versão nova foi publicada, a página SHALL recarregar para pegar a versão nova. Ela MUST NOT recarregar mais de uma vez por minuto.

#### Scenario: Abrir uma tela depois de uma publicação
- **GIVEN** o site estava aberto quando uma versão nova foi publicada
- **WHEN** a pessoa abre uma tela que ainda não tinha sido baixada
- **THEN** a página recarrega
