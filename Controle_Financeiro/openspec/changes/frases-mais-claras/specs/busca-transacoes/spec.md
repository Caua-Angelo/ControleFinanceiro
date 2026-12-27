## MODIFIED Requirements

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
