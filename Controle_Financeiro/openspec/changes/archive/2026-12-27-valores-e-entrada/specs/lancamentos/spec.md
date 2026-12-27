## ADDED Requirements

### Requirement: Valor digitado com ponto de milhar
Ao criar ou editar uma transação ou compra parcelada, o site SHALL ler ponto seguido de três algarismos como separador de milhar e SHALL aceitar vírgula ou ponto nos centavos. Um texto que não seja um valor maior que zero MUST ser recusado, sem gravar.

#### Scenario: Milhar sem centavos
- **WHEN** a pessoa digita "1.200" e salva
- **THEN** a transação fica com R$ 1.200,00

#### Scenario: Milhar com centavos
- **WHEN** a pessoa digita "1.200,50" e salva
- **THEN** a transação fica com R$ 1.200,50

#### Scenario: Sem separador de milhar
- **WHEN** a pessoa digita "1200,50" ou "1200.50" e salva
- **THEN** a transação fica com R$ 1.200,50

#### Scenario: Resumo do parcelamento
- **WHEN** a pessoa digita "1.200" em uma compra de 12 parcelas
- **THEN** o resumo mostra o total de R$ 1.200,00 e parcelas de R$ 100,00

#### Scenario: Texto que não é valor
- **WHEN** a pessoa digita "12.00.0" e salva
- **THEN** o app mostra "Informe um valor válido." e não grava
