# Tasks

## 1. Configuração do Dependabot

- [x] 1.1 Adicionar `YamlDotNet` ao `ControleFinanceiro.Test.csproj` e escrever `ControleFinanceiro.Test/Unit/Repositorio/DependabotConfigTests.cs`: versão 2 do formato, cobertura de todos os `.csproj` e `package.json` do repositório (ignorando `node_modules`, `bin` e `obj`), cobertura do GitHub Actions, frequência semanal, grupos de rotina só com minor e patch, e grupos de segurança em NuGet e npm. Verificação: o teste roda e falha porque o arquivo ainda não existe.
- [x] 1.2 Criar `.github/dependabot.yml` na raiz do repositório com as entradas `nuget`, `npm` e `github-actions`, conforme o design. Verificação: `DependabotConfigTests.cs` passa.

## 2. Conferência geral

- [x] 2.1 Rodar `dotnet test` na solução inteira, sem falhas, e `openspec validate dependabot --strict`.

## Workflow follow-up

Passos do Cauã no GitHub, em Settings > Advanced Security do repositório:

- Ligar "Dependabot alerts".
- Ligar "Dependabot security updates".
- Conferir se a varredura de segredos (secret scanning) e o bloqueio de push com segredos (push protection) estão ligados.

Depois do merge no `main`:

- Conferir no log do Dependabot, em Insights > Dependency graph > Dependabot, se os seis projetos NuGet e as duas pastas npm foram verificados.
