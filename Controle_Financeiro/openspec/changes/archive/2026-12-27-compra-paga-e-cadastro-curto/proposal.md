# Editar compra já paga e cadastro sem data de nascimento

## Why

Uma compra com alguma parcela paga não pode ser corrigida nem no nome. O cadastro obriga a informar a data de nascimento, que o Octapod só mostra no Perfil e não usa para mais nada.

São os 2 últimos dos 14 pontos que o Cauã pediu para corrigir em 27/12/2026.

## What Changes

- **Compra com parcela paga:** o nome e a categoria podem ser alterados. Valor, parcelas, data e cartão continuam travados, porque mudariam parcelas já pagas. A categoria nova vale para a compra inteira, inclusive nos meses que já passaram.
- **Cadastro:** pede só nome, e-mail e senha.
- **Perfil:** a data de nascimento vira opcional. Quem já informou continua com ela e pode apagá-la.
- **Política de privacidade:** passa a dizer que a data é opcional.

## Capabilities

### Modified Capabilities

- `compras-parceladas`: editar a compra com parcela paga.
- `conta-usuario`: cadastro sem data de nascimento.
- `perfil`: data de nascimento opcional.

## Impact

- **Banco:** um script de uma linha para o Cauã rodar no Supabase **antes** do merge. Ele deixa a data de nascimento ficar vazia e não apaga nada.
- **API:** edição da compra parcelada, cadastro e Perfil.
- **Site:** edição da compra, cadastro, Perfil e política de privacidade.
- **Pacotes:** nenhum.
