# Design

## Context

- A regra está em `Transacao.ValidateDomain`, usada também pela recorrência e pela importação de extrato.
- O seletor de mês já libera um mês futuro que tenha lançamento.
- Os totais somam pelo mês e não olham o dia de hoje. As parcelas futuras já contam assim.

## Decisions

1. **"Previsto" é calculado na tela, comparando a data com hoje.** Nada é gravado, então a etiqueta some sozinha no dia. A alternativa, um campo no banco, pediria script e uma rotina diária.
2. **A transação futura conta nos totais do mês dela.** É o que as parcelas já fazem. Separar o saldo de hoje do previsto mudaria o card de totais e fica para outra proposta, se fizer falta.
3. **Limite de 5 anos à frente.** É o alcance da compra em 60 parcelas. Sem limite, um ano digitado errado esticaria o seletor e o gráfico.
4. **A importação ganha a própria checagem na API.** Hoje ela depende da regra que vai sair. "Hoje" é o dia em Brasília.
5. **Na grade do calendário não há etiqueta.** O dia já mostra que é futuro, e a célula tem pouco espaço. Ela aparece na lista do dia clicado e na lista do celular.

## Risks / Trade-offs

- [O saldo do mês inclui o que ainda não aconteceu] → a etiqueta mostra quais lançamentos são previstos.
- [Quem escolheu ver a próxima fatura no Perfil passa a abrir no mês seguinte com uma só transação futura] → é a regra atual da opção: depois do vencimento, o mês seguinte abre se tiver lançamento.
- [Transação futura avulsa e recorrente do mesmo gasto contam em dobro] → a recorrente só é criada no dia. A pessoa escolhe uma das duas formas.
