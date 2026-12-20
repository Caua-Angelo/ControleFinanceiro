# Implementation Plan: Investimento como terceiro tipo de transação

**Branch**: `feature/investimento-como-tipo` | **Date**: 2026-12-12 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-investment-type/spec.md`

## Summary

Adicionar Investimento ao enum de tipos de transação já usado no domínio, API e interface; validar correspondência entre tipo e finalidade da categoria, bloquear cartão fora de Despesa, rejeitar datas futuras e permitir o tipo para menores de idade. A migração de dados converterá despesas históricas cuja categoria tem finalidade Investimento, removendo seu vínculo com cartão e preservando os demais dados.

A implementação seguirá a arquitetura atual .NET 10 / EF Core / PostgreSQL e React / TypeScript. Os cálculos e relatórios atuais serão mantidos como estão; a mudança não definirá nova regra para a contribuição de investimentos no saldo geral.

## Technical Context

**Language/Version**: C# / .NET 10; TypeScript 5.9; React 19

**Primary Dependencies**: ASP.NET Core, EF Core 10, Npgsql, AutoMapper; Vite, React Router, Day.js, Recharts

**Storage**: PostgreSQL; `Transacao.Tipo` é armazenado como integer; `Valor` usa `decimal(18,2)`; `Data` usa `DateOnly`.

**Testing**: xUnit v3 e FluentAssertions no projeto `Back-End/ControleFinanceiro.Test`; ampliar testes de domínio e integração da API por história. Validar a migration com teste de integração em PostgreSQL isolado, usando `TEST_POSTGRES_CONNECTION` fornecida externamente; não reutilizar a fixture InMemory da API para executar migrations. O frontend não tem runner configurado; validar build e fluxos visuais pelo roteiro manual em `quickstart.md`, sem introduzir outra ferramenta nesta feature.

**Target Platform**: API ASP.NET Core e SPA web React/Vite

**Project Type**: Aplicação web com backend e frontend separados

**Performance Goals**: Sem meta específica para esta alteração; migration e endpoints devem manter o comportamento e a ordem de grandeza atuais.

**Constraints**: Preservar IDs numéricos existentes do enum (Receita=1, Despesa=2; Investimento novo=3); validações de negócio em domínio/aplicação além de controles da interface; usar identidade autenticada para isolamento; tratar o histórico em migration; não modificar fórmulas atuais de saldo; validar datas futuras pela data civil atual no fuso horário local configurado para o processo da API.

**Scale/Scope**: Uma nova opção de tipo em fluxos de transação, uma migration de dados sobre `Transacao`, contratos e relatórios afetados. Sem novas entidades ou colunas esperadas.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio | Estado | Evidência/ação de planejamento |
|---|---|---|
| I. Spec-First Changes | PASS | Spec aprovada cobre comportamento, cenários, limites e conversão histórica. |
| II. User Data Isolation | PASS | Usar `userId` derivado do JWT e validar ownership de categoria/cartão nos serviços existentes; cobrir acesso entre usuários. |
| III. Financial Correctness | PASS | Manter `decimal(18,2)` e `DateOnly`; a spec proíbe alterar a regra/fórmula atual do saldo nesta feature. |
| IV. Cross-Layer Consistency | PASS | Planejar domínio, DTO/API, persistência/migration, React, listagem/detalhes e agregações sem mudar fórmulas. |
| V. Reviewable Delivery | PASS | Artefatos delimitam tarefas e cenários verificáveis; execução dos testes fica para a etapa de implementação. |

**Gate result**: PASS. Não há violação conhecida da constituição que exija justificativa ou mudança de princípio.

## Project Structure

### Documentation (this feature)

```text
specs/001-investment-type/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── transacoes.md
└── tasks.md              # gerado por $speckit-tasks
```

### Source Code (repository root)

```text
Back-End/
├── ControleFinanceiro.Domain/
│   ├── Enums/TipoTransacao.cs
│   └── Models/Transacao.cs
├── ControleFinanceiro.Application/
│   ├── DTO/Transacao/
│   ├── Mapping/MappingProfile.cs
│   └── Services/TransacaoService.cs
├── ControleFinanceiro.API/Controllers/TransacaoController.cs
├── ControleFinanceiro.Data/
│   ├── Context/ConfigurationTransacao.cs
│   └── Migrations/
└── ControleFinanceiro.Test/
    ├── Unit/Domain/TransacaoTests.cs
    ├── Integration/Controllers/TransacaoControllerTests.cs
    ├── Integration/Migrations/InvestimentoMigrationTests.cs
    └── Fixtures/PostgresMigrationFixture.cs

Front-End/Controle_Financeiro/src/
├── Pages/Transacao.tsx
├── Pages/index.tsx
├── Types/Finalidade.ts
├── Types/TransacaoResponse.ts
└── Services/TransacaoService.ts
```

**Structure Decision**: Manter as responsabilidades nas soluções existentes. Regras de tipo/categoria/cartão/data ficam no domínio; serviços continuam resolvendo registros sob identidade autenticada; controller e DTOs mantêm o contrato HTTP; a migration trata o legado e sua integração é verificada em PostgreSQL isolado; a tela e os tipos TypeScript acompanham o enum. Relatórios devem manter os cálculos atuais e ser conferidos para que mudanças de classificação não introduzam uma regra financeira nova.

## Complexity Tracking

Sem violações da constituição; não se aplica.
