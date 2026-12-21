## ADDED Requirements

### Requirement: Escolher o Período clicando no gráfico Evolução financeira
Clicar (ou tocar) num mês do gráfico Evolução financeira SHALL escolher esse mês no seletor de Período, com o mesmo efeito do seletor: indicadores, Últimas transações e Fatura do mês passam a mostrar aquele mês, e os dados do mês aparecem abaixo do gráfico. Mês futuro sem lançamento MUST NOT ser escolhido pelo gráfico.

#### Scenario: Clicar num mês do gráfico Evolução financeira
- **WHEN** o usuário está em dezembro de 2026 e clica na coluna de novembro de 2026
- **THEN** o Período passa a mostrar "Novembro de 2026", os indicadores e Últimas transações mostram novembro e a Fatura do mês muda para novembro de 2026

#### Scenario: Ver os dados do mês no celular
- **WHEN** o usuário toca na coluna de um mês numa tela de 390px
- **THEN** abaixo do gráfico aparecem Receitas, Despesas, Investimentos e o % da receita gasto daquele mês
- **AND** o gráfico rola para deixar o mês escolhido visível

#### Scenario: Mês futuro sem lançamento
- **WHEN** o usuário clica num mês futuro que não tem nenhum lançamento
- **THEN** o Período não muda

### Requirement: Escolher o Mês da fatura clicando no gráfico de planejamento
Clicar (ou tocar) num mês do gráfico Fatura total por mês SHALL escolher esse mês no Mês da fatura, sem mudar o Período.

#### Scenario: Clicar num mês do gráfico Fatura total por mês
- **WHEN** o usuário clica na coluna de janeiro de 2027
- **THEN** o Mês da fatura passa a ser janeiro de 2027 e o total e o extrato mostram essa fatura
- **AND** o Período continua no mês que estava

### Requirement: Mês escolhido visível e gráficos usáveis pelo teclado
Nos dois gráficos, o mês escolhido SHALL ficar destacado, com os outros meses apagados, e cada mês SHALL poder ser escolhido pelo teclado: um botão por mês que recebe foco com Tab e é acionado com Enter ou Espaço.

#### Scenario: Destaque do mês escolhido
- **WHEN** novembro de 2026 está escolhido
- **THEN** a coluna de novembro aparece com a cor cheia e as outras ficam apagadas

#### Scenario: Usar o gráfico pelo teclado
- **WHEN** o usuário chega com Tab aos botões de mês de um dos gráficos e aperta Enter ou Espaço em "Ver novembro de 2026"
- **THEN** o resultado é o mesmo de clicar na coluna de novembro de 2026
