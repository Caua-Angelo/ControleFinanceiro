# Proposal

## Why

A página Usuários já mostra as contas e envia os links. Falta agir quando há um problema: hoje, desconectar, bloquear ou excluir uma conta só dá para fazer direto no banco. O Cauã pediu esta segunda etapa em 01/01/2027.

## What Changes

- No menu de cada conta: desconectar de todos os aparelhos, bloquear ou desbloquear e excluir.
- Conta bloqueada sai de todos os aparelhos e não entra, nem por senha nem pelo Google, até ser desbloqueada. Os dados ficam guardados.
- Excluir pede o e-mail da conta digitado e a senha do dono. Apaga tudo que é da conta, como no "Excluir conta" do Perfil.
- A lista ganha o último acesso de cada conta.
- A conta do dono fica fora de todas as ações.
- A Política de privacidade passa a falar do último acesso e dessas ações.

## Capabilities

### Modified Capabilities

- `administrar-usuarios`: último acesso e as novas ações.
- `conta-usuario`: login recusado em conta bloqueada.
- `lembrete-de-vencimento`: conta bloqueada não recebe lembrete.
- `privacidade`: último acesso e o que quem cuida do site pode fazer.

## Impact

- **Banco**: duas colunas novas em `Usuario`, `BloqueadoEm` e `UltimoAcesso`. O script precisa rodar no Supabase ANTES do merge.
- **Back-End**: quatro rotas em `api/admin/usuarios`, login, conferência da sessão e lembrete.
- **Front-End**: página Usuários, janelas de confirmação e Política de privacidade. Nenhum pacote novo.

## Fora do escopo

- Avisar a pessoa por e-mail quando a conta é bloqueada ou excluída, e guardar o motivo.
- Impedir que o e-mail de uma conta excluída se cadastre de novo. Para isso, serve o bloqueio.
