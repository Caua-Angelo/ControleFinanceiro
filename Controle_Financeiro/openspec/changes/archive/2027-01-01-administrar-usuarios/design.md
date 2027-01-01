# Design

## Context

A API já sabe quem é o dono (`Admin:Email`) e já envia os links de confirmação e de nova senha, com limites por conta. Falta uma tela que use isso para as outras contas.

## Decisions

1. **Mesma trava da Versão.** A conferência sai do `VersaoController` e vira uma só, usada nas duas rotas. Para as outras contas, a resposta é 404, como se a página não existisse.
2. **A API devolve só o necessário.** A consulta conta os lançamentos no banco e não carrega nenhum. A resposta não leva valores, senha embaralhada, código do Google nem data de nascimento.
3. **Lançamentos são as transações.** A contagem soma receitas, despesas e investimentos da conta.
4. **Envio com resposta de verdade.** "Esqueci minha senha" responde sempre a mesma coisa, para não revelar quem tem conta. O dono já vê a lista, então a rota dele diz se o link saiu, se passou do limite ou se falhou. A resposta pública não muda.
5. **Os limites continuam.** 3 links por hora para cada conta, de cada tipo, e o teto diário de confirmações. O pedido do dono conta junto com os da pessoa.
6. **O link nunca aparece para o dono.** Ele vai só para o e-mail da conta. Quem o abre é quem escolhe a senha.
7. **Busca no navegador.** São poucas contas. Se passarem de algumas centenas, a busca vai para a API.
8. **Cadastro sem data.** Contas de antes da confirmação de e-mail não têm a data, e a tela mostra "Sem registro". Elas ficam no fim; as outras vêm da mais nova para a mais antiga, depois da conta do dono.
9. **Registro.** Cada envio grava no log o tipo, o id da conta e o resultado, sem nome nem e-mail.

## Risks / Trade-offs

- [Alguém entrar na conta do dono] → veria nomes e e-mails e poderia enviar links, mas não trocaria senhas nem veria finanças. As ações mais fortes, na segunda etapa, pedirão a senha.
- [Link enviado para a pessoa errada] → a janela mostra o nome e o e-mail antes do envio.
