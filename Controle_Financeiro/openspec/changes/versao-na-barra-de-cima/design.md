# Design

## Decisions

1. **"Versão" é um item do menu como "Perfil".** Usa o mesmo estilo e entra na mesma lista de destinos, então aparece no computador e no menu do celular sem código repetido.
2. **A consulta fica no layout.** O layout continua montado ao trocar de tela, então `GET /api/versao` é chamada uma vez por abertura do app, e não a cada volta para a Visão geral ou abertura do menu.
3. **Falha sem aviso**, como antes: sem resposta 200, o item só não aparece.

## Risks / Trade-offs

- [O item aparece um instante depois da barra] → ele fica à esquerda de "Perfil", então "Perfil" e "Sair" não mudam de lugar no computador. Só o dono vê isso.
- [A página `/versao` não tem a barra de cima] → a volta continua pelo ícone do Octapod.
