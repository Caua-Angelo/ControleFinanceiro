# Design

## Context

- O Cauã pediu em 24/12/2026 para levar o botão para o lado do título do calendário.
- O calendário vira lista no celular e some quando o Período é "Todos os meses".

## Goals / Non-Goals

**Goals:**
- Botão ao lado do título de 360px até telas largas, sem rolagem horizontal.
- Poder cadastrar pela Visão geral com qualquer Período.

**Non-Goals:**
- Preencher a data com o dia clicado no calendário.
- Mudar o modal de cadastro.

## Decisions

1. **`CalendarioMes` recebe o botão pronto (`acao`).** O calendário continua só mostrando dados, e a página continua dona do modal.
2. **No celular o título quebra em duas linhas e fica um pouco menor (18px).** Alternativa: encurtar o botão para "+ Nova", que perde clareza e ainda assim não caberia ao lado do título numa linha só.
3. **Com "Todos os meses", o botão vai para o card do aviso.** Alternativa: sumir com ele, o que obrigaria a trocar o Período para cadastrar.

## Risks / Trade-offs

- [No celular o botão fica mais abaixo do que hoje, depois do resumo do mês] → é o efeito de aproximá-lo do calendário, e a barra ganha uma linha a menos.
- [Outra change mexe na mesma barra para mover o "Versão"] → os trechos são diferentes. A segunda a entrar atualiza a branch com a main antes do merge.
