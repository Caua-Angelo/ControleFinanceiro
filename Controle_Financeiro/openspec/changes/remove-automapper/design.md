# Design

## Context

- O AutoMapper é usado em quatro serviços, para montar quatro respostas: transação, categoria, cartão e usuário.
- Também cria a categoria e o usuário a partir do que chega na API.
- Recorrências, metas, orçamentos e compras parceladas já não usam o pacote.

## Goals / Non-Goals

**Goals:**
- Não depender da licença, sem mudar nenhuma resposta da API.

**Non-Goals:**
- Mudar campos ou rotas.
- Trocar o FluentAssertions, que fica só nos testes e é gratuito para uso não comercial.

## Decisions

1. **Métodos de extensão `ParaDTO()` em um arquivo só**, no lugar do `MappingProfile`. Alternativa descartada: outro pacote de mapeamento, como o Mapperly, que é gratuito, mas seria mais uma dependência para quatro cópias simples.
2. **Testes das respostas antes da troca.** Eles são escritos e passam com o AutoMapper, e depois passam sem mudança com o código novo.
3. **Manter `usuarioNome` vazio na lista de transações.** Hoje a lista não carrega o usuário, e o AutoMapper esconde isso devolvendo vazio. O código próprio faz o mesmo de forma explícita. O site não mostra esse campo.
4. **Um teste impede a volta do pacote**, como já é feito com o MediatR.

## Risks / Trade-offs

- [Um campo novo pode ser esquecido no mapeamento] → os testes comparam a resposta inteira, e não só alguns campos.
