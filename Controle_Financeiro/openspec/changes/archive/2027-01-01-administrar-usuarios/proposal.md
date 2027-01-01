# Proposal

## Why

Hoje, para ver quem usa o Octapod ou ajudar alguém que não recebeu um e-mail, o Cauã precisa mexer direto no banco. Ele pediu em 01/01/2027 um modo de administrar os outros usuários e gostou de uma página dentro do site, em duas etapas. Esta é a primeira: ver e ajudar.

## What Changes

- Página nova `/usuarios`, só para a conta do dono, com a lista das contas: nome, e-mail, data de cadastro, se o e-mail foi confirmado, se entra por senha ou Google e quantos lançamentos tem.
- Busca por nome ou e-mail.
- Em cada conta, menu para reenviar a confirmação de e-mail e para enviar o link de nova senha. Antes de enviar, o site mostra para quem o link vai.
- "Usuários" no menu da conta, antes de "Versão", só para o dono.
- A Política de privacidade passa a dizer o que quem cuida do site vê.

## Capabilities

### New Capabilities

- `administrar-usuarios`: lista das contas e envio dos links, só para o dono.

### Modified Capabilities

- `identidade-visual`: "Usuários" no menu da conta.
- `pagina-versao`: "Versão" fica depois de "Usuários".
- `privacidade`: o que o dono vê das contas.

## Impact

- **Back-End**: `GET /api/admin/usuarios` e duas rotas de envio, com a trava de `Admin:Email` que `/versao` já usa, agora num lugar só.
- **Front-End**: `Pages/UsuariosPage.tsx`, serviço, rota e menu. Nenhum pacote novo.
- **Banco**: nada muda, e não há script para rodar.
- **Configuração**: nada novo.

## Fora do escopo

- Desconectar, bloquear e excluir contas, e o último acesso: ficam para a segunda etapa.
- Ver valores ou lançamentos dos outros, entrar na conta deles ou definir a senha deles.
