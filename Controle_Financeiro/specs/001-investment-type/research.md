# Research: Investimento como terceiro tipo de transação

## Decisões

### Usar o enum inteiro existente e reservar `3` para Investimento

- **Decisão**: Adicionar `Investimento = 3` a `TipoTransacao`, preservando `Receita = 1` e `Despesa = 2`. A categoria já usa `FinalidadeCategoria.Investimento = 3`.
- **Racional**: O EF Core já persiste `Transacao.Tipo` como integer. Não é necessário alterar a estrutura da coluna; os DTOs já expõem o enum e a UI já filtra categorias de finalidade Investimento.
- **Alternativas consideradas**: Criar tabela/entidade de tipo ou alterar valores existentes do enum. Ambas aumentariam o escopo e poderiam quebrar a compatibilidade do contrato armazenado.

### Reforçar todas as regras no domínio e manter controles equivalentes na UI

- **Decisão**: O domínio deve exigir finalidade da categoria correspondente ao tipo, permitir cartão apenas em Despesa, aceitar os três tipos para menores de idade e rejeitar `Data > DateOnly.FromDateTime(DateTime.Today)`. A interface deve refletir as regras e continuar enviando o contrato atual.
- **Racional**: `Transacao.ValidateDomain` já valida enum, categoria parcialmente e idade; hoje usa data civil `DateOnly` e relógio local do processo para idade. A API recebe `DateOnly`; datas financeiras não têm horário nem fuso por usuário no modelo atual. Validação somente na interface não protege chamadas diretas à API.
- **Alternativas consideradas**: Usar UTC ou introduzir abstração de relógio/fuso agora. UTC pode deslocar o dia civil e uma infraestrutura de timezone não existe no projeto; registrar essa convenção local mantém coerência com o domínio atual. Nenhuma regra de fuso por usuário é adicionada.

### Converter os dados históricos por finalidade e limpar somente o vínculo do cartão

- **Decisão**: Criar migration de dados no schema `public` que selecione `Transacao` com `Tipo = 2` e categoria associada com `Finalidade = 3`, atualize o tipo para `3` e defina `CartaoId = NULL`. Não alterar descrição, valor, data, categoria, proprietário ou compras parceladas.
- **Racional**: É exatamente a transformação autorizada pela spec. `CartaoId` é nullable e sua FK é restrita. O predicado via relação com categoria evita depender de IDs ou seeds não encontrados no repositório e permite zero linhas afetadas.
- **Alternativas consideradas**: Converter por IDs de categoria fixos (não há seed confiável), apagar cartões (fora do escopo), ou alterar linhas de compra parcelada (entidade separada não incluída na regra aprovada).
- **Rollback**: A reversão automática após a aplicação não consegue distinguir linhas convertidas de investimentos novos. O plano de implementação deve documentar rollback por backup/roll-forward e evitar reclassificar investimentos novos cegamente. Não há nova coluna de rastreamento prevista para esta feature.

### Preservar a lógica atual de resumos e saldo

- **Decisão**: Não mudar fórmulas, filtros, totais ou sinais dos relatórios nesta feature. Conferir as agregações existentes após a conversão histórica e manter a classificação que já ocorre pela finalidade de categoria.
- **Racional**: A spec deixa explicitamente a decisão sobre o efeito de investimento no saldo para outra feature. Atualmente os resumos da aplicação já isolam categorias de finalidade Investimento e subtraem o total de investimentos do saldo calculado; a conversão histórica por categoria deve manter a semântica numérica existente.
- **Alternativas consideradas**: Redefinir investimentos como neutros/positivos no saldo ou reescrever relatórios para classificar exclusivamente por tipo. Isso decidiria uma regra financeira que a spec reserva para o futuro.

### Manter a API de transações existente

- **Decisão**: Reutilizar `POST`, `PUT`, `GET /api/transacoes` e `GET /api/transacoes/{id}` com o campo `tipo` numérico; `3` passa a representar Investimento. Não criar endpoint novo.
- **Racional**: DTOs já carregam `TipoTransacao`; criação/edição já usam serviço e entidade existentes; respostas incluem tipo e finalidade da categoria.
- **Alternativas consideradas**: Novo endpoint, string de tipo ou alteração incompatível no formato do DTO; não são necessários para incluir o terceiro valor.

## Findings do repositório

- `Back-End/ControleFinanceiro.Domain/Enums/TipoTransacao.cs` contém Receita=1 e Despesa=2; `FinalidadeCategoria.cs` já tem Investimento=3.
- `Back-End/ControleFinanceiro.Data/Context/ConfigurationTransacao.cs` converte Tipo para integer; `Valor` usa `decimal(18,2)`.
- Transação e DTOs usam `DateOnly`; `Transacao.cs` usa `DateTime.Today` para determinar idade. A data futura ainda não é rejeitada.
- A entidade permite atualmente finalidade Investimento dentro de Despesa e a regra de menor de idade hoje impede Receita. Não há regra de associação de cartão baseada no tipo no domínio.
- A UI `Front-End/Controle_Financeiro/src/Pages/Transacao.tsx` já reconhece finalidade 3, mas apresenta cartão para investimento; os tipos e payloads devem ser alinhados à regra aprovada.
- `MappingProfile.cs`, `TotalPorPessoaDTO.cs` e `Pages/index.tsx` calculam totais de investimento pela finalidade da categoria e subtraem investimentos do saldo. Esses comportamentos estão fora da mudança.
- Os testes existentes são xUnit no backend. `TransacaoTests.cs` contém um caso que atualmente espera que categoria investimento seja válida em Despesa, o qual deve ser substituído pela regra da spec durante implementação.
- Migrações existentes ficam em `Back-End/ControleFinanceiro.Data/Migrations`; o snapshot mostra `Tipo` como integer e `CartaoId` nullable.

## Gaps e limites

- O repositório não contém dados reais nem uma lista confiável de IDs de categorias de investimento; a migration deve localizar as linhas pela relação e finalidade.
- A data local é a do processo servidor; o produto não tem configuração de fuso por usuário. Esta feature não adiciona tal configuração.
- A semântica de rollback de uma transformação histórica não pode ser inferida depois da inclusão de novos investimentos; preservar dados é prioritário e exige procedimento operacional documentado.
