# Design

## Context

- `Orcamento` guarda um valor em reais por conta e categoria, e vale para todos os meses.
- A receita só é conhecida quando é lançada. Proventos pequenos podem entrar antes do salário.

## Goals / Non-Goals

**Goals:**
- Definir limites em % da receita, no total e por categoria.

**Non-Goals:**
- Limites diferentes para cada mês.
- Meta de investimento em %.
- Avisar por e-mail ou impedir um lançamento que passe do limite.

## Decisions

1. **Cada limite é em % ou em reais, nunca os dois.** O banco guarda `Valor` ou `Percentual`, e uma regra garante que só um esteja preenchido.
2. **O limite do total é uma linha de `Orcamento` sem categoria**, e não uma tabela nova, para salvar tudo de uma vez. Um índice único parcial garante um por conta.
3. **Receita usada na conta.** Em mês passado, a receita dele. No mês atual e nos futuros, a maior entre a do mês e a do mês anterior. Sem isso, os limites cairiam a quase zero no começo do mês, antes do salário. A tela avisa quando usa o mês anterior.
4. **Sem receita nos dois meses**, o limite em % não é calculado e a tela diz por quê.
5. **O total conta só despesas.** Investimento não é gasto e não entra.
6. **O limite do total aparece na barra da receita**, que já começa pelos gastos: o vermelho chegando no risco é o limite chegando ao fim.
7. **A % vai de 0,01 a 100**, com até duas casas.
8. **A soma das categorias pode passar do limite do total.** Os dois são independentes.
9. **O texto de "sobrou" vai para a direita da barra**, para o risco do limite não cobrir.

## Risks / Trade-offs

- [A receita caiu este mês e a tela ainda usa a do mês anterior] → aparece "pela receita de nov"; quando o mês termina, vale a receita dele.
- [Script depois do merge] → a API nova falharia ao ler os limites; por isso o merge espera o script.
- [Site novo no ar antes da API nova] → salvar uma % é recusado por alguns minutos, sem perder os limites atuais.
