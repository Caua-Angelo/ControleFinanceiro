## MODIFIED Requirements

### Requirement: Abas Transações e Cartões
A aba "Transações" SHALL ser a tela única de transações, descrita em "Tela única de transações". A aba "Cartões" SHALL mostrar a Fatura do mês (gráfico por mês, cartões e extrato) e o botão "Gerenciar cartões →" para `/cartao`. A caixinha com os dados do mês clicado SHALL aparecer no gráfico expandido e, no celular, no mini card.

#### Scenario: Caixinha com os dados do mês clicado
- **WHEN** o usuário clica, toca ou aperta Enter num mês do gráfico no modal
- **THEN** o Período muda para esse mês, o modal continua aberto e abre nele uma caixinha com o nome do mês, Receitas, Despesas, Investimentos, o % da receita gasto e quanto sobrou no mês, sem ficar cortada, no celular e no computador
- **AND** a caixinha fecha com o botão de fechar, com Esc ou clicando fora dela, sem fechar o modal

#### Scenario: Caixinha no mini card da Visão geral
- **WHEN** o usuário, no celular, toca num mês do mini card "Evolução · 6 meses" da Visão geral
- **THEN** o Período muda para esse mês e abre dentro do mini card a caixinha com o nome do mês, Receitas, Despesas, Investimentos, o % da receita gasto e quanto sobrou no mês, sem sair do card
- **AND** ela fecha com o botão de fechar, com Esc ou clicando fora dela

#### Scenario: Toque confortável e sem cortes no celular
- **WHEN** o usuário usa o Resumo num celular de 360px a 414px de largura
- **THEN** os botões e links pequenos têm área de toque de pelo menos 40px, o mini gráfico mostra todos os meses sem rolagem e os rótulos do eixo de valores ficam numa linha só

#### Scenario: Setas para o mês anterior e o próximo
- **WHEN** o usuário toca na seta ‹ ou › ao lado do seletor de mês (Período ou Mês da fatura)
- **THEN** o seletor vai para o mês anterior ou o próximo, virando o ano quando preciso
- **AND** a seta › fica desabilitada quando o próximo mês é futuro e sem lançamento, e as duas ficam desabilitadas em "Todos os meses"

#### Scenario: Mês futuro sem lançamento não abre a caixinha
- **WHEN** o usuário tenta escolher no gráfico um mês futuro sem lançamento
- **THEN** a caixinha não abre e o Período não muda

#### Scenario: Gerenciar cartões
- **WHEN** o usuário clica em "Gerenciar cartões →" na aba Cartões
- **THEN** a tela de cartões é aberta

### Requirement: Dados do mês ao passar o mouse no mini card
No computador, passar o mouse ou pôr o foco do teclado num mês do mini card "Evolução · 6 meses" da Visão geral SHALL mostrar uma dica com o nome do mês, Receitas, Despesas, Investimentos, o % da receita gasto e quanto sobrou no mês, que some ao tirar o mouse ou o foco. No computador, o clique num mês MUST apenas escolher o Período, sem abrir a caixinha. No celular, o toque SHALL escolher o mês e abrir a caixinha.

#### Scenario: Dica ao passar o mouse no mini card
- **WHEN** o usuário, no computador, passa o mouse sobre novembro de 2026 no mini card "Evolução · 6 meses"
- **THEN** aparece uma dica com "Novembro de 2026", Receitas, Despesas, Investimentos, o % da receita gasto e quanto sobrou no mês
- **AND** a dica some quando o mouse sai do mês, sem mudar o Período

#### Scenario: Dica pelo teclado
- **WHEN** o foco do teclado chega num mês do mini card
- **THEN** a mesma dica aparece e some quando o foco sai

#### Scenario: Clique no computador só escolhe o mês
- **WHEN** o usuário, no computador, clica em novembro de 2026 no mini card
- **THEN** o Período muda para novembro de 2026 e nenhuma caixinha abre

#### Scenario: Toque no celular abre a caixinha
- **WHEN** o usuário, no celular, toca em novembro de 2026 no mini card
- **THEN** o Período muda para novembro de 2026 e abre a caixinha com os dados do mês, que fecha pelo X ou tocando fora

## ADDED Requirements

### Requirement: Quanto sobrou no mês
Os dados do mês, na dica e na caixinha do mini card e do gráfico expandido, SHALL mostrar "Sobrou no mês" abaixo do "% da receita gasto", com o valor de receitas menos despesas menos investimentos. O "% da receita gasto" MUST continuar considerando só despesas e receitas. Valor negativo SHALL aparecer com sinal de menos e em vermelho.

#### Scenario: Mês com sobra
- **WHEN** o mês tem R$ 6.200,00 de receitas, R$ 2.900,00 de despesas e R$ 500,00 de investimentos
- **THEN** a dica mostra "% da receita gasto" 47% e "Sobrou no mês" R$ 2.800,00

#### Scenario: Mês em que faltou dinheiro
- **WHEN** despesas e investimentos somam R$ 200,00 a mais que as receitas
- **THEN** "Sobrou no mês" mostra -R$ 200,00 em vermelho

#### Scenario: Valores escondidos
- **WHEN** os valores estão escondidos pelo olhinho
- **THEN** "Sobrou no mês" mostra "R$ ••••", sem a cor vermelha
