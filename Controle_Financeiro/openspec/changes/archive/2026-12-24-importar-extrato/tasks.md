# Tasks

## 1. Banco e API

- [x] 1.1 Criar `IdentificadorImportacao` em `Transacao`, com índice único por usuário, migration e script do Supabase. Verificação: testes de migration no Postgres e comparação do script com o esquema do EF.
- [x] 1.2 Criar `POST /api/transacoes/importar`. Verificação: testes xUnit de serviço e de integração (tudo ou nada, repetidas, limite de 500, limite da conta, categoria e cartão de outra conta, sem login).

## 2. Leitura dos arquivos

- [x] 2.1 Ler OFX. Verificação: `Utils/lerOfx.test.ts` (conta, cartão, versões 1 e 2, acentos, arquivo quebrado).
- [x] 2.2 Ler CSV. Verificação: `Utils/lerCsv.test.ts` (vírgula e ponto e vírgula, aspas, datas e valores brasileiros, cabeçalho depois do texto, colunas desconhecidas).
- [x] 2.3 Preparar as linhas: descrição, tipo, categoria sugerida, identificador e avisos. Verificação: `Utils/linhasDoExtrato.test.ts`.

## 3. Tela

- [x] 3.1 Criar o `ModalImportar`. Verificação: `Components/ModalImportar.test.tsx` (escolher arquivo, conferir, categoria em lote, avisos, erro, toque duplo).
- [x] 3.2 Colocar o botão "Importar extrato" na aba Transações. Verificação: `Components/GestaoTransacoes.test.tsx` (abre a janela e a lista é atualizada depois).

## 4. Conferência geral

- [x] 4.1 Rodar os testes do back, `npm test`, `npm run lint` e `npm run build`, sem erros. Como complemento, importar um OFX e um CSV no build de produção, em 390px e 1440px, e repetir o mesmo arquivo.
