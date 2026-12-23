# Design

## Context

- A API roda no plano grátis do Render, que desliga o servidor quando ninguém usa. Uma tarefa agendada dentro dela não rodaria todo dia.
- `Transacao` não aceita data futura, e usa o dia do servidor, que está em UTC (três horas à frente de Brasília).
- O front-end carrega todas as transações por `GET /api/transacoes`, às vezes em duas chamadas ao mesmo tempo (Resumo e aba Transações).
- Categoria e cartão em uso não podem ser excluídos.

## Goals / Non-Goals

**Goals:**
- Lançar todo mês sem ação da pessoa, sem repetir nem pular.

**Non-Goals:**
- Repetição semanal, quinzenal ou anual.
- Mostrar previsão dos meses futuros no calendário e nos totais.
- Avisar por e-mail quando algo é lançado.
- Repetir compras parceladas ou transformar em recorrente uma transação que já existe.

## Decisions

1. **Gerar na leitura.** `GET /api/transacoes` cria antes as transações vencidas da conta e depois lista. Alternativas descartadas: tarefa agendada, que não roda com o servidor desligado; e um serviço externo de agendamento, que seria mais uma coisa para manter. Para quem usa o app o resultado é o mesmo.
2. **Tabela `Recorrencia`** com descrição, valor, tipo, categoria, cartão, dia do mês, próxima data, mês final e pausa. `Transacao` ganha `RecorrenciaId`, vazia nas antigas e zerada se a recorrência for excluída.
3. **Sem duplicar:** a transação criada e o avanço da próxima data são gravados juntos, e a próxima data é um token de concorrência. Se duas chamadas chegam ao mesmo tempo, só uma grava; a outra descarta o que montou e lista normalmente.
4. **Dia 29, 30 ou 31** cai no último dia dos meses mais curtos e volta ao dia original no mês seguinte.
5. **"Hoje" é o dia de Brasília** na geração, para nada entrar às 21h da véspera.
6. **Começo no passado ou no futuro:** a primeira data pode ser até 12 meses atrás, e os meses até hoje são criados na hora. Pode também ser futura, e nada é criado até lá.
7. **Pausa não acumula:** ao retomar, a próxima data é a primeira a partir de hoje.
8. **Trocar o dia** vale a partir do próximo lançamento e nunca cria dois no mesmo mês.
9. **Falha na geração não derruba a lista.** Se a conta está no limite de transações, por exemplo, a listagem responde e o erro vai para o log. A recorrência tenta de novo depois.
10. **Limite de 100 recorrências por conta**, ajustável como os outros, para manter a proteção do banco.
11. **Lista "Recorrentes" ao lado de Todas / À vista / Parceladas**, em vez de tela nova, porque é onde a pessoa já administra as transações.

## Risks / Trade-offs

- [Um GET passa a gravar] → a conferência é uma consulta com índice, e só grava quando há algo vencido.
- [O lançamento só existe depois que alguém abre o app] → a data gravada é a do dia certo, então os totais ficam corretos.
- [Valor que varia todo mês, como luz] → a pessoa edita a transação criada, sem mexer na recorrência.

## Migration Plan

1. O Cauã roda o script no Supabase antes do merge. A API atual ignora a tabela e a coluna novas.
2. Merge e publicação.
3. Para voltar atrás, basta publicar a versão anterior; a tabela pode ficar.
