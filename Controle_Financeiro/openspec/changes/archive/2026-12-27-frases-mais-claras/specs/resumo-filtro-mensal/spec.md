## MODIFIED Requirements

### Requirement: Meses futuros só com lançamento
Um mês posterior ao corrente SHALL ficar disponível somente se o usuário logado tiver nele uma receita, uma despesa, um investimento, uma compra no cartão cujo mês de fatura seja esse mês ou uma parcela com vencimento nesse mês. Os demais meses futuros MUST aparecer desabilitados.

#### Scenario: Parcela futura habilita o mês
- **GIVEN** o usuário tem uma compra parcelada com parcela vencendo em março de 2027
- **WHEN** ele abre o seletor no ano de 2027
- **THEN** março de 2027 está habilitado

#### Scenario: Compra no cartão após o fechamento
- **GIVEN** um cartão com dia de fechamento 10 e uma despesa nele em 15/01/2027
- **WHEN** o usuário abre o seletor
- **THEN** fevereiro de 2027 está habilitado, porque é o mês da fatura

#### Scenario: Receita com data futura
- **GIVEN** o usuário cadastrou uma receita com data 05/01/2027
- **WHEN** ele abre o seletor
- **THEN** janeiro de 2027 está habilitado

#### Scenario: Mês futuro sem lançamento
- **GIVEN** o usuário não tem nada lançado em abril de 2027
- **WHEN** ele abre o seletor no ano de 2027
- **THEN** abril de 2027 aparece desabilitado e não pode ser escolhido

#### Scenario: Dica ao passar o mouse em mês indisponível
- **GIVEN** abril de 2027 aparece desabilitado no seletor
- **WHEN** o usuário passa o mouse sobre abril de 2027 ou chega nele pelo teclado
- **THEN** aparece uma dica discreta com o texto "Nenhuma transação neste mês ainda"
- **AND** a dica some quando o mouse sai do mês ou o foco vai para outro lugar
- **AND** meses disponíveis, passados ou futuros, não mostram essa dica

#### Scenario: Ano futuro sem lançamento
- **GIVEN** o usuário não tem lançamentos em 2028 nem depois
- **WHEN** ele está vendo 2027 no seletor
- **THEN** a navegação para o ano seguinte está desabilitada

### Requirement: Limpar volta ao mês atual
O botão "Limpar filtros" SHALL voltar o seletor para o mês em que a tela abre, que é o corrente ou, com a opção da próxima fatura, o seguinte, e o tipo de lançamento para "Todos os tipos".

#### Scenario: Limpar filtros
- **GIVEN** o usuário escolheu março de 2024 e o tipo "Despesas"
- **WHEN** ele clica em "Limpar filtros"
- **THEN** o seletor mostra o mês corrente e o tipo volta para "Todos os tipos"

#### Scenario: Limpar com a próxima fatura
- **GIVEN** a tela abriu em janeiro de 2027 por causa da opção, e a pessoa escolheu dezembro de 2026
- **WHEN** ela clica em "Limpar filtros"
- **THEN** o seletor volta para janeiro de 2027

### Requirement: Um seletor de mês na aba Cartões
Na aba Cartões, a barra de cima SHALL mostrar só as abas e o olhinho. O mês SHALL ser escolhido em "Mês da fatura". O Período escolhido antes MUST continuar valendo nas outras abas.

#### Scenario: Abrir a aba Cartões
- **WHEN** a pessoa abre a aba Cartões
- **THEN** só o seletor "Mês da fatura" aparece, sem o filtro de tipo nem o "Limpar filtros"

#### Scenario: Voltar para a Visão geral
- **GIVEN** o Período está em novembro de 2026
- **WHEN** a pessoa abre Cartões, escolhe janeiro de 2027 em "Mês da fatura" e volta para a Visão geral
- **THEN** o Período continua em novembro de 2026

### Requirement: Abrir no próximo mês depois do vencimento
Com a opção "Abrir no próximo mês quando as faturas deste mês vencerem" ligada, o Período e o "Mês da fatura" SHALL abrir no mês seguinte quando já tiver passado o último dia de pagamento das faturas do mês corrente, e uma linha SHALL explicar a troca até a pessoa escolher um mês.

#### Scenario: Todas as faturas venceram
- **WHEN** a opção está ligada, hoje é 16/12/2026 e as faturas de dezembro venciam nos dias 10 e 15
- **THEN** a Visão geral, as Transações e os Cartões abrem em janeiro de 2027
- **AND** aparece "Não há mais fatura vencendo em dezembro, então você está vendo janeiro."

#### Scenario: No dia de pagar a última
- **WHEN** a opção está ligada, hoje é 15/12/2026 e as faturas vencem nos dias 10 e 15
- **THEN** as telas abrem em dezembro de 2026, sem a explicação

#### Scenario: Vencimento adiado
- **WHEN** a opção está ligada, hoje é 13/10/2026 e a única fatura do mês vencia no sábado, dia 10, e é paga no dia 13
- **THEN** as telas abrem em outubro de 2026

#### Scenario: Escolher outro mês
- **GIVEN** as telas abriram em janeiro de 2027
- **WHEN** a pessoa escolhe dezembro de 2026 no Período
- **THEN** as três telas ficam em dezembro de 2026, sem a explicação
