---
description: "Tarefas de implementação da feature Investimento como terceiro tipo de transação"
---

# Tasks: Investimento como terceiro tipo de transação

**Input**: Documentos de design em `/specs/001-investment-type/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/transacoes.md`, `quickstart.md`

**Tests**: Incluir testes automatizados de domínio e integração da API, escritos antes da implementação de cada história. A migration terá teste de integração em PostgreSQL isolado. O frontend não tem runner configurado; seu build e seus fluxos serão validados pelo `quickstart.md`.

**Organization**: Tarefas agrupadas por história e ordenadas por dependência. Os testes de cada história precedem suas tarefas de implementação.

## Phase 1: Setup

**Purpose**: Inicialização do projeto

Os projetos backend e frontend já existem e estão configurados conforme `plan.md`; nenhuma inicialização ou dependência nova é necessária.

## Phase 2: Foundational

**Purpose**: Pré-requisito compartilhado pelas histórias

- [X] T001 Adicionar `Investimento = 3` sem alterar os valores existentes em `Back-End/ControleFinanceiro.Domain/Enums/TipoTransacao.cs`; seguir a definição canônica `data-model.md` → `Transacao.Tipo`.

**Checkpoint**: O tipo 3 fica disponível no domínio para as implementações e testes das histórias.

## Phase 3: User Story 1 - Registrar um investimento (Priority: P1) 🎯 MVP

**Goal**: Permitir criar, editar, consultar e identificar investimentos com categorias de finalidade Investimento.

**Independent Test**: Os testes unitários de domínio e de integração da API confirmam criação/edição com categoria compatível e apresentação do tipo 3. O roteiro manual confirma lista e detalhes no frontend para data de hoje e passada.

### Tests (write first; confirm they fail before implementation)

- [X] T002 [P] [US1] Adicionar testes unitários para investimento válido e rejeição de categorias incompatíveis em `Back-End/ControleFinanceiro.Test/Unit/Domain/TransacaoTests.cs`; seguir as definições `data-model.md` → `Transacao.Tipo`, `Transacao.CategoriaId` e `Categoria.Finalidade`.
- [X] T003 [P] [US1] Adicionar testes de integração para criar, editar e consultar investimento pela API em `Back-End/ControleFinanceiro.Test/Integration/Controllers/TransacaoControllerTests.cs`; validar o contrato de `contracts/transacoes.md` e `data-model.md` → `Transacao.Tipo` e `Transacao.CategoriaId`.

### Implementation

- [X] T004 [US1] Validar a correspondência entre tipo e finalidade da categoria em `Back-End/ControleFinanceiro.Domain/Models/Transacao.cs`; usar as regras canônicas `data-model.md` → `Transacao.Tipo`, `Transacao.CategoriaId` e `Categoria.Finalidade` para os três tipos.
- [X] T005 [P] [US1] Definir os valores tipados de transação e aplicar o tipo aos contratos frontend em `Front-End/Controle_Financeiro/src/Types/TipoTransacao.ts`, `Front-End/Controle_Financeiro/src/Types/TransacaoResponse.ts`, `Front-End/Controle_Financeiro/src/Services/TransacaoService.ts` e exportá-lo por `Front-End/Controle_Financeiro/src/Types/index.ts`; `Transacao.Tipo` em `data-model.md` é a definição canônica dos valores numéricos.
- [X] T006 [US1] Integrar Investimento ao formulário de criação/edição e à apresentação de tipo, categoria, lista e detalhes em `Front-End/Controle_Financeiro/src/Pages/Transacao.tsx`; seguir `data-model.md` → `Transacao.Tipo`, `Transacao.CategoriaId` e `Categoria.Finalidade`.

**Checkpoint**: A história P1 pode ser demonstrada sem depender da migração de registros históricos.

## Phase 4: User Story 2 - Manter as regras dos outros lançamentos (Priority: P2)

**Goal**: Preservar as regras de cartão, data, idade, isolamento de dados e converter corretamente os lançamentos históricos.

