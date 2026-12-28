# compras-parceladas Specification

## Purpose

Define como a aba Transações mostra as compras parceladas e as parcelas de cada uma, para que o usuário veja o que já pagou, pague a próxima parcela e reabra uma paga sem sair da lista.

## Requirements

### Requirement: Lista de compras com o carnê da escolhida
A aba Transações SHALL mostrar as compras parceladas num quadro único, com a lista de compras e o carnê da compra escolhida. Cada compra da lista SHALL mostrar descrição, cartão, valor em aberto, quantas parcelas foram pagas e o progresso. A primeira compra da página SHALL vir escolhida. Acima do quadro SHALL aparecer a quantidade de compras listadas e a soma do que falta pagar nelas.

#### Scenario: Escolher outra compra
- **WHEN** o usuário clica em "Geladeira" na lista
- **THEN** o carnê passa a mostrar as parcelas da Geladeira, e só dela

#### Scenario: Compra escolhida sai da lista
- **WHEN** a compra escolhida é excluída ou deixa de atender ao filtro
- **THEN** o carnê mostra a primeira compra que restou na página

#### Scenario: Celular
- **WHEN** o usuário toca numa compra numa tela menor que 1024px
- **THEN** o carnê abre logo embaixo dela, e tocar de novo na mesma compra fecha o carnê

### Requirement: Parcelas como folhas do carnê
O carnê SHALL mostrar uma folha por parcela, em ordem, com número, vencimento e valor. A parcela paga SHALL ter o carimbo "Pago", a primeira em aberto SHALL ter destaque e o botão "Pagar", e as outras em aberto SHALL ter um "Pagar" com menos destaque. As folhas MUST quebrar em linhas, sem rolagem lateral, de 360px para cima e com até 60 parcelas.

#### Scenario: Pagar a próxima parcela
- **WHEN** o usuário clica em "Pagar" na folha em destaque
- **THEN** a parcela é marcada como paga, a folha ganha o carimbo "Pago" e o destaque passa para a próxima em aberto

#### Scenario: Adiantar uma parcela
- **WHEN** o usuário clica em "Pagar" numa parcela que não é a próxima
- **THEN** só essa parcela é marcada como paga

#### Scenario: Reabrir uma parcela
- **WHEN** o usuário clica no carimbo "Pago", que se chama "Desfazer o pagamento da parcela 1 de 4" no leitor de tela
- **THEN** a parcela volta a ficar em aberto

#### Scenario: Valores escondidos
- **WHEN** os valores estão escondidos
- **THEN** o quadro mostra `R$ ••••` no lugar de todos os valores, e as datas e o progresso continuam visíveis

### Requirement: Ações da compra no carnê
O carnê SHALL ter os botões "Editar compra" e "Excluir compra", com área de toque de pelo menos 40px. Com parcela paga, a edição SHALL permitir mudar só a descrição e a categoria, e SHALL explicar por que os outros campos estão travados. A API MUST recusar mudança de valor, parcelas, data ou cartão numa compra com parcela paga, e MUST NOT alterar as parcelas ao salvar a descrição ou a categoria.

#### Scenario: Compra com parcela paga
- **WHEN** a pessoa edita uma compra com 2 de 10 parcelas pagas e muda o nome e a categoria
- **THEN** a compra fica com o nome e a categoria novos, e as 2 parcelas continuam pagas

#### Scenario: Mudar o valor pela API
- **WHEN** a API recebe outro valor para uma compra com parcela paga
- **THEN** ela recusa e nada muda

#### Scenario: Compra sem parcela paga
- **WHEN** a compra não tem parcela paga
- **THEN** todos os campos podem ser alterados, como hoje

### Requirement: Dia de pagamento na folha do carnê
A data de cada folha do carnê SHALL ser o dia de pagamento em dia útil, pela mesma regra da fatura. Quando ela for diferente do vencimento, a folha SHALL mostrar também o vencimento original. A parcela MUST continuar no mês do vencimento original em totais, filtros e gráficos.

#### Scenario: Parcela que vence no domingo
- **WHEN** a parcela vence em 10/01/2027, domingo
- **THEN** a folha mostra 11/01/2027 e informa que o vencimento é 10/01

#### Scenario: Parcela em dia útil
- **WHEN** a parcela vence em 10/02/2027, quarta-feira
- **THEN** a folha mostra só 10/02/2027

### Requirement: Parcela de uma fatura paga
A parcela que está numa fatura toda paga SHALL aparecer como paga no carnê, na contagem de parcelas e no que falta pagar da compra. Ela SHALL dizer que foi paga com a fatura, e o carimbo dela MUST NOT desfazer o pagamento: isso é feito na fatura.

#### Scenario: Fatura antecipada
- **WHEN** a pessoa paga a fatura de janeiro, que tem a parcela 3 de 10 do "Notebook"
- **THEN** o carnê mostra a folha 3 como paga com a fatura, e o destaque passa para a folha 4

#### Scenario: Pagamento excluído
- **WHEN** o pagamento dessa fatura é excluído
- **THEN** a folha 3 volta a ficar em aberto
