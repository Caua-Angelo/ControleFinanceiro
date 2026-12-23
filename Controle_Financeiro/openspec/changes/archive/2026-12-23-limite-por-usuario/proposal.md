# Proposal

## Why

Só login, cadastro e recuperação de senha têm limite de tentativas. Quem tem uma conta pode chamar as outras rotas sem parar, fora do site, e encher o banco de lixo ou deixar a API lenta para todo mundo. O banco é compartilhado por todas as contas e o plano grátis do Supabase tem cota de 500 MB.

## What Changes

- **Limite de velocidade por conta**, em todas as rotas com login: 200 requisições por minuto, das quais no máximo 60 gravações (criar, editar, excluir, pagar ou reabrir parcela).
- **Limite de quantidade por conta**, que é o que impede encher o banco aos poucos: 10.000 transações, 500 compras parceladas, 200 categorias e 30 cartões.
- Acima da velocidade, a API responde 429 e a tela mostra "Muitas ações em pouco tempo. Aguarde um minuto e tente de novo.".
- Acima da quantidade, a API responde 409 e a tela diz qual limite foi atingido. Ver, editar e excluir continuam funcionando.
- Uma conta que atinge o limite não atrapalha as outras.
- Criar uma transação deixa de carregar do banco todas as transações da conta e da categoria, o que hoje fica mais pesado a cada lançamento.

## Capabilities

### New Capabilities

- `limites-uso`: velocidade e quantidade máximas por conta nas rotas com login.

### Modified Capabilities

Nenhuma. Os limites por IP do login, do cadastro e da recuperação de senha continuam iguais.

## Impact

- **API**: `Program.cs` (ordem do limitador), `LimitesAcesso`, os serviços que criam registros, os repositórios e `UsuarioRepository`. Sem migration e sem pacote novo.
- **Site**: mensagens de erro em `Categoria`, `GestaoTransacoes`, `ModalNovaTransacao` e na tela inicial, que hoje escondem a mensagem da API.
- **Render**: nenhuma variável obrigatória. Todos os números podem ser mudados por variável.

## Fora do escopo

- Impedir contas criadas em série, assunto da change `confirmacao-email`.
- Ataque de muitos computadores ao mesmo tempo (DDoS).
- Limite do tamanho do corpo das requisições.
