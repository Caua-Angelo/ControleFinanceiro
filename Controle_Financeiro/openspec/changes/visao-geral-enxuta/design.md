# Design

## Context

- A coluna lateral tem Evolução, Gastos por categoria, fatura e últimas transações. Orçamento e Metas ficam abaixo do calendário.
- Sem os dois cards, a coluna fica com menos da metade da altura do outro lado.

## Goals / Non-Goals

**Goals:**
- Deixar na Visão geral só o que não está em outra aba.

**Non-Goals:**
- Mudar a aba Cartões, a aba Transações ou o conteúdo dos cards que ficam.

## Decisions

1. **Metas na coluna lateral.** Escolha do Cauã, com as prévias na mão. Com uma meta, a coluna termina quase junto com o calendário.
2. **Orçamento continua abaixo do calendário.** Com ele também na lateral, o vazio passaria para baixo do calendário, e as linhas ficariam apertadas.
3. **Apagar os componentes**, e não só escondê-los, porque nada mais os usa.

## Risks / Trade-offs

- [No celular, Metas passa para o fim da página, depois de Evolução e Gastos por categoria] → a ordem segue a do computador, e a página fica mais curta.
- [Com muitas metas, a coluna lateral passa da altura do calendário] → o Orçamento, abaixo do calendário, ocupa o outro lado.
