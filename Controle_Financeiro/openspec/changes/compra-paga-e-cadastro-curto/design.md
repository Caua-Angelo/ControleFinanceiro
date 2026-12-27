# Design

## Decisions

1. **A rota de editar compra continua a mesma.** Com parcela paga, a API compara valor, parcelas, data e cartão com os gravados. Iguais, ela muda só o nome e a categoria e não recria as parcelas. Diferentes, responde o erro de hoje.
2. **A data de nascimento fica no banco, opcional.** Alternativa descartada: apagar a coluna, que perderia o que as pessoas já informaram.
3. **A API aceita cadastro com ou sem a data**, para o site antigo continuar funcionando durante a publicação.

## Risks

- [API nova no ar sem o script] → todo cadastro sem data falharia. Por isso o script vem antes do merge; a API atual funciona com ele.
