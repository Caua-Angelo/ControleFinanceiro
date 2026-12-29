# Backup automático do banco

## Why

O plano grátis do Supabase não deixa baixar backups. A cópia mais recente que se conhece é de 20/12/2026, feita à mão. Se o banco se perder, ou se algo for apagado por engano, tudo que foi lançado depois dela some.

Em 26/12/2026 o Cauã pediu um backup automático e escolheu guardar as cópias em um repositório privado no GitHub.

## What Changes

- **Cópia todo dia de madrugada,** com o computador desligado ou não. Também dá para pedir uma na hora, por um botão no GitHub.
- **Horários de reserva:** 7h41, 12h17 e 18h47. Eles só copiam se o dia ainda não tiver uma cópia; se já tiver, terminam em segundos. Em 27/12/2026 o GitHub não iniciou a rotina das 3h23 e não avisou.
- **Criptografada** antes de ser guardada. Sem a frase secreta, o arquivo não abre.
- **Testada toda vez:** a cópia é aberta e restaurada em um banco temporário, que confere todas as tabelas. Se algo falhar, o GitHub manda um e-mail.
- **Guarda as 30 últimas cópias diárias e uma por mês nos últimos 12 meses.** As antigas só são apagadas depois que uma nova passa no teste.
- **Usuário do banco só para leitura:** se a senha dele vazar, ninguém consegue alterar nem apagar nada.
- **Passo a passo para restaurar,** guardado junto com as cópias.

O site e a API não mudam. O custo previsto é zero, dentro do que o GitHub dá de graça.

## O que depende do Cauã

1. Rodar um script no Supabase, que cria o usuário de leitura, com uma senha escolhida por ele.
2. Colar no GitHub, em dois campos secretos, o endereço do banco e uma frase secreta. Nenhum dos dois passa pelo chat.
3. Guardar a frase secreta em um lugar seguro fora do GitHub. **Se ela se perder, as cópias não abrem.**

## Capabilities

### New Capabilities

- `backup-do-banco`: cópia diária, criptografada e testada do banco de produção.

### Modified Capabilities

Nenhuma.

## Impact

- **GitHub:** um repositório privado novo, `octapod-backup`, na conta do Cauã. O repositório do Octapod é público e não recebe nenhuma cópia.
- **Banco:** um usuário novo, só de leitura. Nenhuma tabela muda.
