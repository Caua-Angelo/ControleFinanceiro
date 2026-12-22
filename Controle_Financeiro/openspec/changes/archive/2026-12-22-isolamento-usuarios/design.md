# Design

## Context

- Cartões e categorias são buscados já filtrados pela conta, então o de outra conta parece não existir (404).
- Compras, parcelas e transações são buscadas pelo id e depois comparadas com a conta (403).

## Decisions

1. **Manter 404 e 403 como estão hoje.** Nos dois casos nenhum dado é exibido, e trocar mudaria respostas que já funcionam.
2. **403 na parcela de outra conta**, em vez de 401, que é só para sessão inválida.
3. **Conferir com a dona dos dados que nada mudou**, e não só o status da resposta.

## Risks / Trade-offs

- [O 403 confirma que aquele id existe] → o id é só um número em sequência, e nenhum dado da compra é mostrado.
- [Os testes usam banco em memória] → as regras testadas ficam no código da API, não no banco.
