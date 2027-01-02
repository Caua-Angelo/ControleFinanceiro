# Repositório mais apresentável e mais seguro

## Why

Quem abre o repositório vê só texto: o README não mostra o site e repete regras que já estão no OpenSpec. Também não há verificação automática de falhas no código, canal para avisar de uma falha em particular nem histórico de versões. Cinco PRs do Dependabot estão parados.

## What Changes

- **README com imagens:** Visão geral no computador e no celular, e Análise, no topo. Os dados são os fictícios do Lighthouse. As imagens são feitas depois que a navegação nova e o visual novo entrarem na `main`.
- **README mais curto:** "Regras de negócio" fica com as principais e aponta para `openspec/specs`. Nenhuma regra é perdida: a que só existir no README vai antes para a spec dela.
- **CodeQL:** procura falhas de segurança em C#, TypeScript e nos workflows, a cada PR e uma vez por semana. No começo não bloqueia o merge.
- **`SECURITY.md`:** explica como avisar de uma falha em particular, pelo próprio GitHub.
- **Modelo de pull request:** antes, depois, proposta, testes e WAVE.
- **Versões:** a primeira é a `v1.0.0`, com o resumo do que o site faz. As próximas saem quando houver novidade para quem usa.
- **Licença:** continua sem licença de uso livre. O README passa a dizer que os direitos são reservados.
- **Dependências:**
  - Entram axios 1.23, Vite 8.4.6 e a correção do minimatch, que tem 3 alertas de segurança (PRs 224 e 254).
  - ESLint 10 (PRs 226 e 227) espera: o `eslint-plugin-jsx-a11y` 6.10.2, que o CI exige, não o aceita.
  - `@types/node` 26 (PR 225) não entra, porque o projeto usa o Node 22.
  - jsdom 31 (PR 228) entra com um ajuste na preparação dos testes.
  - O Dependabot para de abrir PRs de versão principal do ESLint e do `@types/node`.

## Capabilities

### New Capabilities

- `apresentacao-do-repositorio`: o que o README mostra, as versões publicadas e o modelo de pull request.
- `verificacao-de-seguranca`: CodeQL e canal para avisar de falhas.

### Modified Capabilities

- `atualizacao-dependencias`: versões principais que o projeto ainda não pode usar ficam fora do Dependabot.
- `lancamentos`, `conta-usuario` e `lembrete-de-vencimento`: recebem as regras que só estavam no README. Nada muda no site.

## Impact

- **Repositório:** `README.md`, `SECURITY.md`, `.github/` e testes em `ferramentas/` e `ControleFinanceiro.Test`.
- **Site:** só as versões dos pacotes. **API e banco:** sem mudança.
- **Fora desta mudança:** renomear o repositório e as opções que só o dono muda nas configurações do GitHub.
