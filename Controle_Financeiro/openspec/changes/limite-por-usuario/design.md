# Design

## Context

- `LimitesAcesso` só tem políticas por IP, aplicadas com `[EnableRateLimiting]` em quatro rotas de `/api/auth`.
- `UseRateLimiter` roda antes de `UseAuthentication`, então o limitador ainda não sabe quem é o usuário.
- As contagens ficam na memória. O Render grátis desliga a API depois de 15 minutos sem tráfego e pode reiniciá-la a qualquer momento, o que zera tudo.
- Uma compra parcelada grava até 61 linhas (a compra e até 60 parcelas) com uma requisição só.
- Cadastrar um lançamento na aba Transações faz até 9 requisições: 3 ao abrir o formulário, 1 gravação e 5 para atualizar a tela.

## Goals / Non-Goals

**Goals:**
- Uma conta não consegue encher o banco, nem rápido nem devagar.
- O uso normal, mesmo lançando muita coisa seguida, nunca encosta nos limites.
- Rota nova já nasce limitada.

**Non-Goals:**
- Contagem compartilhada entre várias instâncias da API. Hoje há uma só.

## Decisions

### 1. Dois limites, porque um só não resolve
O limite por minuto segura rajadas, mas a contagem zera quando a API reinicia, e um robô paciente gravaria 60 itens por minuto o dia inteiro. O limite de quantidade é contado no banco, então não zera.
- **Alternativa descartada:** limite diário em memória. Zeraria a cada reinício do Render.

### 2. `GlobalLimiter` separado por conta
O limite geral e o de gravações são combinados com `PartitionedRateLimiter.CreateChained`, com a contagem separada pelo id do usuário no JWT. O de gravações só conta `POST`, `PUT`, `PATCH` e `DELETE`. Requisição sem login não entra nesta contagem.
- O limitador global vale para todas as rotas, inclusive as futuras, sem anotar cada controller, e roda junto com as políticas por IP que já existem.
- **Alternativa descartada:** `RequireRateLimiting` em `MapControllers()`. Poderia substituir as políticas do login e do cadastro.

### 3. `UseRateLimiter` depois de `UseAuthentication`
Sem essa troca, a conta não é conhecida. As políticas por IP continuam funcionando, porque o IP real é definido antes, em `UseForwardedHeaders`.

### 4. Conta, e não IP
Pessoas na mesma rede não dividem o limite, e trocar de rede não o zera. A mesma conta aberta em dois aparelhos divide a contagem.

### 5. Valores

| Limite | Valor | Referência |
|---|---|---|
| Requisições por minuto | 200 | cerca de 22 lançamentos por minuto pela tela |
| Gravações por minuto | 60 | uma por segundo |
| Transações | 10.000 | 27 por dia durante um ano, ou quase 3 por dia durante 10 anos |
| Compras parceladas | 500 | 4 por mês durante 10 anos |
| Categorias próprias | 200 | |
| Cartões | 30 | |

Uma conta no limite máximo soma cerca de 41 mil linhas, contando 500 compras de 60 parcelas. Medido em um Postgres 16 local com as descrições no tamanho máximo, isso ocupa cerca de 6 MB com índices.

Todos podem ser mudados por variável no Render, sem mexer no código: `LimitesUso__RequisicoesPorMinuto`, `LimitesUso__GravacoesPorMinuto`, `LimitesUso__Transacoes`, `LimitesUso__ComprasParceladas`, `LimitesUso__Categorias` e `LimitesUso__Cartoes`.

### 6. Quantidade conferida no serviço, antes de gravar
Cada `AddAsync` conta os registros da conta e lança `OperacaoInvalidaException` (409) com uma mensagem como "Você chegou ao limite de 200 categorias. Exclua alguma para criar outra.". As categorias globais não entram na conta. Editar e excluir não conferem a quantidade.

### 7. Mensagens
O limitador responde 429 com `{ mensagem }`. As rotas com política por IP mantêm "Muitas tentativas. Tente de novo em alguns minutos."; as outras usam a mensagem nova. A resposta leva o cabeçalho `Retry-After`. No site, os pontos que hoje mostram só um erro genérico passam a usar `mensagemErroApi`.

### 8. Não carregar as transações junto com o usuário
`GetByIdAsync` e `GetByEmailAsync` trazem todas as transações da conta com `Include`, a cada login e a cada lançamento. Com 10.000 transações, isso pesaria mais que o próprio limite evita. As duas consultas deixam de usar o `Include`. A busca de categoria tinha o mesmo problema, pior nas globais, que trazem as transações de todas as contas; a exclusão passa a só perguntar se existe alguma transação na categoria.

## Risks / Trade-offs

- [Dois pedidos simultâneos passam juntos pela conferência] → a conta passa do limite por poucos registros, o que não importa aqui.
- [Uma importação futura de extrato grava muitas linhas de uma vez] → deve usar uma rota própria, que grava em lote e confere a quantidade antes.
- [Requisição com JWT inválido não é contada] → ela recebe 401 e não chega às rotas.
- [Converter transação em compra parcelada são duas gravações] → se a segunda for recusada, o lançamento fica repetido. É improvável com 60 por minuto, e o risco já existe hoje quando a conexão cai.

## Migration Plan

Sem migration. Antes do merge, conferir no Supabase que nenhuma conta passa dos limites de quantidade. Depois do deploy, usar o site normalmente e conferir o 429 com uma conta de teste. Para desfazer, basta voltar o código ou aumentar os valores por variável.
