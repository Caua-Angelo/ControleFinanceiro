## MODIFIED Requirements

### Requirement: Abas Evolução, Transações e Cartões
A aba "Evolução" SHALL mostrar o gráfico Evolução financeira na largura toda, mantendo o clique no mês. A aba "Transações" SHALL ser a tela única de transações, descrita em "Tela única de transações". A aba "Cartões" SHALL mostrar a Fatura do mês (gráfico por mês, cartões e extrato) e o botão "Gerenciar cartões →" para `/cartao`.

#### Scenario: Caixinha com os dados do mês clicado
- **WHEN** o usuário clica, toca ou aperta Enter num mês do gráfico na aba Evolução
- **THEN** abre dentro do card uma caixinha com o nome do mês, Receitas, Despesas, Investimentos e o % da receita gasto, sem ficar cortada, no celular e no computador
- **AND** ela fecha com o botão de fechar, com Esc ou clicando fora dela

#### Scenario: Caixinha no mini card da Visão geral
- **WHEN** o usuário, no celular, toca num mês do mini card "Evolução · 6 meses" da Visão geral
- **THEN** o Período muda para esse mês e abre dentro do mini card a caixinha com o nome do mês, Receitas, Despesas, Investimentos e o % da receita gasto, sem sair do card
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

## ADDED Requirements

### Requirement: Dados do mês ao passar o mouse no mini card
No computador, passar o mouse ou pôr o foco do teclado num mês do mini card "Evolução · 6 meses" da Visão geral SHALL mostrar uma dica com o nome do mês, Receitas, Despesas, Investimentos e o % da receita gasto, que some ao tirar o mouse ou o foco. No computador, o clique num mês MUST apenas escolher o Período, sem abrir a caixinha. No celular, o toque SHALL escolher o mês e abrir a caixinha.

#### Scenario: Dica ao passar o mouse no mini card
- **WHEN** o usuário, no computador, passa o mouse sobre novembro de 2026 no mini card "Evolução · 6 meses"
- **THEN** aparece uma dica com "Novembro de 2026", Receitas, Despesas, Investimentos e o % da receita gasto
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


### Requirement: Tela única de transações
A aba "Transações" do Resumo SHALL reunir a lista e a gestão das transações: a lista do mês do Período, já com o filtro de tipo da barra ("Todos os meses" mostra todos), os filtros de descrição e categoria, o seletor Todas / À vista / Parceladas, a paginação, e as ações de editar, excluir, ver e pagar parcelas e excluir compra parcelada. O botão "+ Nova transação" SHALL abrir o cadastro de transação ou compra parcelada num modal.

#### Scenario: Lista segue o Período
- **WHEN** o Período é novembro de 2026 e o usuário abre a aba Transações
- **THEN** a lista mostra só as transações de novembro de 2026, e as compras parceladas com parcela nesse mês

#### Scenario: Todos os meses
- **WHEN** o usuário escolhe "Todos os meses" no Período
- **THEN** a lista mostra as transações de todos os meses

#### Scenario: Cadastrar pela aba
- **WHEN** o usuário clica em "+ Nova transação", preenche e salva
- **THEN** o modal fecha e a nova transação aparece na lista e nos totais do Resumo

#### Scenario: Editar e excluir pela aba
- **WHEN** o usuário clica em Editar ou Excluir numa transação da lista
- **THEN** a transação é editada ou excluída sem sair da aba

### Requirement: Endereço antigo de transações
O endereço `/transacao` SHALL redirecionar para `/?aba=transacoes`, e os links "Parceladas →" SHALL abrir `/?aba=transacoes&lista=parceladas`, com o seletor em "Parceladas".

#### Scenario: Link antigo
- **WHEN** o usuário abre `/transacao`
- **THEN** o Resumo abre com a aba "Transações" selecionada

#### Scenario: Parceladas pela fatura
- **WHEN** o usuário clica em "Parceladas →" na fatura da Visão geral ou da aba Cartões
- **THEN** a aba "Transações" abre com o seletor em "Parceladas"