**Independent Test**: Testes automatizados confirmam as regras de domínio/API e o uso compartilhado de categoria global. O teste PostgreSQL confirma a conversão histórica e preservação dos campos; o roteiro `quickstart.md` confirma interface e cálculos existentes.

### Tests (write first; confirm they fail before implementation)

- [X] T007 [P] [US2] Adicionar testes unitários para bloquear cartão em Receita/Investimento, rejeitar data futura e permitir os três tipos para menores em `Back-End/ControleFinanceiro.Test/Unit/Domain/TransacaoTests.cs`; seguir `data-model.md` → `Transacao.Tipo`, `Transacao.Data` e `Transacao.CartaoId`.
- [X] T008 [P] [US2] Adicionar testes de integração para rejeitar cartão em Receita/Investimento e data futura, bloquear categoria privada de outra conta e permitir que outra conta use categoria global em `Back-End/ControleFinanceiro.Test/Integration/Controllers/TransacaoControllerTests.cs`; seguir `contracts/transacoes.md` e `data-model.md` → `Transacao.Tipo`, `Transacao.Data`, `Transacao.CartaoId`, `Transacao.UsuarioId` e `Categoria.UsuarioId`.
- [X] T009 [P] [US2] Criar teste de integração da migration em `Back-End/ControleFinanceiro.Test/Integration/Migrations/InvestimentoMigrationTests.cs` e fixture PostgreSQL isolada em `Back-End/ControleFinanceiro.Test/Fixtures/PostgresMigrationFixture.cs`; usar a variável externa `TEST_POSTGRES_CONNECTION`, nunca o banco de produção, e verificar conversão dos alvos, cartão removido, preservação de campos, registros não alvo inalterados, banco sem linhas alvo e falha explícita do `Down` sem reclassificar investimentos.

### Implementation

- [X] T010 [US2] Completar as validações de negócio e de propriedade para bloquear cartão fora de Despesa, rejeitar data futura e permitir os três tipos para menores em `Back-End/ControleFinanceiro.Domain/Models/Transacao.cs` e `Back-End/ControleFinanceiro.Application/Services/TransacaoService.cs`; seguir `data-model.md` → `Transacao.Tipo`, `Transacao.Data`, `Transacao.CartaoId`, `Transacao.UsuarioId` e `Categoria.UsuarioId`.
- [X] T011 [US2] Alinhar os formulários de criação e edição às regras de data e cartão, removendo a associação de cartão para Receita e Investimento em `Front-End/Controle_Financeiro/src/Pages/Transacao.tsx`; seguir `data-model.md` → `Transacao.Tipo`, `Transacao.Data` e `Transacao.CartaoId`.
- [X] T012 [US2] Criar migration EF Core de dados em `Back-End/ControleFinanceiro.Data/Migrations/` que converta `Transacao.Tipo` de 2 para 3 quando `Transacao.CategoriaId` referenciar `Categoria.Id` com `Categoria.Finalidade` igual a 3 e limpe `Transacao.CartaoId`; preservar `Transacao.Id`, `Transacao.Descricao`, `Transacao.Valor`, `Transacao.Data`, `Transacao.CategoriaId` e `Transacao.UsuarioId` conforme `data-model.md` → `Transacao.Tipo`, `Transacao.CategoriaId`, `Transacao.CartaoId`, `Transacao.Id`, `Transacao.Descricao`, `Transacao.Valor`, `Transacao.Data`, `Transacao.UsuarioId`, `Categoria.Id` e `Categoria.Finalidade`. Implementar `Down` para falhar explicitamente sem reclassificar dados; documentar recuperação por restauração do backup anterior antes de voltar a versão antiga ou por correção para frente em `specs/001-investment-type/quickstart.md`; não alterar compras parceladas.
- [X] T013 [US2] Manter os cálculos e a classificação atuais de investimentos, sem mudar fórmulas de saldo ou relatórios, ao integrar a nova classificação; revisar `Back-End/ControleFinanceiro.Application/Mapping/MappingProfile.cs`, `Back-End/ControleFinanceiro.Application/DTO/Resumo/TotalPorPessoaDTO.cs` e `Front-End/Controle_Financeiro/src/Pages/index.tsx` conforme FR-009 e `research.md`.

