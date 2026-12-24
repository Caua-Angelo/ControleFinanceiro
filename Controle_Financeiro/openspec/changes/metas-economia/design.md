# Design

## Context

- O app já registra investimentos como transações, mas elas não dizem para qual objetivo o dinheiro foi.
- A Visão geral tem o card "Orçamento" abaixo do calendário, com uma barra por categoria.

## Goals / Non-Goals

**Goals:**
- Mostrar quanto já foi guardado para cada objetivo e se o ritmo basta para o prazo.

**Non-Goals:**
- Histórico de cada valor guardado ou retirado.
- Ligar a meta a transações, categorias ou rendimento de investimento.

## Decisions

1. **A pessoa informa o valor guardado à mão.** Alternativa descartada: somar as transações de uma categoria de investimento. Um mesmo investimento pode servir a duas metas, e nem todo dinheiro guardado vira investimento.
2. **Guardar não cria transação.** O dinheiro continua sendo da pessoa. Criar uma despesa faria o saldo cair e o orçamento contar um gasto que não houve.
3. **Gravar só o total guardado.** Se duas gravações chegam juntas, a segunda percebe que o total mudou, lê de novo e soma sobre o valor atual, para nenhum valor se perder.
4. **Valor por mês** = quanto falta dividido pelos meses até o prazo, contando o mês atual e o do prazo, arredondado para cima em centavos.
5. **O card não segue o seletor de mês.** A meta é um acumulado, e não um valor do mês.

## Risks / Trade-offs

- [O total depende de a pessoa lembrar de atualizar] → o botão "Guardar" fica em cada meta, com um campo só.

## Migration Plan

1. Rodar o script no Supabase. A API atual continua funcionando com a tabela nova.
2. Mesclar o PR.
