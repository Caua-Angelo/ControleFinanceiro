## ADDED Requirements

### Requirement: Cadastro com a data de hoje
A janela de nova transação SHALL abrir com a data de hoje, ou com o dia escolhido quando for aberta por um dia do calendário. A pessoa SHALL poder trocar a data.

#### Scenario: Abrir o cadastro
- **WHEN** a pessoa clica em "+ Nova transação" em 27/12/2026
- **THEN** o campo da data mostra 27/12/2026

### Requirement: Salvar com Enter
Nas janelas de criar e de editar transação, compra parcelada ou recorrência, Enter num campo de texto SHALL fazer o mesmo que o botão de salvar, com os mesmos avisos. Enquanto salva, outro Enter MUST NOT enviar de novo.

#### Scenario: Enter no valor
- **WHEN** a pessoa preenche tudo e aperta Enter no campo do valor
- **THEN** a transação é salva uma única vez

#### Scenario: Campo faltando
- **WHEN** falta a categoria e a pessoa aperta Enter
- **THEN** o app avisa e não salva

### Requirement: Até 60 parcelas no cadastro
O cadastro de compra parcelada SHALL oferecer de 2 a 60 parcelas, como a edição.

#### Scenario: Compra em 48 vezes
- **WHEN** a pessoa cadastra uma compra em 48x
- **THEN** a compra é criada com 48 parcelas

### Requirement: Mesma janela para confirmar uma exclusão
Excluir cartão, compra parcelada, meta ou recorrência SHALL abrir uma janela do site com o nome do item, o que será apagado e os botões "Cancelar" e "Excluir". O foco SHALL começar em "Cancelar", e Esc MUST fechar sem excluir. A exclusão de transação continua com o botão de segurar.

#### Scenario: Confirmar
- **WHEN** a pessoa clica em "Excluir compra" e confirma na janela
- **THEN** a compra e as parcelas são excluídas

#### Scenario: Desistir
- **WHEN** a pessoa clica em "Cancelar" ou aperta Esc
- **THEN** nada é excluído
