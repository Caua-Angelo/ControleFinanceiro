# busca-transacoes Specification

## Purpose

Achar lançamentos por descrição, ativo ou valor, sem precisar saber o mês, e ver a soma do que foi encontrado.

## Requirements

### Requirement: Buscar por descrição ou ativo
A aba "Transações" SHALL ter o campo "Buscar", que acha transações e compras parceladas cuja descrição contém todas as palavras digitadas, em qualquer ordem, sem diferenciar maiúsculas nem acentos.

#### Scenario: Ativo
- **WHEN** a pessoa busca "petr4"
- **THEN** a lista mostra todos os lançamentos com PETR4 na descrição, do mais recente ao mais antigo

#### Scenario: Sem acento e fora de ordem
- **WHEN** a pessoa busca "joao farmacia"
- **THEN** a lista mostra "Farmácia São João"

### Requirement: Buscar por valor
Quando o texto digitado for um valor, a busca SHALL achar também os lançamentos com esse valor. Um valor sem centavos MUST achar qualquer centavo. A compra parcelada SHALL ser achada pelo valor total ou pelo valor da parcela.

#### Scenario: Valor com centavos
- **WHEN** a pessoa busca "45,90" ou "R$ 45,90"
- **THEN** a lista mostra os lançamentos de R$ 45,90 e não mostra os de R$ 45,00

#### Scenario: Valor sem centavos
- **WHEN** a pessoa busca "45"
- **THEN** a lista mostra lançamentos de R$ 45,00 e de R$ 45,90, e não mostra os de R$ 450,00

#### Scenario: Milhar
- **WHEN** a pessoa busca "1.234,56" ou "1234,56"
- **THEN** a lista mostra o lançamento de R$ 1.234,56

#### Scenario: Parcela
- **WHEN** uma compra de R$ 300,00 tem duas parcelas de R$ 150,00 e a pessoa busca "150,00"
- **THEN** a compra aparece na lista

### Requirement: Onde buscar
A busca SHALL olhar todos os meses por padrão. Com um mês escolhido no Período, SHALL aparecer um seletor entre "Todos os meses" e só esse mês. A busca MUST NOT mudar o Período, e os filtros de tipo, categoria e lista SHALL continuar valendo.

#### Scenario: Outro mês
- **WHEN** o Período é dezembro de 2026 e a pessoa busca um lançamento de julho
- **THEN** ele aparece na lista e o Período continua em dezembro de 2026

#### Scenario: Só o mês
- **WHEN** a pessoa escolhe "Só dez/2026"
- **THEN** a lista mostra só o que a busca achou em dezembro de 2026

#### Scenario: Apagar a busca
- **WHEN** a pessoa apaga o texto ou toca em "Limpar busca e categoria"
- **THEN** a lista volta a mostrar o mês do Período

### Requirement: Soma do resultado
Durante a busca, a tela SHALL mostrar a soma de Receitas, Despesas e Investimentos de todas as páginas do resultado, só para os tipos encontrados. Uma compra parcelada SHALL contar pelo valor total em todos os meses, e pelas parcelas do mês quando a busca é só nele. Com os valores escondidos, a soma MUST aparecer como `R$ ••••`.

#### Scenario: Compras e proventos do ativo
- **WHEN** a busca acha dois investimentos que somam R$ 607,50 e três receitas que somam R$ 671,05
- **THEN** a tela mostra "Receitas R$ 671,05" e "Investimentos R$ 607,50", sem Despesas

#### Scenario: Valores escondidos
- **WHEN** os valores estão escondidos e a pessoa busca "petr4"
- **THEN** a soma aparece como `R$ ••••`
