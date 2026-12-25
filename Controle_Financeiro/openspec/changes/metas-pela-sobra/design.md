# Design

## Context

- O site já tem todos os lançamentos carregados e calcula o "Saldo final" de cada mês.
- A API guarda só o total digitado em cada meta.

## Goals / Non-Goals

**Goals:**
- A pessoa cria a meta uma vez e não lança mais nada nela.

**Non-Goals:**
- Somar investimentos às metas ou ligar uma transação a uma meta.
- Saber se o dinheiro que sobrou foi mesmo separado: o app só conhece os lançamentos.

## Decisions

1. **O cálculo é feito no site, a cada abertura.** Usa a mesma conta do "Saldo final", então os números batem com a tela, e corrigir um lançamento antigo corrige as metas. Alternativa descartada: gravar o avanço todo mês na API, que repetiria no servidor as regras de fatura e parcela e ficaria errado ao editar um mês passado.
2. **A meta conta a partir do mês em que foi criada** (`Desde`). As que já existem contam a partir do mês em que o script rodar.
3. **Uma ordem só** (`Ordem`). Mês positivo enche da primeira para a última. Mês negativo tira da última para a primeira, até zero.
4. **O que sobra com todas as metas cheias fica de reserva** e cobre os meses negativos antes de tirar das metas. Uma meta nova não recebe essa reserva.
5. **Excluir ou mudar a ordem refaz a conta.** A sobra que estava na meta excluída passa para as outras que já existiam naquele mês.
6. **"Já guardado antes"** aproveita a coluna `Guardado`. Sem ele, quem já tem dinheiro separado não teria como informar nem corrigir.
7. **Se algum lançamento não carregar, o card não mostra valores**, porque a conta sairia errada.

## Risks / Trade-offs

- [No começo do mês, antes do salário, a previsão pode ficar negativa] → ela é só previsão; o guardado não muda até o mês fechar.
- [Mexer num mês antigo muda a meta] → é o esperado, porque a meta segue os lançamentos.

## Migration Plan

1. Rodar o script no Supabase.
2. Mesclar o PR.
