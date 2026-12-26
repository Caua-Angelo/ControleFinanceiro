## Context

A Visão geral e as Transações usam o mesmo mês, o Período. A aba Cartões tem o "Mês da fatura", que vale para todos os cartões. O dia de pagamento de cada fatura já é calculado, com fim de semana e feriado.

## Goals / Non-Goals

**Goals:** abrir no mês da fatura que ainda vai ser paga, só para quem quiser.

**Non-Goals:** mudar somas, mudar a Análise ou marcar fatura como paga.

## Decisions

- **Tudo muda de mês junto, depois da última fatura do mês.** Mudar um cartão por vez misturaria faturas de dois meses no mesmo total.
- **Conta o dia de pagamento, e não o vencimento impresso.** Se o vencimento cai no sábado, o mês fica até o próximo dia útil.
- **Cartão sem compra na fatura do mês não segura a troca**, porque não há o que pagar. Se nenhum cartão tem fatura no mês, vale o vencimento de todos. Senão, a tela já abriria no mês seguinte no dia 1º.
- **Sem cartão cadastrado ou sem nada lançado no mês seguinte, a tela abre no mês atual.** É a mesma regra do seletor, que não oferece mês futuro vazio.
- **A escolha da pessoa vale mais.** Depois de escolher um mês, o app não troca sozinho até a tela ser aberta de novo ou a pessoa usar "Limpar".
- **Opção desligada por padrão**, para a tela não mudar para quem não pediu.
- **Salva na conta, com rota própria**, como o tema. O `PUT /me` exige nome e data de nascimento.
- **Cópia no navegador, junto dos últimos dados.** Sem ela, a tela abriria no mês atual e pularia para o seguinte quando a API respondesse. A cópia é apagada ao sair e não vale para outra conta.
- **Gravação sem botão "Salvar".** Se falhar, a chave volta e um aviso aparece, porque ali a pessoa não vê o efeito na hora.

## Risks / Trade-offs

- API publicada antes da coluna existir derruba o login → o script roda antes do merge.
- Os totais do mês atual deixam de ser a primeira coisa na tela → foi a escolha do Cauã; a linha explica e a opção pode ser desligada.
- Fatura empurrada para o dia 1º do mês seguinte: quando o mês vira, a tela abre no mês novo, como hoje. O calendário continua mostrando o pagamento.
- O Resumo passa a consultar os dados da conta quando a última resposta tem mais de 1 minuto → uma consulta pequena, que também traz a mudança feita em outro aparelho.
