# Valores com ponto de milhar e tela de entrada

## Why

Ao criar ou editar uma transação, "1.200" é gravado como R$ 1,20, sem aviso, e "1.200,50" é recusado. O mesmo acontece ao editar uma recorrência. No login, qualquer falha aparece como "Credenciais inválidas", mesmo com a API fora do ar.

Em 27/12/2026 o Cauã pediu para corrigir os pontos em que o Octapod foge do padrão de outros sites.

## What Changes

- **Valor:** "1.200", "1.200,50", "1200,50" e "1200.50" são lidos certo em todos os campos de valor, com a mesma leitura que os limites e as metas já usam.
- **Login:** "Credenciais inválidas" só quando o e-mail ou a senha estão errados. Com a API fora do ar, a tela diz que o site não respondeu e pede para tentar de novo.
- **Mostrar a senha:** um botão com o olhinho em todos os campos de senha: login, cadastro, nova senha e Perfil.
- **Gerenciador de senhas:** os campos do login e do cadastro dizem ao navegador o que são, para ele preencher e salvar a senha.

Fora desta proposta: corrigir valores já gravados errados. O app não tem como saber quais são.

## Capabilities

### Modified Capabilities

- `lancamentos`: leitura do valor digitado.
- `lancamentos-recorrentes`: leitura do valor ao editar.
- `conta-usuario`: mensagens do login e campos de senha.

## Impact

- **Site:** cadastro e edição de transação, edição de recorrência, login, cadastro, nova senha e Perfil.
- **API, banco e pacotes:** nada muda.
