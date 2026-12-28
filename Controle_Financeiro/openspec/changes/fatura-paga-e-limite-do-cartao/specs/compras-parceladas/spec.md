## ADDED Requirements

### Requirement: Parcela de uma fatura paga
A parcela que está numa fatura toda paga SHALL aparecer como paga no carnê, na contagem de parcelas e no que falta pagar da compra. Ela SHALL dizer que foi paga com a fatura, e o carimbo dela MUST NOT desfazer o pagamento: isso é feito na fatura.

#### Scenario: Fatura antecipada
- **WHEN** a pessoa paga a fatura de janeiro, que tem a parcela 3 de 10 do "Notebook"
- **THEN** o carnê mostra a folha 3 como paga com a fatura, e o destaque passa para a folha 4

#### Scenario: Pagamento excluído
- **WHEN** o pagamento dessa fatura é excluído
- **THEN** a folha 3 volta a ficar em aberto
