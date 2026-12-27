## MODIFIED Requirements

### Requirement: Abas do Resumo
O Resumo SHALL ter uma barra com as abas "Visão geral", "Transações", "Cartões · R$ <total da fatura do Mês da fatura>", "Análise" e "Investimentos", com o seletor de mês, o filtro de tipo e "Limpar" à direita. As abas MUST usar `role="tablist"`/`tab`/`tabpanel`, trocar com as setas esquerda/direita (e Home/End) e guardar a aba ativa na URL (`?aba=`). Sem `?aba=` ou com valor desconhecido (inclusive o antigo `evolucao`), a aba ativa SHALL ser "Visão geral".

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
- **THEN** "Geral", "Transações", "Cartões", "Análise" e "Investir" aparecem na mesma linha, sem cortar nenhum nome

### Requirement: Linha dos gastos no card Resumo
O card "Resumo" SHALL mostrar, à direita dos totais (embaixo deles no celular), a linha "Gastos por mês" com o botão de período, que aceita qualquer intervalo e abre nos últimos 6 meses. Os atalhos SHALL terminar no mês atual. Quando o período terminar no mês atual e o mês escolhido for futuro, a linha SHALL ir até o escolhido. O valor de cada mês SHALL aparecer em cima da linha, sem centavos, seguindo o olhinho, com o mês escolhido em destaque. Clicar, soltar o dedo ou usar as setas do teclado SHALL escolher o mês. Mês futuro sem lançamento MUST NOT ser escolhido.

#### Scenario: Valores à vista
- **WHEN** dezembro está escolhido, em 6 meses, e novembro teve R$ 2.273,25 de gastos
- **THEN** a linha mostra os seis valores, com 2.273 em cima de novembro e dezembro em destaque

#### Scenario: Doze meses no celular
- **WHEN** a pessoa escolhe 12m num celular de 360px
- **THEN** o nome dos doze meses aparece e nenhum valor encosta em outro
- **AND** o valor que não couber some, menos o do mês escolhido

#### Scenario: Escolher o mês
- **WHEN** a pessoa clica em novembro na linha, ou aperta a seta para a esquerda em dezembro
- **THEN** o Período muda para novembro de 2026

#### Scenario: Período antigo
- **WHEN** a pessoa escolhe De "Janeiro de 2025" e Até "Junho de 2025"
- **THEN** a linha mostra esses 6 meses, sem ir até o mês atual

#### Scenario: Muitos meses
- **WHEN** o período tem 36 meses
- **THEN** a linha mostra os 36 pontos e só os nomes de mês e valores que cabem, com o ano nos nomes

## ADDED Requirements

### Requirement: Botão de período
A Análise, os Investimentos, a linha "Gastos por mês" e o gráfico "Fatura total por mês" SHALL ter um botão com o período atual, como "jun/26 a nov/26". Ele SHALL abrir um painel com "De", "Até" e os atalhos 3m, 6m, 12m, 24m e "Tudo". "De" MUST NOT ficar depois de "Até". Cada lugar SHALL ter o próprio período. O painel SHALL fechar com Esc, devolvendo o foco ao botão, e com clique fora.

#### Scenario: Escolher um intervalo
- **WHEN** a pessoa abre o painel e escolhe De "Janeiro de 2025"
- **THEN** o gráfico muda na hora, o painel continua aberto e o botão mostra "jan/25" no começo

#### Scenario: Períodos separados
- **WHEN** a pessoa escolhe 24m na Análise e abre os Investimentos
- **THEN** os Investimentos continuam no período deles

#### Scenario: Celular
- **WHEN** a pessoa abre o painel numa tela de 360px
- **THEN** ele cabe inteiro na tela, sem rolagem horizontal
