# Tasks

Caminhos a partir de `Back-End/`.

## 1. Banco em produção

- [ ] 1.1 O Cauã roda o script no Supabase e confere as 13 tabelas protegidas. Verificação: resultado da consulta no fim do script.
- [ ] 1.2 Conferir no site a Visão geral, Transações e Cartões depois do script.

## 2. Código

- [ ] 2.1 Criar a migration `TabelasProtegidas` com o mesmo SQL do script. Verificação: novo `ControleFinanceiro.Test/Integration/Migrations/TabelasProtegidasMigrationTests.cs`, que confere todas as tabelas de `public` protegidas depois de todas as migrations, a leitura e a gravação pela API, um papel sem posse vendo 0 linhas, o script rodado duas vezes e a parada com outro dono.

## 3. Conferência geral

- [ ] 3.1 CI verde, com os testes no Postgres.
