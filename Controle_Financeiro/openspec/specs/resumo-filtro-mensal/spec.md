# resumo-filtro-mensal Specification

## Purpose

Define como o usuário escolhe o mês de referência na tela principal (Resumo financeiro) e como esse mês filtra os indicadores, o calendário e a fatura do cartão.

## Requirements

### Requirement: Mês atual selecionado por padrão
O seletor de período da tela principal SHALL abrir com o mês e o ano correntes selecionados, mesmo que outro mês tenha sido escolhido em uma visita anterior. A única exceção é a opção de mostrar a próxima fatura, descrita em "Abrir no próximo mês depois do vencimento".

#### Scenario: Primeira abertura da tela
- **WHEN** o usuário abre a tela principal em 20/12/2026
- **THEN** o seletor mostra "Dezembro de 2026" selecionado
- **AND** os indicadores e o calendário consideram apenas dezembro de 2026

#### Scenario: Mês diferente escolhido antes
- **GIVEN** o usuário escolheu março de 2025 e saiu da tela
- **WHEN** ele volta à tela principal
- **THEN** o seletor mostra o mês corrente selecionado, e não março de 2025

### Requirement: Escolha livre de meses passados
O seletor SHALL permitir escolher qualquer mês anterior ao mês corrente, de qualquer ano, tenha ou não lançamentos nele.

#### Scenario: Mês de um ano anterior
- **WHEN** o usuário navega até 2023 e escolhe maio
- **THEN** maio de 2023 fica selecionado e os indicadores mostram os valores desse mês

#### Scenario: Mês passado sem lançamentos
- **WHEN** o usuário escolhe um mês passado sem nenhum lançamento
- **THEN** o mês fica selecionado e os indicadores mostram R$ 0,00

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

### Requirement: Meses disponíveis isolados por conta
Os meses futuros disponíveis SHALL ser calculados apenas a partir dos lançamentos do usuário autenticado, nunca de lançamentos de outras contas.

#### Scenario: Lançamento futuro de outra conta
- **GIVEN** outra conta tem uma parcela vencendo em junho de 2027 e o usuário logado não tem lançamentos nesse mês
- **WHEN** o usuário logado abre o seletor em 2027
- **THEN** junho de 2027 aparece desabilitado

### Requirement: Opção de todos os meses
O seletor SHALL manter a opção "Todos os meses", que remove o filtro de mês dos indicadores.

#### Scenario: Escolher todos os meses
- **WHEN** o usuário escolhe "Todos os meses"
- **THEN** os indicadores consideram lançamentos de qualquer mês

### Requirement: Limpar volta ao mês atual
O botão "Limpar filtros", um × ao lado do mês que só aparece quando há filtro escolhido, SHALL voltar o seletor para o mês em que a tela abre, que é o corrente ou, com a opção da próxima fatura, o seguinte, e o tipo de lançamento para "Todos".

#### Scenario: Limpar filtros
- **GIVEN** o usuário escolheu março de 2024 e o tipo "Despesas"
- **WHEN** ele clica em "Limpar filtros"
- **THEN** o seletor mostra o mês corrente e o tipo volta para "Todos"

#### Scenario: Limpar com a próxima fatura
- **GIVEN** a tela abriu em janeiro de 2027 por causa da opção, e a pessoa escolheu dezembro de 2026
- **WHEN** ela clica em "Limpar filtros"
- **THEN** o seletor volta para janeiro de 2027

### Requirement: Resumo segue o mês escolhido
Os indicadores de receitas, despesas, investimentos e saldo SHALL considerar apenas o mês escolhido, com as mesmas regras de mês usadas hoje em cada um (no total de despesas, compras no cartão contam no mês da fatura e parcelas no mês de vencimento).

#### Scenario: Mês futuro com parcelas
- **GIVEN** o usuário tem duas parcelas de R$ 100,00 vencendo em março de 2027
- **WHEN** ele escolhe março de 2027
- **THEN** o indicador de despesas soma R$ 200,00

### Requirement: Fatura do mês acompanha o seletor
Ao escolher um mês específico no seletor principal, o card "Fatura do mês" SHALL passar a mostrar a fatura desse mês. O campo "Mês da fatura" MUST continuar permitindo trocar o mês da fatura de forma independente.

#### Scenario: Escolher mês no seletor principal
- **WHEN** o usuário escolhe março de 2027 no seletor principal
- **THEN** o card "Fatura do mês" mostra "março de 2027" e os lançamentos dos cartões nesse mês

