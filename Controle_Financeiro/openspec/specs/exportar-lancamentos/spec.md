# exportar-lancamentos Specification

## Purpose

Permitir que a pessoa baixe os lançamentos de um mês ou de um ano em Excel ou PDF, com os mesmos números da tela.

## Requirements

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

### Requirement: Arquivo Excel
O arquivo Excel SHALL ter as abas "Resumo" e "Transações". Datas e valores MUST ser gravados como data e número, e textos MUST NOT ser interpretados como fórmula.

#### Scenario: Somar na planilha
- **WHEN** a pessoa soma a coluna Valor no Excel
- **THEN** a planilha calcula o total, sem precisar converter texto em número

#### Scenario: Descrição que parece fórmula
- **WHEN** uma transação se chama "=1+1"
- **THEN** a planilha mostra "=1+1" como texto

### Requirement: Arquivo PDF
O PDF SHALL mostrar o período, os totais, as despesas por categoria e a lista de lançamentos, com os acentos corretos. Quando a lista ocupar várias páginas, o cabeçalho da tabela SHALL se repetir e as páginas SHALL ser numeradas.

#### Scenario: Lista longa
- **WHEN** a lista não cabe em uma página
- **THEN** ela continua na próxima, com o cabeçalho repetido

### Requirement: Privacidade do arquivo
O arquivo SHALL ser gerado no navegador e MUST NOT ser enviado para nenhum serviço. Com os valores escondidos pelo olhinho, a janela SHALL avisar que o arquivo mostra os valores.

#### Scenario: Olhinho fechado
- **WHEN** os valores estão escondidos e a pessoa abre a janela
- **THEN** ela vê o aviso antes de baixar
