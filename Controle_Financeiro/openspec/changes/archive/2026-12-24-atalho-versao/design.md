# Design

## Decisions

1. **O site descobre a conta do dono pela rota que já existe.** A Visão geral consulta `GET /api/versao`: com resposta 200 o botão aparece; com 404 ou qualquer erro, não. Assim a regra continua em um lugar só, a API, e o e-mail do dono não vai para o código do site. Alternativa descartada: um campo novo em `GET /api/usuarios/me`, que exigiria mudar a API para o mesmo resultado.
2. **Falha sem aviso.** Um erro nessa consulta só deixa o botão escondido, porque ele não faz parte do uso normal do Resumo.
3. **O botão é um link**, para abrir em outra aba e funcionar pelo teclado como os outros links do app.

## Risks / Trade-offs

- [As outras contas fazem uma consulta a mais, que responde 404] → a rota não lê transações e a consulta não atrasa a tela.
- [O botão aparece um instante depois da barra, e no computador os outros botões deslizam para a esquerda] → só o dono vê isso, e ele fica no fim da barra para mexer o mínimo na ordem.
