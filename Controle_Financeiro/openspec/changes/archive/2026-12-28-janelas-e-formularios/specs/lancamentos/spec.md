## ADDED Requirements

### Requirement: Salvar e adicionar outra
O cadastro SHALL ter o botão "Salvar e adicionar outra", que grava e mantém a janela aberta com o mesmo tipo, data, forma de pagamento e cartão, os outros campos vazios e o foco na descrição. O botão de salvar e o Enter continuam fechando a janela.

#### Scenario: Três compras seguidas
- **WHEN** a pessoa salva uma despesa no cartão com "Salvar e adicionar outra"
- **THEN** a despesa entra na lista e a janela continua aberta, em despesa no mesmo cartão, pronta para a próxima descrição

#### Scenario: Falha ao salvar
- **WHEN** a API recusa a transação
- **THEN** a janela continua com tudo que foi digitado

### Requirement: Duplicar transação
Cada transação da lista SHALL ter "Duplicar", que abre o cadastro preenchido com os dados dela e a data de hoje. Nada é gravado até a pessoa salvar. A cópia MUST NOT herdar a repetição mensal.

#### Scenario: Repetir um gasto antigo
- **WHEN** hoje é 28/12/2026 e a pessoa duplica "Mercado" de novembro
- **THEN** o cadastro abre com a descrição, o valor, a categoria e o pagamento iguais, em 28/12/2026

## MODIFIED Requirements

### Requirement: Valor digitado com ponto de milhar
Ao criar ou editar uma transação ou compra parcelada, o site SHALL gravar exatamente o valor que o campo mostra formatado. Um valor zerado ou vazio MUST ser recusado, sem gravar.

#### Scenario: Milhar sem centavos
- **WHEN** a pessoa digita 120000 e salva
- **THEN** o campo mostra "R$ 1.200,00" e a transação fica com R$ 1.200,00

#### Scenario: Milhar com centavos
- **WHEN** a pessoa cola "1.200,50" e salva
- **THEN** a transação fica com R$ 1.200,50

#### Scenario: Sem separador de milhar
- **WHEN** a pessoa cola "1200,50" ou "1200.50" e salva
- **THEN** a transação fica com R$ 1.200,50

#### Scenario: Resumo do parcelamento
- **WHEN** o campo mostra "R$ 1.200,00" em uma compra de 12 parcelas
- **THEN** o resumo mostra o total de R$ 1.200,00 e parcelas de R$ 100,00

#### Scenario: Texto que não é valor
- **WHEN** a pessoa digita letras
- **THEN** o campo as ignora e, vazio, não deixa salvar
