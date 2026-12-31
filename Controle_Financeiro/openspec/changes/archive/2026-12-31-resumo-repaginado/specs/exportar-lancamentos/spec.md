## MODIFIED Requirements

### Requirement: Escolher o que exportar
A aba "Visão geral" SHALL ter, em "Mais ações" (⋯), a opção "Baixar Excel ou PDF", que abre uma janela para escolher mês ou ano e Excel ou PDF. A janela SHALL começar no mês que está na tela. Só períodos com lançamento SHALL aparecer nas opções.

#### Scenario: Mês da tela
- **WHEN** a pessoa está vendo novembro de 2026 e toca em "Baixar Excel ou PDF"
- **THEN** a janela abre com novembro de 2026 escolhido

#### Scenario: Conta sem lançamentos
- **WHEN** a conta não tem nenhum lançamento
- **THEN** a janela explica que ainda não há o que exportar e não oferece baixar

### Requirement: Mesmos números da tela
O arquivo SHALL incluir todos os lançamentos do período, inclusive compras no cartão e parcelas, pelas mesmas regras de mês do Resumo. Os totais de Receitas, Despesas, Investimentos e Saldo MUST ser iguais aos da tela com "Todos". O filtro de tipo da tela MUST NOT tirar lançamentos do arquivo.

#### Scenario: Compra depois do fechamento
- **WHEN** uma compra no cartão foi feita em novembro, depois do fechamento
- **THEN** ela aparece no arquivo de dezembro, com a data da compra

#### Scenario: Parcela
- **WHEN** a segunda de dez parcelas do Notebook vence em dezembro
- **THEN** o arquivo de dezembro mostra "Notebook (2/10)" com o valor da parcela

#### Scenario: Ano
- **WHEN** a pessoa exporta 2026
- **THEN** o resumo mostra os totais de cada mês e a soma do ano
