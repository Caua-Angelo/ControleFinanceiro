# Proposal

## Why

Uma auditoria de segurança do login e das contas, feita em 01/01/2027, confirmou quatro pontos a reforçar. O Cauã pediu para corrigir os quatro antes de continuar a auditoria.

## What Changes

- Trocar ou redefinir a senha também cancela um pedido de troca de e-mail que ainda não foi concluído.
- **Muda uma regra de hoje:** na primeira vez que a pessoa entra pelo Google numa conta que tinha senha, a senha antiga deixa de valer e os outros logins caem. Ela pode criar outra em "Criar senha", no Perfil. Quem já ligou o Google não percebe nada.
- Cada conta recebe no máximo 5 e-mails de confirmação por dia, e cada IP gera no máximo 20 por dia. O teto geral de 200 continua.
- A API recusa pedidos maiores que 1 MB e só lê o conteúdo para o log quando acontece um erro.

## Capabilities

### New Capabilities

- `protecao-da-api`: tamanho máximo dos pedidos e leitura do conteúdo para o log.

### Modified Capabilities

- `conta-usuario`: cancelamento do pedido de troca de e-mail, limites diários da confirmação e senha ao ligar o Google.

## Impact

- **Back-End**: `UsuarioService`, `RecuperacaoSenhaService`, `AuthService`, `ConfirmacaoEmailService`, `Usuario`, `LimitesAcesso`, `ExceptionMiddleware` e `Program.cs`.
- **Front-End**: nada muda. As telas já mostram as mensagens da API.
- **Banco**: nada muda, e não há script para rodar.
- **Configuração**: nada obrigatório. Os limites novos têm valor padrão e podem mudar pelo ambiente.

## Fora do escopo

- O resto da API e o site.
