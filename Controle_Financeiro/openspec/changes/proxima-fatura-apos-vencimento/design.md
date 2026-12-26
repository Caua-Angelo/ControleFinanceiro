## Context

A aba Cartões tem um mês só para todos os cartões: ele vale para o total, o gráfico, os cartões e o extrato. O dia de pagamento de cada fatura já é calculado, com fim de semana e feriado.

## Goals / Non-Goals

**Goals:** abrir na fatura que ainda vai ser paga, só para quem quiser.

**Non-Goals:** mudar o mês da Visão geral, mudar somas ou marcar fatura como paga.

## Decisions

- **A aba muda de mês inteira, depois da última fatura do mês.** Mudar um cartão por vez misturaria faturas de dois meses no mesmo total.
- **Conta o dia de pagamento, e não o vencimento impresso.** Se o vencimento cai no sábado, a fatura fica até o próximo dia útil.
- **Cartão sem compra na fatura do mês não segura a troca**, porque não há o que pagar. Se nenhum cartão tem fatura no mês, a aba já abre no seguinte. Sem cartão cadastrado, nada muda.
- **A escolha da pessoa vale mais.** Depois de escolher um mês em "Mês da fatura", no gráfico ou no Período, o app não troca sozinho até a tela ser aberta de novo.
- **Opção desligada por padrão**, para a tela não mudar para quem não pediu.
- **Salva na conta, com rota própria**, como o tema. O `PUT /me` exige nome e data de nascimento.
- **Gravação sem botão "Salvar".** Se falhar, a chave volta e um aviso aparece, porque aqui a pessoa não veria o efeito na hora.

## Risks / Trade-offs

- API publicada antes da coluna existir derruba o login → o script roda antes do merge.
- Fatura empurrada para o dia 1º do mês seguinte: quando o mês vira, a aba abre no mês novo, como hoje. O calendário continua mostrando o pagamento.
- Se a preferência chegar depois dos lançamentos, o mês troca logo após a tela abrir → a resposta é a mesma que o cabeçalho já busca, sem consulta a mais.
