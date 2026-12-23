# Design

## Decisions

1. **CSP no `index.html` do build, e não no `vercel.json`.** O endereço da API vem de `VITE_API_URL`, que só existe no build. Fixá-lo no `vercel.json` derrubaria o site se a variável mudasse. A regra que impede outro site de abrir o Octapod (`frame-ancestors`) não funciona no HTML, por isso fica no `vercel.json`.
2. **`'unsafe-inline'` só para estilos.** Os avisos e os gráficos aplicam estilos direto na página. Scripts não têm essa exceção.
3. **Tipos próprios de erro** (`NaoEncontradoException`, `NaoAutorizadoException`, `DadoInvalidoException`, `OperacaoInvalidaException`). Os tipos comuns do .NET também são lançados pelo framework com texto técnico, e a API não tinha como separar um do outro. Os tipos novos herdam dos antigos.
4. **Cabeçalhos da API depois do Swagger**, que precisa carregar os próprios scripts e não existe em produção.
5. **O login continua no `localStorage`.** Trocar por cookie muda o fluxo de login e exigiria site e API no mesmo domínio. A CSP reduz o risco sem essa mudança.

## Risks / Trade-offs

- [Um serviço novo no site, como métricas ou imagens de fora, fica bloqueado] → incluir o endereço em `politicaDeConteudo.ts`.
- [Um erro do sistema lançado com o tipo comum do .NET vira "Erro interno"] → usar os tipos de `ErrosDeNegocio.cs`.
- [Site local apontando para a API de produção deixa de funcionar] → usar a API local, como no README.
