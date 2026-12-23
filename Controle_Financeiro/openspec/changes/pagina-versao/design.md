# Design

## Decisions

1. **A trava fica na API.** Ela compara o e-mail da conta logada com `Admin:Email` e responde 404 para as outras. Sem a variável, ninguém acessa.
2. **404, e não 403**, para a resposta ser igual à de um endereço que não existe.
3. **Commit da API por `RENDER_GIT_COMMIT`**, que o Render preenche sozinho.
4. **Commit do site em `/versao.json`**, gerado no build com `VERCEL_GIT_COMMIT_SHA` ou, sem ela, com o git. Assim a página aberta percebe uma publicação nova sem recarregar.
5. **Comparação por pasta.** Uma parte só conta como desatualizada se a main tem mudanças na pasta dela, para uma mudança só do site não acusar a API.
6. **O navegador consulta o GitHub direto e sem o token da conta.** O limite sem login é de 60 consultas por hora, então a main só é lida ao abrir a página e no botão.
7. **Aviso de falha depois de 15 minutos**, porque uma publicação normal leva poucos minutos.

## Risks / Trade-offs

- [O commit do site em `/versao.json` é público] → o repositório também é. Não há dado sigiloso.
- [Se o repositório virar privado, o GitHub deixa de responder] → a página mostra "Não conferido" em vez de afirmar que está tudo certo.
- [Quem cadastrar primeiro o e-mail de `Admin:Email` vira o dono] → usar um e-mail que já tem conta; o índice único impede outra igual.