**Checkpoint**: As regras existentes e a transformação histórica atendem à spec sem redefinir o saldo geral.

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Não há alterações transversais adicionais identificadas além das tarefas das duas histórias. Executar o roteiro em `quickstart.md` ao concluir a implementação.

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Não exige mudanças; os projetos já estão configurados.
- **Foundational (Phase 2)**: T001 libera o valor do novo tipo e bloqueia as histórias.
- **User Story 1 (Phase 3)**: Depende de T001. T002 e T003 podem ser escritos em paralelo; devem falhar antes de T004/T005/T006. T004 e T005 podem ser implementados em paralelo após os testes; T006 integra o formulário e depende dos tipos frontend.
- **User Story 2 (Phase 4)**: Depende de T001 e da integração de US1. T007, T008 e T009 são testes e podem ser preparados em paralelo antes das implementações. Após os testes, T010 e T012 podem avançar em paralelo; T011 depende de T006; T013 deve ocorrer após a integração das regras e da migration.
- **Polish (Phase 5)**: Após as histórias desejadas; seguir `quickstart.md`.

### User Story Dependencies

- **US1 (P1)**: Começa após T001; forma o MVP de registro e identificação do novo tipo.
- **US2 (P2)**: Depende do enum de T001 e integra com o formulário de US1; cobre salvaguardas e dados legados.

### Parallel Opportunities

- T002 e T003 editam arquivos de teste diferentes e podem ser escritos em paralelo.
- Após os testes de US1, T004 (domínio) e T005 (tipos frontend) podem avançar em paralelo.
- T007, T008 e T009 editam arquivos de teste/fixture distintos e podem ser preparados em paralelo.
- Após os testes de US2, T010 (backend) e T012 (migration) podem avançar em paralelo; T011 depende de T006.

## Parallel Example: User Story 1

```text
Após T001:
Trabalho A: T002 — testes unitários de domínio
Trabalho B: T003 — testes de integração da API
Confirmar ambos falhando; depois implementar T004/T005 e integrar em T006.
```

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Concluir T001.
2. Escrever T002 e T003 e confirmar que falham pelo comportamento ausente.
3. Concluir T004 e T005; integrar em T006.
4. Executar os testes de US1 e validar a história P1 conforme o critério independente.
5. Prosseguir para US2 antes de considerar a feature completa.

### Incremental Delivery

1. Entregar registro e apresentação de Investimento (US1), com testes de domínio/API.
2. Escrever e executar os testes T007–T009 antes das implementações de US2.
3. Aplicar salvaguardas e converter dados históricos (US2), com teste da migration em PostgreSQL.
4. Percorrer os cenários restantes de `quickstart.md`, incluindo preservação dos cálculos atuais.

## Notes

- Todo item executável usa checkbox, ID sequencial e caminho de arquivo.
- `[P]` identifica tarefas em arquivos separados sem dependência pendente.
- Testes automatizados são escritos antes da implementação da história correspondente; o teste da migration usa banco PostgreSQL isolado.
- A reversão da migration deve falhar explicitamente; não reclassificar investimentos novos. Recuperar por backup prévio antes de voltar a versão antiga ou fazer correção para frente.

## Phase 6: Convergence

- [X] T014 Alinhar o limite visual e a validação de data nos formulários de criação e edição ao fuso horário local configurado para o processo da API, sem usar o relógio/fuso do navegador como fonte da regra, conforme SC-003 e Constituição IV (partial).
- [X] T015 Executar `InvestimentoMigrationTests` contra um banco PostgreSQL descartável isolado configurado por `TEST_POSTGRES_CONNECTION`; confirmar conversão, preservação, zero linhas alvo e falha explícita do `Down`, resolvendo eventuais falhas antes de considerar SC-006 validado (partial).
- [X] T016 Reforçar a proteção de `PostgresMigrationFixture` para garantir que a recriação do schema `public` só ocorra em um banco descartável explicitamente identificado e isolado; não confiar somente na presença de `test` no nome do banco, conforme plano de Testing e T009 (partial).
