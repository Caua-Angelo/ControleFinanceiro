# Proposal

## Why

Login e cadastro aceitam tentativas sem limite, o que permite testar senhas em massa e criar contas em série. A recuperação de senha já tem limite por IP, mas a API lê o IP do lugar errado no Render e, pelo que se sabe do proxy, conta visitantes diferentes como se fossem um só.

## What Changes

- Login: no máximo 10 tentativas por IP a cada 15 minutos.
- Cadastro: no máximo 5 por IP a cada 15 minutos.
- O IP do visitante passa a vir de `CF-Connecting-IP`, o que corrige também os limites da recuperação de senha.
- A tela de login mostra "Muitas tentativas. Tente de novo em alguns minutos." em vez de "Credenciais inválidas" quando o limite é atingido.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `conta-usuario`: limite de tentativas no login e no cadastro.

## Impact

- **API**: `Program.cs`, `AuthController` e `LimitesAcesso` (antes `LimitesRecuperacaoSenha`). Sem migration e sem variável nova obrigatória.
- **Site**: `LoginPage`. O cadastro já mostra a mensagem da API.
