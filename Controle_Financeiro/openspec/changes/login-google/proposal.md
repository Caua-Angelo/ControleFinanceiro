# Proposal

## Why

Hoje só dá para entrar no Octapod com e-mail e senha, e quem cria a conta ainda precisa abrir um link no e-mail. O Cauã quer que a pessoa possa entrar com a conta do Google, sem criar senha nem esperar e-mail.

## What Changes

- As telas de entrar e de criar conta ganham o botão **Continuar com o Google**. O login com e-mail e senha continua igual.
- **Quem ainda não tem conta**: a conta é criada com o nome e o e-mail do Google, já confirmada e sem senha.
- **Quem já tem conta com o mesmo e-mail**: entra na conta que já existe, com todos os dados. A senha de antes deixa de valer (regra mudada pela change `contas-mais-protegidas`).
- "Manter conectado por 30 dias" vale também para o Google.
- Conta criada pelo Google não tem senha. Para trocar o e-mail ou excluir a conta, que pedem a senha, o Perfil oferece **Criar senha**, que manda o link que já existe hoje.
- O botão só aparece quando o Google está configurado.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `conta-usuario`: entrar e criar a conta pelo Google.
- `perfil`: criar a primeira senha.
- `privacidade`: o Google entra na lista de empresas.

## Impact

- **Banco**: coluna nova `GoogleId` em `Usuario`, única e vazia nas contas atuais, e `HashSenha` passa a aceitar vazio. O script do Supabase roda antes do merge.
- **Back-End**: rota `POST /api/auth/google`, que troca o código do Google pela identidade da pessoa. Nenhum pacote novo.
- **Front-End**: botão, tela de volta `/entrar-google` e ajustes no Perfil. Nenhum script do Google entra no site.
- **Configuração**: um cadastro gratuito no Google Cloud, feito pelo Cauã; a chave secreta fica só no Render.
- **Privacidade e README** atualizados.

## Fora do escopo

- Desconectar o Google pelo Perfil.
- Entrar com outras contas, como Apple ou Microsoft.
- Ler Gmail, agenda, contatos ou foto: o Octapod pede só nome e e-mail.
