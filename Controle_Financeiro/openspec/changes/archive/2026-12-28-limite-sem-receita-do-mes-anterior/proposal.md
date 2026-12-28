# Mês futuro usa só a própria receita nos limites

## Why

Ao abrir um próximo mês que ainda não tem receita, o limite em % era calculado com a receita do mês anterior. Isso mostra um valor em reais para um dinheiro que ainda não foi lançado.

## What Changes

- Em mês futuro, o limite em % passa a usar só a receita dele. Sem receita, o card mostra a % e avisa que o valor em reais aparece quando a pessoa adicionar uma receita.
- O mês atual não muda: antes do salário, continua valendo a receita do mês anterior, com o aviso.

## Impact

- Só o site: `receitaDosLimites`, usada no card de resumo, em "Limites de gasto" e na janela de limites.
