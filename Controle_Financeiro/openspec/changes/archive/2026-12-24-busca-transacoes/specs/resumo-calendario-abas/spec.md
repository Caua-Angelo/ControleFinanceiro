## MODIFIED Requirements

### Requirement: Tela única de transações
A aba "Transações" do Resumo SHALL reunir a lista e a gestão das transações: a lista do mês do Período, já com o filtro de tipo da barra ("Todos os meses" mostra todos), o campo de busca e o filtro de categoria, o seletor Todas / À vista / Parceladas, a paginação, e as ações de editar, excluir, ver e pagar parcelas e excluir compra parcelada. O botão "+ Nova transação" SHALL abrir o cadastro de transação ou compra parcelada num modal.

#### Scenario: Lista segue o Período
- **WHEN** o Período é novembro de 2026 e o usuário abre a aba Transações, sem busca
- **THEN** a lista mostra só as transações de novembro de 2026, e as compras parceladas com parcela nesse mês

#### Scenario: Todos os meses
- **WHEN** o usuário escolhe "Todos os meses" no Período
- **THEN** a lista mostra as transações de todos os meses

#### Scenario: Cadastrar pela aba
- **WHEN** o usuário clica em "+ Nova transação", preenche e salva
- **THEN** o modal fecha e a nova transação aparece na lista e nos totais do Resumo

#### Scenario: Editar e excluir pela aba
- **WHEN** o usuário clica em Editar ou Excluir numa transação da lista
- **THEN** a transação é editada ou excluída sem sair da aba

#### Scenario: Busca em todos os meses
- **WHEN** o usuário digita uma busca, com novembro de 2026 no Período
- **THEN** a lista mostra o que foi achado em todos os meses, como descrito em `busca-transacoes`
