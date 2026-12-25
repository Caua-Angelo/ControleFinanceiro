## ADDED Requirements

### Requirement: Transação resumida no celular
No celular, cada transação da lista SHALL mostrar a descrição e o valor na mesma linha, e a data, o tipo e o cartão na linha de baixo, com Editar e Excluir em seguida.

#### Scenario: Ver a lista no celular
- **WHEN** a pessoa abre a aba Transações numa tela de 390px
- **THEN** a transação "Supermercado" mostra o valor ao lado do nome e, embaixo, "20/12/2026 · Despesa · Nubank"

#### Scenario: Transação sem cartão
- **WHEN** a transação não foi paga com cartão
- **THEN** a linha de baixo mostra só a data e o tipo

### Requirement: Extrato da fatura inteiro no celular
No celular, a lista de compras da fatura SHALL aparecer inteira, sem rolagem dentro do card.

#### Scenario: Fatura com seis compras
- **WHEN** a pessoa abre a aba Cartões numa tela de 390px e a fatura tem seis compras
- **THEN** as seis aparecem ao rolar a página

## MODIFIED Requirements

### Requirement: Contagem de lançamentos na aba Transações
O topo da lista de transações SHALL dizer quantas transações e quantas compras parceladas a lista tem, com os mesmos números do rodapé de cada uma. Um grupo vazio MUST NOT ser citado. Enquanto os dados não chegam, o topo SHALL dizer "Carregando...". No celular, a contagem SHALL ficar numa linha própria, para não empurrar os botões.

#### Scenario: Transações e parceladas
- **WHEN** a lista tem 15 transações e 3 compras parceladas
- **THEN** o topo mostra "15 transações e 3 parceladas"

#### Scenario: Só um item
- **WHEN** a busca acha uma transação e nenhuma parcelada
- **THEN** o topo mostra "1 transação"

#### Scenario: Lista vazia
- **WHEN** nada é encontrado
- **THEN** o topo mostra "Nenhum lançamento"

#### Scenario: Abrir a aba no celular
- **WHEN** a pessoa abre a aba Transações numa tela de 390px e os dados chegam
- **THEN** "Carregando..." vira a contagem e os botões ficam no mesmo lugar
