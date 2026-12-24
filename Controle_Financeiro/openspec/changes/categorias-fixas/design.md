# Design

## Context

- A tabela `Categoria` já aceita linhas sem dono, as "básicas". Todas as contas as veem e nenhuma altera.
- Quatro tabelas apontam para uma categoria: `Transacao`, `CompraParcelada`, `Recorrencia` e `Orcamento`.
- `Orcamento` aceita um limite por conta e categoria. Excluir uma categoria exclui o limite dela.
- Em 24/12/2026 havia 17 categorias em produção: 10 básicas e 7 criadas por contas. Nenhuma tinha recorrente nem limite. A consulta está em `consulta-categorias.sql`.

## Goals / Non-Goals

**Goals:**
- Lançar sem precisar criar categoria antes.
- Não perder nenhum lançamento nem limite na troca.

**Non-Goals:**
- Subcategorias, ícones ou cores por categoria.
- Esconder categorias que a pessoa não usa.
- Adivinhar a categoria pela descrição do lançamento.

## Decisions

1. **Usar as categorias básicas que já existem no modelo.** A tabela e as telas de lançamento continuam iguais. Uma lista escrita no código exigiria mudar as quatro tabelas.
2. **Cadastrar a lista pela migration.** Se já houver uma básica com o mesmo nome e finalidade, ela é aproveitada. Mudar a lista no futuro pede uma nova migration.
3. **Remover `POST`, `PUT` e `DELETE` de `/api/categorias`.** Esconder só na tela deixaria a API aberta. As consultas continuam.
4. **Remover a tela Categorias.** Sem criar nem editar, ela só repetiria a lista que já aparece ao lançar.
5. **Passagem das antigas em três passos**, sempre dentro da mesma finalidade:
   1. nome igual ao de uma fixa, sem diferenciar maiúsculas e acentos;
   2. tabela "antiga → nova", preenchida com os nomes reais e aprovada pelo Cauã;
   3. o que sobrar vai para "Outros", "Outras receitas" ou "Outros investimentos".
6. **Limites do orçamento são somados** quando duas categorias antigas da mesma conta viram a mesma fixa. Manter só um deles faria o orçamento parecer estourado.
7. **Cópia de segurança no próprio banco.** A tabela `CategoriaAntiga` guarda, para cada item alterado, o nome da categoria anterior, e também os limites originais. Ela fica com RLS ligado e a API não a usa.
8. **O script pode rodar mais de uma vez.** Entre o script e a publicação, a API antiga ainda aceita criar categoria. Rodar de novo depois da publicação recolhe o que tiver sido criado nesse intervalo.
9. **Ordem definida pela API:** alfabética em português, com as três categorias "Outros" no fim do seu tipo.

## Risks / Trade-offs

- [Uma categoria muito específica perde o nome próprio] → a descrição do lançamento continua igual, e a cópia guarda o nome antigo.
- [Categorias de outras contas podem não ter equivalente] → vão para "Outros"; a consulta mostra os nomes antes, para entrarem na tabela.
- [O script altera dados reais] → roda numa transação só: se algo falhar, nada muda. Antes, ele é testado num Postgres local com dados montados.
- [Uma lista fixa nunca cobre tudo] → cada tipo tem um "Outros", e a lista pode crescer por migration.

## Migration Plan

1. O Cauã roda a consulta e envia o resultado. A tabela "antiga → nova" é preenchida e aprovada antes do código.
2. O Cauã roda o script no Supabase. A API atual já funciona com categorias básicas.
3. Merge e publicação.
4. O Cauã roda o script de novo e a conferência, que deve mostrar zero categorias com dono.
5. Para voltar atrás, publica-se a versão anterior. As categorias antigas podem ser refeitas a partir de `CategoriaAntiga`.

## Tabela "antiga → nova"

Aprovada pelo Cauã em 24/12/2026.

| Tipo | Antiga | Transações | Parceladas | Nova |
|---|---|---|---|---|
| Despesa | Alimentação | 22 | 0 | Restaurantes e delivery |
| Despesa | Contas | 1 | 0 | Contas da casa |
| Despesa | Dívidas | 0 | 0 | Empréstimos e dívidas |
| Despesa | Família | 0 | 0 | Família e filhos |
| Despesa | Investimento | 2 | 0 | Outros |
| Despesa | Outros | 64 | 8 | Outros |
| Despesa | Periféricos | 14 | 2 | Casa e eletrônicos |
| Despesa | Roupas | 4 | 4 | Roupas e acessórios |
| Despesa | Saúde | 8 | 1 | Saúde |
| Despesa | Transporte | 7 | 0 | Transporte |
| Receita | Dividendos | 4 | 0 | Rendimentos |
| Receita | Hora extra | 0 | 0 | Freelance e extras |
| Receita | Salário | 11 | 0 | Salário |
| Investimento | Ações | 1 | 0 | Ações e fundos |
| Investimento | Estudo | 1 | 0 | Outros investimentos |
| Investimento | Livros | 1 | 0 | Outros investimentos |
| Investimento | Reserva de emergência | 1 | 0 | Reserva de emergência |

"Investimento" (despesa), "Estudo" e "Livros" ficam no tipo em que estão hoje, porque trocar o tipo mudaria os totais dos meses.
