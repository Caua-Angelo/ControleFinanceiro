# Tasks

## 1. API

- [x] 1.1 Criar a tabela de pagamentos, com RLS ligado, e o limite opcional no cartão, com o script `PagamentoDeFatura.sql` e a migration. Verificação: novo `Integration/Migrations/PagamentoDeFaturaMigrationTests.cs`.
- [x] 1.2 Aceitar o limite ao criar e editar o cartão. Verificação: `CartaoTests.cs` e `CartaoControllerTests.cs`.
- [x] 1.3 Criar as rotas de listar, registrar e excluir pagamento, com o teto por conta. Verificação: novo `Integration/Controllers/PagamentoFaturaControllerTests.cs`, com acesso de outra conta, e `ExcluirContaTests`.

## 2. Site

- [x] 2.1 Calcular o que falta de cada fatura e o limite usado. Verificação: `Utils/fatura.test.ts` e novo `Utils/limiteDoCartao.test.ts`.
- [x] 2.2 Criar "Paguei a fatura", a lista de pagamentos e a situação da fatura. Verificação: `Components/CardFatura.test.tsx` e novo `Components/ModalPagarFatura.test.tsx`.
- [x] 2.3 Mostrar a barra do limite e pôr o campo no cadastro do cartão. Verificação: `Components/CardFatura.test.tsx` e `Pages/Cartao.test.tsx`.
- [x] 2.4 Mostrar a fatura paga no calendário e no carnê. Verificação: `Components/CalendarioMes.test.tsx` e `Components/ComprasParceladas.test.tsx`.
- [x] 2.5 Atualizar a política de privacidade e o README. Verificação: `Pages/PrivacidadePage.test.tsx` e `ferramentas/readme.test.ts`.

## 3. Conferência

- [x] 3.1 Rodar os testes da API e do site, lint, build e Lighthouse. Como complemento, passar o WAVE em Cartões, Gerenciar cartões e Visão geral, nos modos claro e escuro.
- [x] 3.2 Confirmar que o Cauã rodou o script antes do merge.
