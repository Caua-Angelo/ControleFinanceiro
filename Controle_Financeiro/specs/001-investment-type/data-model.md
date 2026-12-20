# Data Model: Investimento como terceiro tipo de transação

## Estado atual e mudança

Não se prevê nova entidade nem nova coluna. A mudança amplia os valores aceitos para o campo `Transacao.Tipo` e transforma um conjunto definido de linhas históricas.

## Entidades

### Transação (`public.Transacao`)

| Campo | Tipo atual | Regra relevante após a feature |
|---|---|---|
| `Id` | integer | Identificador existente, preservado. |
| `Descricao` | string | Preservada na migração histórica. |
| `Valor` | decimal(18,2) | Positivo segundo as regras atuais; precisão permanece inalterada. |
| `Tipo` | integer / `TipoTransacao` | `1=Receita`, `2=Despesa`, `3=Investimento`; migração altera `2` para `3` apenas quando a categoria relacionada tem finalidade `3`. |
| `Data` | PostgreSQL date / `DateOnly` | Deve ser hoje ou anterior; migração preserva o valor. |
| `CategoriaId` | FK para Categoria | Obrigatória; finalidade deve corresponder ao tipo. Preservada na migração. |
| `UsuarioId` | FK para Usuario | Dono inferido da identidade autenticada na criação/edição; preservado na migração. |
| `CartaoId` | FK nullable para Cartao | Permitido apenas em Despesa. Migração define `NULL` nas linhas convertidas. |

### Categoria (`public.Categoria`)

| Campo | Tipo atual | Regra relevante após a feature |
|---|---|---|
| `Id` | integer | Usado pela transação; sem alteração. |
| `Finalidade` | integer / `FinalidadeCategoria` | `1=Despesa`, `2=Receita`, `3=Investimento`; a finalidade determina a compatibilidade com `Transacao.Tipo`. |
| `UsuarioId` | integer nullable | Categoria global (`NULL`) ou privada do usuário; regras de acesso existentes permanecem. |

### Cartão (`public.Cartao`)

Cartão continua pertencendo a um usuário. Sua associação opcional a uma transação só será permitida quando `Tipo=Despesa`. A entidade e as regras de fatura/arquivamento não mudam.

## Regras de integridade e fluxo

- Cada tipo aceita exclusivamente categoria com finalidade correspondente.
- Transações de qualquer um dos três tipos aceitam data atual ou passada; rejeitam data futura segundo a data civil local do processo servidor.
- Usuários menores de 18 anos podem registrar qualquer um dos três tipos.
- Categoria privada, transação e cartão devem pertencer ao usuário autenticado quando aplicável; categoria global pode ser compartilhada.
- Valor e demais colunas da transação histórica permanecem iguais durante a conversão.
- Nenhuma coluna de tipo SQL nova é necessária: o enum continua persistido como integer.

## Transformação histórica

Predicado da migração: `Transacao.Tipo = 2` e `Transacao.CategoriaId` referencia uma linha em `Categoria` com `Categoria.Finalidade = 3`.

Transformação: `Tipo := 3`; `CartaoId := NULL`. Preservar `Id`, `Descricao`, `Valor`, `Data`, `CategoriaId` e `UsuarioId`. Linhas sem correspondência não são alteradas. Compras parceladas não são incluídas porque são outra entidade e não fazem parte da regra especificada.

O rollback não pode inferir com segurança quais linhas do tipo 3 são históricas convertidas se novos investimentos forem criados depois. O procedimento de reversão deve usar backup/roll-forward ou uma decisão explícita antes de execução; não reclassificar todos os investimentos novos como despesas.
