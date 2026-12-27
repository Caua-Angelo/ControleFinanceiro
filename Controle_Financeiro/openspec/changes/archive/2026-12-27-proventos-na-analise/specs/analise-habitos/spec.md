## ADDED Requirements

### Requirement: Proventos no painel do topo
O painel do topo da Análise SHALL ter um botão com "Gastos e investimentos" e "Proventos", e SHALL abrir em "Gastos e investimentos". Proventos são as Receitas da categoria "Rendimentos". O botão MUST NOT aparecer quando a conta não tem nenhum provento.

#### Scenario: Abrir os proventos
- **WHEN** a pessoa clica em "Proventos"
- **THEN** o painel troca as curvas pelas barras de proventos, e o resto da aba continua igual

#### Scenario: Conta sem proventos
- **WHEN** a conta não tem Receita na categoria "Rendimentos"
- **THEN** o painel mostra só gastos e investimentos, sem o botão

### Requirement: Proventos recebidos e a receber por mês
O gráfico SHALL ter uma barra por mês, com tantos meses para trás e para a frente quanto o período escolhido, e o mês atual no meio. O provento com data até hoje SHALL contar como recebido, em barra cheia, e o de data futura como a receber, em barra tracejada. Um mês com os dois SHALL empilhar as duas partes. Os valores de todos os meses SHALL estar disponíveis para leitor de tela.

#### Scenario: Período de 6 meses
- **WHEN** hoje é 27 de dezembro de 2026 e o período é de 6 meses
- **THEN** o gráfico vai de junho de 2026 a junho de 2027

#### Scenario: Mês com os dois
- **WHEN** hoje é dia 15, um provento de R$ 10,00 caiu no dia 5 e outro de R$ 20,00 cai no dia 25
- **THEN** a barra do mês tem R$ 10,00 cheios e R$ 20,00 tracejados

#### Scenario: Doze meses
- **WHEN** o período é de 12 meses
- **THEN** nenhum número escrito cobre outro, e o valor de cada mês aparece ao apontar para ele

### Requirement: Totais dos proventos
Em "Proventos", o painel SHALL destacar a soma de todos os proventos a receber, inclusive os de depois do último mês do gráfico, com o mês do último pagamento. SHALL mostrar também o total recebido nos meses do gráfico e o total do próximo mês. Quando não houver nada a receber, o destaque SHALL ser o total recebido.

#### Scenario: Pagamento depois do gráfico
- **WHEN** o gráfico termina em junho de 2027 e o último provento é de agosto de 2028
- **THEN** a soma inclui esse provento e o texto diz "até ago/28"

#### Scenario: Só proventos antigos
- **WHEN** nenhum provento tem data futura
- **THEN** o destaque mostra quanto foi recebido nos meses do gráfico

### Requirement: Pagamentos de cada mês
O painel SHALL listar os 3 próximos pagamentos, com dia, ativo e valor com centavos. Apontar, tocar ou focar um mês pelo teclado SHALL mostrar os pagamentos desse mês no lugar.

#### Scenario: Apontar um mês
- **WHEN** a pessoa passa o mouse em fevereiro
- **THEN** a lista mostra os pagamentos de fevereiro e volta aos próximos quando o mouse sai

### Requirement: Proventos com os valores escondidos
Com o olhinho fechado, o painel de proventos MUST NOT mostrar valores, e as barras dos meses com provento SHALL ter a mesma altura.

#### Scenario: Olhinho fechado
- **WHEN** a pessoa esconde os valores
- **THEN** os totais e os pagamentos viram "R$ ••••" e as barras não revelam proporções
