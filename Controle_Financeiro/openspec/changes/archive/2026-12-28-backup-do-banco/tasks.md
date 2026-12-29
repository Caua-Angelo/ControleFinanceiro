# Tasks

## 1. Banco

- [x] 1.1 Escrever o script do usuário de leitura (`Back-End/Scripts/UsuarioDeBackup.sql`). Verificação: `Back-End/ControleFinanceiro.Test/Integration/Migrations/UsuarioDeBackupTests.cs`, com leitura de tabela protegida, leitura de tabela nova e recusa ao apagar.
- [x] 1.2 O Cauã roda o script no Supabase, com a senha que ele escolher.

## 2. Repositório privado

- [x] 2.1 Criar o repositório privado `octapod-backup`.
- [x] 2.2 Escrever os scripts de copiar, conferir e limpar, e a rotina diária. Verificação: testes no próprio repositório, com cópia boa, cópia cortada, linhas faltando, frase errada e escolha das cópias a apagar.
- [x] 2.3 Escrever o passo a passo para restaurar no Windows.
- [x] 2.4 O Cauã cola o endereço do banco e a frase nos campos secretos.
- [x] 2.5 Criar os horários de reserva e pular o dia que já tem cópia. Verificação: `testes/testar.sh`, no próprio repositório, com cópia de hoje, só de ontem, nenhuma e a virada do dia em Fortaleza.

## 3. Conferência geral

- [x] 3.1 Rodar à mão a primeira cópia de produção e ver a conferência passar.
- [x] 3.2 Provocar uma falha e confirmar com o Cauã que o e-mail chegou.
- [x] 3.3 O Cauã abre uma cópia no computador dele com a frase, para provar que ela foi guardada certa.
- [x] 3.4 Ver a primeira cópia feita pelo horário (28/12/2026, às 13h57).
