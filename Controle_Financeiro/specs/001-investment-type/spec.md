# Feature Specification: Investimento como terceiro tipo de transação

**Feature Branch**: `feature/investimento-como-tipo`

**Created**: 2026-12-12

**Status**: Draft

**Input**: User description: "Adicionar Investimento como terceiro tipo de transação, com categorias de finalidade correspondente. Não decidir nem alterar nesta feature como investimentos afetam o saldo geral."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Registrar um investimento (Priority: P1)

Como usuário autenticado, quero registrar uma movimentação do tipo Investimento e classificá-la
com uma categoria de investimento, para distingui-la de receitas e despesas.

**Why this priority**: O novo tipo de lançamento é o objetivo principal da funcionalidade.

**Independent Test**: Um usuário cria um investimento com categoria correspondente e consegue
identificá-lo como Investimento nos detalhes e na lista de transações.

**Acceptance Scenarios**:

1. **Given** que o usuário possui uma categoria de finalidade Investimento, **When** ele registra
   uma transação do tipo Investimento com uma data de hoje ou passada, **Then** o sistema salva o
   lançamento como Investimento e apresenta o tipo e a categoria escolhidos.
2. **Given** que o usuário está criando ou editando uma transação, **When** ele escolhe o tipo
   Investimento, **Then** somente categorias de finalidade Investimento podem ser usadas.
3. **Given** que o usuário abre uma transação já salva, **When** o lançamento é do tipo
   Investimento, **Then** a lista e os detalhes identificam o tipo como Investimento.

---

### User Story 2 - Manter as regras dos outros lançamentos (Priority: P2)

Como usuário autenticado, quero que receitas, despesas, datas e cartões continuem obedecendo às
regras confirmadas, para que a inclusão de Investimento não mude lançamentos de forma inesperada.

**Why this priority**: Preservar as regras de negócio evita regressões nos fluxos existentes.

**Independent Test**: Criar lançamentos dos três tipos e verificar as regras de categoria, cartão,
data e acesso do usuário.

**Acceptance Scenarios**:

1. **Given** uma transação do tipo Receita ou Despesa, **When** uma categoria é selecionada,
   **Then** ela deve ter a finalidade correspondente ao tipo da transação.
2. **Given** uma transação que não é uma Despesa, **When** o usuário tenta associar um cartão,
   **Then** o sistema não permite salvar esse vínculo.
3. **Given** uma transação de qualquer tipo, **When** sua data é posterior à data atual,
   **Then** o sistema rejeita o lançamento; datas passadas continuam permitidas sem limite definido.
4. **Given** um usuário menor de 18 anos, **When** ele registra Receita ou Investimento,
   **Then** o sistema permite o lançamento se as demais regras forem satisfeitas.
5. **Given** duas contas de usuário diferentes, **When** um usuário tenta usar uma categoria
   privada ou acessar uma transação da outra conta, **Then** o sistema bloqueia o acesso.
6. **Given** uma transação histórica do tipo Despesa com categoria de finalidade Investimento,
   **When** a nova regra for aplicada, **Then** ela passa para o tipo Investimento, perde o vínculo
   com cartão se houver, e mantém descrição, valor, data, categoria e proprietário.

### Edge Cases

- Uma categoria de finalidade diferente do tipo de transação não pode ser usada, inclusive ao editar
  um lançamento existente.
- Um lançamento futuro não pode ser salvo em nenhum dos três tipos.
- Uma transação Investimento não pode receber cartão; se uma transação histórica for convertida,
  seu vínculo de cartão é removido.
- Esta funcionalidade não define nem altera como Investimentos afetam o saldo geral.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema MUST oferecer Receita, Despesa e Investimento como tipos distintos de
  transação.
- **FR-002**: O usuário MUST poder criar, consultar e editar transações do tipo Investimento.
- **FR-003**: Uma transação MUST usar categoria cuja finalidade corresponda ao tipo: Receita com
  Receita, Despesa com Despesa e Investimento com Investimento.
- **FR-004**: O sistema MUST permitir associar cartão somente a transações do tipo Despesa.
- **FR-005**: O sistema MUST rejeitar datas futuras em transações de qualquer tipo e MUST continuar
  aceitando datas passadas sem limite definido pelo produto.
- **FR-006**: O sistema MUST permitir que usuários menores de 18 anos registrem qualquer um dos
  três tipos, desde que atendidas as demais regras.
- **FR-007**: O sistema MUST mostrar o tipo Investimento na lista e nos detalhes do lançamento.
- **FR-008**: O sistema MUST manter o isolamento por usuário: lançamentos e categorias privadas
  permanecem acessíveis apenas ao proprietário; categorias globais podem ser usadas por todos.
- **FR-009**: Esta funcionalidade MUST NOT decidir nem alterar como Investimentos afetam o saldo
  geral. Qualquer mudança nessa regra exige decisão de produto e especificação separadas.
- **FR-010**: Todas as transações históricas com tipo Despesa e categoria de finalidade Investimento
  MUST ser convertidas para o tipo Investimento. Se tiverem cartão vinculado, esse vínculo MUST ser
  removido. Descrição, valor, data, categoria e proprietário MUST ser preservados.

### Key Entities *(include if feature involves data)*

- **Transação**: movimentação financeira do usuário com tipo Receita, Despesa ou Investimento, valor,
  data, categoria e, apenas para Despesa, cartão opcional.
- **Categoria**: classificação global ou privada com finalidade correspondente ao tipo da transação.
- **Cartão**: meio de pagamento pertencente a um usuário, permitido apenas em Despesas.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Em 100% dos lançamentos válidos criados como Investimento, a lista e os detalhes
  apresentam o tipo Investimento e uma categoria de finalidade Investimento.
- **SC-002**: Em 100% das tentativas de associar categoria incompatível ou cartão a Receita ou
  Investimento, o sistema impede o salvamento.
- **SC-003**: Em 100% das tentativas de salvar transação com data futura, o sistema impede o
  salvamento; datas de hoje e passadas continuam disponíveis.
- **SC-004**: Nenhuma alteração na fórmula do saldo geral é incluída sem uma decisão de produto
  específica sobre a contribuição de Investimentos.
- **SC-005**: Um usuário não consegue consultar ou alterar transações nem categorias privadas de
  outra conta.
- **SC-006**: Todas as transações históricas de Despesa com categoria Investimento são convertidas
  para Investimento; todos os demais dados permanecem iguais, exceto vínculos de cartão, que são
  removidos.

## Assumptions

- A lista atual de categorias já contém ou poderá conter categorias de finalidade Investimento;
  categorias globais são administradas pelo responsável do sistema e categorias privadas pelo
  usuário proprietário.
- A restrição de data futura compara a data do lançamento com a data civil atual no fuso horário
  local configurado para o processo da API.
- Cartões, faturas, status de pagamento de fatura e arquivamento de cartões não mudam nesta
  funcionalidade, além de impedir cartão em transações que não sejam Despesa.
- Como o efeito de Investimento no saldo foi deixado para depois, esta funcionalidade não altera
  nenhuma fórmula financeira ou relatório.
- Transações históricas de Despesa com categoria Investimento são convertidas em Investimento na
  aplicação da mudança; cartões vinculados são removidos, e os demais dados do lançamento são
  preservados.
