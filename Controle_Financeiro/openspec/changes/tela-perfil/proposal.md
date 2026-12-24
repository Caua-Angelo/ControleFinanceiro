# Proposal

## Why

O app não tem onde trocar o nome nem o e-mail da conta. Hoje, para trocar o e-mail, é preciso rodar SQL no Supabase. Além disso, a rota da API que altera o nome responde que deu certo, mas não grava nada no banco.

## What Changes

- Nova tela "Perfil", aberta pelo menu, com duas partes: dados pessoais e e-mail.
- **Dados pessoais:** trocar o nome e a data de nascimento. A rota da API passa a gravar de verdade.
- **E-mail:** a pessoa digita o e-mail novo e a senha atual, e recebe um link no e-mail novo. A troca só acontece quando ela clica no link. Até lá, a conta continua no e-mail antigo.
- Depois da troca, as sessões abertas são encerradas e o e-mail antigo recebe um aviso.
- **Banco:** uma coluna nova. O script precisa ser rodado no Supabase antes do merge.

## Capabilities

### New Capabilities

- `perfil`: ver e alterar os dados da própria conta, inclusive o e-mail.

### Modified Capabilities

- `identidade-visual`: o menu ganha o destino "Perfil".

## Impact

- **Back-End**: `UsuarioService`, `ConfirmacaoEmailService`, uma rota nova (`POST /api/usuarios/me/email`) e dois e-mails novos.
- **Front-End**: página nova `Perfil.tsx`, menu e tela de confirmação do e-mail.
- **Banco**: coluna `NovoEmail` na tabela dos links de confirmação. Só adiciona, não altera dados.
- **Render**: quem usa a página /versao e trocar o e-mail precisa atualizar a variável `Admin__Email`.
- **Pacotes**: nenhum.
- **Testes**: xUnit no back-end e Vitest no front-end, em cada tarefa.
