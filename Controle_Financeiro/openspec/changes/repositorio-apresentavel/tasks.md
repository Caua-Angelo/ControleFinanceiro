# Tasks

## 1. Segurança e dependências

- [ ] 1.1 Criar `.github/workflows/codeql.yml` e `SECURITY.md`. Verificação: novo `ferramentas/repositorio.test.ts` confere as linguagens, os gatilhos e o canal privado, e o CodeQL termina sem erro no PR.
- [ ] 1.2 Atualizar axios, Vite e minimatch. Verificação: suíte do Vitest, build e Lighthouse no CI.
- [ ] 1.3 Limitar o Dependabot para ESLint, `@eslint/js` e `@types/node`. Verificação: `DependabotConfigTests.cs` ganha um teste das exceções.
- [ ] 1.4 Testar o jsdom 31 e atualizar só se o ajuste couber nos testes. Verificação: suíte do Vitest.

## 2. Apresentação

- [ ] 2.1 Criar `.github/pull_request_template.md`. Verificação: `ferramentas/repositorio.test.ts` confere as seções.
- [ ] 2.2 Depois do visual novo na `main`, gerar as imagens com os dados fictícios em `.github/imagens/`. Verificação: `ferramentas/readme.test.ts` confere que cada imagem citada existe e tem texto alternativo.
- [ ] 2.3 Encurtar as regras de negócio do README, levando para as specs o que só existir nele, e escrever a nota de direitos reservados. Verificação: `ferramentas/readme.test.ts`.

## 3. Conferência geral

- [ ] 3.1 Rodar lint, testes e build do site, `dotnet test` e `openspec validate repositorio-apresentavel --strict`.

## Workflow follow-up

- Publicar a versão `v1.0.0` depois do merge.
- Fechar os PRs do Dependabot que ficaram de fora, com o motivo.
