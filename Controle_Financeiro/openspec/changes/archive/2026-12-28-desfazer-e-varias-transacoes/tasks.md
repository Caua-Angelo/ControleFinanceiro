# Tasks

## 1. API

- [x] 1.1 Criar a exclusão em lote, só das transações da conta, tudo ou nada. Verificação: testes de `TransacaoService` e do controller, com transação de outra conta no meio.
- [x] 1.2 Criar a troca de categoria em lote, que recusa categoria de outro tipo. Verificação: os mesmos arquivos de teste.

## 2. Site

- [x] 2.1 Criar o aviso com botão. Verificação: novo `Components/AvisoDesfazer.test.tsx`.
- [x] 2.2 Esconder a transação na hora, enviar a exclusão no fim do prazo e desfazer. Verificação: `Utils/exclusaoComDesfazer.test.tsx` e `Components/GestaoTransacoes.test.tsx`.
- [x] 2.3 Criar a seleção, com excluir e trocar categoria. Verificação: `Components/GestaoTransacoes.test.tsx`.

## 3. Conferência

- [x] 3.1 Atualizar o README. Verificação: `ferramentas/readme.test.ts`.
- [x] 3.2 Rodar os testes da API e do site, lint, build e Lighthouse. Como complemento, passar o WAVE em Transações, com e sem seleção, nos modos claro e escuro.
