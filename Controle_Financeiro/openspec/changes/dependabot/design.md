# Design

## Context

- A raiz do repositório é a pasta acima de `Controle_Financeiro`, e o GitHub só lê `.github/dependabot.yml` nessa raiz.
- O back-end tem uma solução em `/Controle_Financeiro/Back-End`, com seis projetos em subpastas.
- Há dois `package.json` versionados: o do site, em `/Controle_Financeiro/Front-End/Controle_Financeiro`, e um em `/Controle_Financeiro/Front-End`, só com o TypeScript.
- Os workflows de CI já rodam em todo pull request para o `main` e não usam segredos.

## Goals / Non-Goals

**Goals:**
- Pouco ruído: poucos pull requests por semana, fáceis de revisar.
- Perceber quando um projeto novo ficar sem cobertura.

**Non-Goals:**
- Atualizar pacotes agora.
- Merge automático.
- Cobrir a imagem do `Dockerfile`, que já usa a tag `10.0` e recebe os patches quando a imagem é reconstruída.
- Remover o `package.json` extra do front-end.

## Decisions

1. **Verificação semanal, segunda às 8h, em `America/Sao_Paulo`.** Alternativa descartada: diária, que gera ruído demais para uma pessoa só.
2. **Dois grupos em NuGet e npm.** Um de rotina, com minor e patch, e um de segurança (`applies-to: security-updates`). Sem grupos, cada pacote abriria um pull request. As major de rotina ficam de fora do grupo porque podem quebrar o código.
3. **GitHub Actions em um grupo só de rotina**, com minor e patch.
4. **NuGet aponta para a pasta da solução.** A documentação consultada não confirma como a busca trata subpastas, então a cobertura real é conferida no log do Dependabot depois do merge. Se faltar projeto, a alternativa é listar as seis pastas em `directories`.
5. **npm usa `directories` com as duas pastas.** O `package.json` extra também gera alertas, então não pode ficar de fora.
6. **Mensagem de commit com prefixo `chore`**, para seguir o padrão atual do histórico.
7. **Teste em xUnit com `YamlDotNet`**, que lê o arquivo de verdade e procura os projetos no disco. Alternativa descartada: procurar texto no arquivo, que passaria mesmo com o YAML inválido.

## Risks / Trade-offs

- [O primeiro ciclo abre vários pull requests de uma vez] → os grupos reduzem a quantidade, e a change de pacotes resolve a maior parte logo em seguida.
- [Cada pull request pode gerar um deploy de prévia na Vercel] → aceitável com frequência semanal.
- [O teste valida a estrutura, mas não a execução no GitHub] → conferir o log do Dependabot depois do merge.
- [Os alertas ficam desligados se ninguém ativar no GitHub] → o passo a passo está no fim do `tasks.md`.

## Migration Plan

O Dependabot passa a valer quando o arquivo chega ao `main`. Para desfazer, basta remover o arquivo.
