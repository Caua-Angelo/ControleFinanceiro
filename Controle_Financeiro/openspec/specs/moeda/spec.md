# moeda Specification

## Purpose

Deixar cada pessoa escolher a moeda em que os valores do Octapod aparecem, sem converter nenhum valor.

## Requirements

### Requirement: Moeda escolhida na conta
O Perfil SHALL oferecer a escolha da moeda entre real (`BRL`), dólar americano (`USD`), euro (`EUR`) e libra esterlina (`GBP`). A escolha MUST ficar gravada na conta logada e valer em todos os aparelhos. Conta sem moeda gravada MUST usar real. A API MUST aceitar só os códigos da lista.

#### Scenario: Escolher dólar
- **WHEN** a pessoa escolhe dólar americano no Perfil
- **THEN** os valores das telas com login aparecem como "US$ 1.234,56"
- **AND** os números guardados não mudam

#### Scenario: Outro aparelho
- **WHEN** a pessoa escolhe euro no computador e abre o site no celular com a mesma conta
- **THEN** o celular mostra os valores em euro

#### Scenario: Conta antiga
- **WHEN** a conta nunca escolheu uma moeda
- **THEN** o site mostra os valores em real

#### Scenario: Código desconhecido
- **WHEN** a API recebe uma moeda fora da lista
- **THEN** ela responde 400 e a moeda da conta não muda

### Requirement: Valores na moeda da conta
Todo valor em dinheiro das telas com login, dos gráficos, dos campos de valor, do texto de valor escondido, das exportações e do e-mail de lembrete SHALL usar o símbolo da moeda da conta, no formato numérico brasileiro. O Imposto de Renda e as telas sem login MUST continuar em real.

#### Scenario: Campo de valor
- **WHEN** a moeda da conta é euro e a pessoa digita 123456 num campo de valor
- **THEN** o campo mostra "€ 1.234,56"

#### Scenario: Eixo do gráfico
- **WHEN** a moeda da conta é dólar e o eixo mostra 1500
- **THEN** o rótulo é "US$ 1,5 mil"

#### Scenario: Valores escondidos
- **WHEN** a moeda da conta é libra e os valores estão escondidos
- **THEN** o valor aparece como "£ ••••"

#### Scenario: PDF em euro
- **WHEN** a moeda da conta é euro e a pessoa baixa o PDF das transações
- **THEN** os valores aparecem como "EUR 1.234,56"

#### Scenario: Imposto de Renda
- **WHEN** a moeda da conta é dólar e a pessoa abre o Imposto de Renda
- **THEN** os valores aparecem em real
