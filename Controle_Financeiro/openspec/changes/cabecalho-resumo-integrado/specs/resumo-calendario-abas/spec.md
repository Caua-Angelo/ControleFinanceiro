# Spec Delta

## MODIFIED Requirements

### Requirement: Abas do Resumo
A barra do Resumo SHALL reunir marca, abas, controles disponíveis e ações da conta numa superfície integrada. Em telas largas, esses grupos MUST ficar numa linha; em telas estreitas, SHALL se reorganizar sem cortes nem rolagem horizontal. As abas MUST preservar papéis ARIA, navegação por teclado e estado na URL; valores ausentes ou desconhecidos SHALL selecionar "Visão geral".

#### Scenario: Trocar de aba pelo teclado
- **WHEN** o foco está na aba "Visão geral" e o usuário aperta a seta para a direita
- **THEN** a aba "Transações" fica selecionada, recebe o foco e mostra a tela de transações do mês

#### Scenario: Abrir direto numa aba
- **WHEN** o usuário abre `/?aba=cartoes`
- **THEN** a aba "Cartões" está selecionada e a Fatura do mês aparece

#### Scenario: Total da fatura na aba
- **WHEN** a fatura do mês escolhido soma R$ 1.210,15
- **THEN** a aba mostra "Cartões · R$ 1.210"

#### Scenario: Link antigo da aba Evolução
- **WHEN** o usuário abre `/?aba=evolucao`
- **THEN** a aba "Visão geral" está selecionada e não existe aba "Evolução"

#### Scenario: Abrir a análise
- **WHEN** o usuário abre `/?aba=analise`
- **THEN** a aba "Análise" está selecionada, com o botão de período no lugar do seletor de mês e do filtro de tipo

#### Scenario: Abrir os investimentos
- **WHEN** o usuário abre `/?aba=investimentos`
- **THEN** a aba "Investimentos" está selecionada, com o botão de período no lugar do seletor de mês e do filtro de tipo

#### Scenario: Abas no celular
- **WHEN** o usuário abre o Resumo numa tela de 390px
- **THEN** "Geral", "Transações", "Cartões", "Análise" e "Invest." aparecem sem cortes dentro da superfície integrada

#### Scenario: Cabeçalho integrado no computador
- **WHEN** o usuário abre o Resumo numa tela larga
- **THEN** marca, abas, controles de período/tipo e ações da conta aparecem na mesma linha e dentro de uma única superfície

#### Scenario: Cabeçalho integrado em tela estreita
- **WHEN** o usuário abre o Resumo numa tela estreita, incluindo 390px
- **THEN** marca, abas e controles continuam dentro de uma única superfície, reorganizados sem rolagem horizontal, e as ações da conta continuam acessíveis pelo menu móvel