#### Scenario: Trocar só o mês da fatura
- **GIVEN** o seletor principal está em dezembro de 2026
- **WHEN** o usuário muda o campo "Mês da fatura" para janeiro de 2027
- **THEN** a fatura mostra janeiro de 2027 e o seletor principal continua em dezembro de 2026

#### Scenario: Todos os meses não mexe na fatura
- **GIVEN** a fatura está em dezembro de 2026
- **WHEN** o usuário escolhe "Todos os meses" no seletor principal
- **THEN** a fatura continua em dezembro de 2026

### Requirement: Escolher o Período clicando no gráfico Evolução financeira
Clicar (ou tocar) num mês do gráfico Evolução financeira SHALL escolher esse mês no seletor de Período, com o mesmo efeito do seletor: indicadores, calendário e Fatura do mês passam a mostrar aquele mês, e os dados do mês aparecem abaixo do gráfico. Mês futuro sem lançamento MUST NOT ser escolhido pelo gráfico.

#### Scenario: Clicar num mês do gráfico Evolução financeira
- **WHEN** o usuário está em dezembro de 2026 e clica na coluna de novembro de 2026
- **THEN** o Período passa a mostrar "Novembro de 2026", os indicadores e o calendário mostram novembro e a Fatura do mês muda para novembro de 2026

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

### Requirement: Um seletor de mês na aba Cartões
Na aba Cartões, a faixa do mês MUST NOT aparecer. O mês SHALL ser escolhido em "Mês da fatura". O Período escolhido antes MUST continuar valendo nas outras abas.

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

### Requirement: Quando a próxima fatura não muda o mês
Com a opção desligada ou sem poder lê-la, sem cartão cadastrado ou sem lançamento no mês seguinte, a tela SHALL abrir no mês corrente. Cartão sem fatura no mês corrente MUST NOT segurar a troca; se nenhum tiver, SHALL valer o vencimento de todos.

#### Scenario: Cartão parado
- **WHEN** a opção está ligada, hoje é 11/12/2026, a única fatura do mês venceu no dia 10 e outro cartão, sem compras, vence no dia 15
- **THEN** as telas abrem em janeiro de 2027

#### Scenario: Nada lançado no mês seguinte
- **WHEN** as faturas de dezembro venceram e janeiro não tem nenhum lançamento
- **THEN** as telas abrem em dezembro de 2026

### Requirement: Mês guardado no endereço
O mês escolhido no Período e em "Mês da fatura" SHALL ficar no endereço da página e continuar escolhido depois de atualizá-la. Abrir o Octapod sem mês no endereço SHALL mostrar o mês de abertura de sempre. Um mês inválido ou indisponível no endereço MUST ser ignorado. Escolher um mês MUST NOT criar um passo no botão Voltar.

#### Scenario: Atualizar a página
- **GIVEN** a pessoa escolheu novembro de 2026
- **WHEN** ela atualiza a página
- **THEN** novembro de 2026 continua escolhido

#### Scenario: Abrir pelo início
- **WHEN** a pessoa clica no logo ou abre o site de novo
- **THEN** aparece o mês corrente

#### Scenario: Mês inválido
- **WHEN** o endereço tem `mes=2026-99`
- **THEN** aparece o mês corrente

### Requirement: Filtro de tipo começa em Todos
Abrir ou atualizar o site SHALL mostrar o filtro de tipo em "Todos", mesmo que a pessoa tenha escolhido outro antes. Trocar de aba do Resumo MUST manter o tipo escolhido. O site MUST NOT guardar essa escolha no navegador e SHALL apagar a que já estiver guardada.

#### Scenario: Voltar no outro dia
- **GIVEN** a pessoa escolheu "Receitas" e fechou o site
- **WHEN** ela abre o site de novo
- **THEN** o filtro está em "Todos", e Despesas mostra o total do mês

#### Scenario: Trocar de aba
- **WHEN** a pessoa escolhe "Despesas" na Visão geral e abre Transações
- **THEN** a lista mostra só as despesas

### Requirement: Mês mantido ao passar por outra tela
Ao sair do Resumo para outra tela do site e voltar por uma aba, o Período e o "Mês da fatura" escolhidos SHALL continuar. Essa memória MUST durar só enquanto a página está aberta. O logo SHALL continuar abrindo o mês de abertura.

#### Scenario: Voltar do Perfil
- **GIVEN** a pessoa escolheu novembro de 2026 no Período
- **WHEN** ela abre o Perfil e depois clica na aba Transações
- **THEN** Transações mostra novembro de 2026

#### Scenario: Voltar pelo logo
- **GIVEN** a pessoa escolheu novembro de 2026 no Período
- **WHEN** ela abre o Perfil e clica no logo
- **THEN** a Visão geral mostra o mês corrente
