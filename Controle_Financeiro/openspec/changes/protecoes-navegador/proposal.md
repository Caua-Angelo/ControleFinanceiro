# Proposal

## Why

O login fica salvo no navegador, e hoje nada impede que um script injetado na página o envie para fora nem que outro site abra o Octapod escondido dentro dele. A API também devolve texto técnico em alguns erros, como nomes de classes internas quando o JSON é inválido.

## What Changes

- **Site**: política de conteúdo (CSP) que só aceita scripts do próprio site e só deixa mandar dados para o site, a API e o GitHub (página de versão). Nenhum outro site pode abrir o Octapod dentro dele.
- **API**: só mostra ao usuário as mensagens que o próprio sistema escreve. Qualquer outro erro vira "Erro interno no servidor.", com o detalhe só no log.
- **API**: cabeçalhos de proteção em todas as respostas, e os endereços `localhost` deixam de ser aceitos em produção.

## Capabilities

### New Capabilities

- `protecoes-navegador`: política de conteúdo, cabeçalhos, sites que podem chamar a API e mensagens de erro.

### Modified Capabilities

Nenhuma.

## Impact

- **API**: `Program.cs`, `ExceptionMiddleware`, `ProtecoesHttp` e os erros lançados pelos serviços. Rotas, códigos e mensagens das regras do sistema continuam iguais.
- **Site**: `vercel.json`, `vite.config.ts` e `ferramentas/politicaDeConteudo.ts`.
- Sem migration e sem variável nova.
