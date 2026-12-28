## MODIFIED Requirements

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
