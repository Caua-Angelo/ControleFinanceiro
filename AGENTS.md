# Regras para agentes de IA

Site Octapod, de controle financeiro pessoal. Valem para qualquer IA que mexa neste repositório. O `README.md` explica o projeto e como rodá-lo.

Escreva em português: propostas, commits, pull requests e textos da tela.

## Onde fica cada coisa

- `Controle_Financeiro/Back-End`: API em .NET, com testes em `ControleFinanceiro.Test`.
- `Controle_Financeiro/Front-End/Controle_Financeiro`: site em React.
- `Controle_Financeiro/openspec`: regras atuais do produto em `specs/`, propostas em `changes/`.

## Antes de escrever código

1. Toda mudança começa por uma proposta do OpenSpec, inclusive atualização de pacotes. Use as skills `openspec-*` e as regras de `Controle_Financeiro/openspec/config.yaml`.
2. Mostre a proposta ao Cauã e espere a aprovação antes de escrever código.

O Spec Kit (`.specify/`, `specs/` e as skills `speckit-*`) foi usado antes do OpenSpec. Não crie propostas novas nele. Os princípios de `Controle_Financeiro/.specify/memory/constitution.md` continuam valendo, como separar os dados de cada conta e usar `decimal` para dinheiro.

## Branch e pull request

- Nada entra na `main` por push direto. Tudo passa por pull request, inclusive o arquivamento de uma proposta.
- Nome da branch: `feature/<nome-curto>`. Se o ambiente da IA impuser outro nome, use o dele.
- Só mescle com os checks `build` (site) e `build-and-test` (API) verdes.
- Nunca desligue um teste nem baixe uma nota mínima para o CI passar.

## Testes

- Toda tarefa que altera código de produção leva um teste automatizado: xUnit na API, Vitest no site. Conferir na tela é só um complemento.
- Na API, em `Controle_Financeiro/Back-End`: `dotnet test ControleFinanceiro.sln`. Sem a variável `TEST_POSTGRES_CONNECTION`, os testes de migration são pulados. Os valores estão em `.github/workflows/backend.yml`. Esses testes apagam o banco: use só um banco descartável.
- No site, em `Controle_Financeiro/Front-End/Controle_Financeiro`: `npm run lint`, `npm test`, `npm run build` e `npm run lighthouse`.

## README

- Toda mudança que altera algo descrito no `README.md` o atualiza no mesmo pull request: funcionalidade, regra de negócio, versão, comando ou configuração. Não liste nele as rotas da API, que ficam no Swagger.
- O README é público. Nunca coloque nele senhas, chaves, dados reais ou endereços internos de produção, nem diga qual conta é a dona do site.

## Qualidade das telas

| Verificação | Exigência | Quem confere |
| --- | --- | --- |
| Lighthouse, desempenho | mínimo de 70 no celular e 95 no computador | CI |
| Lighthouse, acessibilidade, boas práticas e SEO | 100 | CI |
| ESLint com `jsx-a11y` | nenhum erro | CI |
| Números do gráfico da Análise | nenhum em cima de outro número, de um ponto ou de um mês | CI, em `ferramentas/lighthouse/sobreposicao.ts` |
| WAVE, extensão da WebAIM | 0 erros, 0 erros de contraste e 0 alertas | você, à mão |

- Passe o WAVE em toda tela que a mudança tocar, nos modos claro e escuro. Se não conseguir rodá-lo, diga isso no pull request.
- O Vitest não calcula posições na tela, e o WAVE não acusa texto sobre texto. Ao mudar um gráfico, confira num navegador de verdade com valores zerados, pequenos e muito próximos.
- Texto que só explica não fica fixo na tela: vai no "i", o componente `Informacao` (ou `informacao` no `CardSecao`). Erros, avisos sobre os dados da pessoa e ações sem volta continuam à vista.
- Siga as regras visuais do `DESIGN.md`. Mudou uma cor da paleta? Atualize também a tabela dele.
- Use as cores que acompanham o modo escuro, como `bg-superficie` e `text-texto`, e `useCores()` nos gráficos.

## Segurança

- O repositório é público. Nunca faça commit de senhas, chaves, dados reais ou cópias do banco.
- Nunca faça commit de prints de conferência.
- Um serviço externo novo no site precisa entrar em `Controle_Financeiro/Front-End/Controle_Financeiro/ferramentas/politicaDeConteudo.ts`. Sem isso, o navegador bloqueia a chamada.

- Mudou o que o site guarda, ou entrou uma empresa nova que recebe dados? Atualize também o texto e a data de `Controle_Financeiro/Front-End/Controle_Financeiro/src/Pages/PrivacidadePage.tsx`.
- Tabela nova com dados da conta precisa sair na exclusão da conta. O teste `ExcluirContaTests` cobre as que têm a coluna `UsuarioId`.

## Banco de produção

- A API não aplica migrations sozinha. O Cauã roda o script no Supabase, e isso vem antes do merge quando a API nova depende da mudança.
- Toda tabela nova precisa de `ENABLE ROW LEVEL SECURITY`. Nunca use `FORCE ROW LEVEL SECURITY`, que bloquearia a própria API.
