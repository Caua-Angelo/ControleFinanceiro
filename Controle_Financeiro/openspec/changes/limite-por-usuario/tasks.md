# Tasks

Caminhos do back a partir de `Back-End/ControleFinanceiro.Test` e do front a partir de `Front-End/Controle_Financeiro`.

## 1. Velocidade

- [x] 1.1 Mover `UseRateLimiter` para depois de `UseAuthentication` e adicionar o limitador global por conta, com 200 requisições e 60 gravações por minuto. Verificação: `Integration/Controllers/LimitesUsoTests.cs` (61ª gravação, 201ª requisição, leitura depois do limite de gravações, outra conta no mesmo IP, mesma conta em outro IP).
- [x] 1.2 Responder com a mensagem nova e `Retry-After`, mantendo a mensagem das rotas por IP. Verificação: `Integration/Controllers/LimitesUsoTests.cs` e `Integration/Controllers/LimitesAcessoTests.cs`.
- [x] 1.3 Conferir que todas as rotas com `[Authorize]` ficam sob o limitador. Verificação: `Integration/Controllers/LimitesUsoTests.cs` percorre os endpoints e falha se algum desligar o limite.

## 2. Quantidade

- [x] 2.1 Criar `LimitesUsoOpcoes`, lida da configuração, com os valores da spec como padrão. Verificação: `Unit/Services/LimitesUsoOpcoesTests.cs`.
- [x] 2.2 Contar por conta nos repositórios e recusar a criação acima do limite em transações, compras parceladas, categorias e cartões. Verificação: `Integration/Controllers/LimitesUsoTests.cs` com limites baixos (recusa, exclusão libera espaço, edição funciona, categoria global não conta, outra conta não é afetada).

## 3. Consulta do usuário

- [x] 3.1 Tirar o `Include` das transações nas buscas de usuário e de categoria. Verificação: `Integration/Repositories/UsuarioRepositoryTests.cs` (usuário vem sem transações) e os testes de exclusão em `Integration/Controllers/UsuarioControllerTests.cs` e `Integration/Controllers/CategoriaControllerTests.cs`.

## 4. Site

- [x] 4.1 Mostrar a mensagem da API em `Categoria` ao criar e editar. Verificação: `src/Pages/Categoria.test.tsx`.
- [x] 4.2 Mostrar a mensagem da API em `GestaoTransacoes` e `ModalNovaTransacao`. Verificação: `src/Components/GestaoTransacoes.test.tsx` e `src/Components/ModalNovaTransacao.test.tsx`.
- [x] 4.3 Mostrar a mensagem da API ao carregar a tela inicial, uma vez só quando as três consultas forem recusadas. Verificação: `src/Pages/index.test.tsx`.

## 5. Conferência geral

- [x] 5.1 Descrever os limites e as variáveis no README.
- [x] 5.2 Medir em um Postgres local o tamanho de uma conta no limite máximo e corrigir a estimativa do `design.md`.
- [x] 5.3 Rodar os testes do back e do front, lint, build e `openspec validate limite-por-usuario --strict`.

## Workflow follow-up

- Antes do merge, conferir no Supabase que nenhuma conta passa dos limites de quantidade.
- Depois do deploy, conferir o uso normal e o 429 em produção, e arquivar a change.
