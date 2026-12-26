# Tasks

Caminhos a partir de `Back-End/`.

## 1. Banco em produção

- [x] 1.1 O Cauã roda o script no Supabase e confere as 13 tabelas protegidas. Verificação: resultado da consulta no fim do script.
- [x] 1.2 Conferir no site a Visão geral, Transações e Cartões depois do script.

## 2. Código

- [x] 2.1 Criar a migration `TabelasProtegidas` com o mesmo SQL do script. Verificação: novo `ControleFinanceiro.Test/Integration/Migrations/TabelasProtegidasMigrationTests.cs`, que confere todas as tabelas de `public` protegidas depois de todas as migrations, a leitura e a gravação pela API, um papel sem posse vendo 0 linhas, o script rodado duas vezes e a parada com outro dono.
- [x] 2.2 Rodar os testes de migration no CI, com um Postgres de teste. Verificação: o CI do PR mostra 0 testes pulados.

## 3. Conferência geral

- [x] 3.1 CI verde, com os testes no Postgres.
