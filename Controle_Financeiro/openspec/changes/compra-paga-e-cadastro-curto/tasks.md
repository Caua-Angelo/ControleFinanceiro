# Tasks

## 1. API

- [ ] 1.1 Permitir mudar o nome e a categoria de uma compra com parcela paga, sem tocar nas parcelas. Verificação: testes de `CompraParceladaService` e do controller.
- [ ] 1.2 Tornar a data de nascimento opcional, com o script `NascimentoOpcional.sql` e a migration. Verificação: testes de cadastro, de Perfil e novo `Integration/Migrations/NascimentoOpcionalTests.cs`.

## 2. Site

- [ ] 2.1 Travar só valor, parcelas, data e cartão na edição da compra com parcela paga. Verificação: `Components/ModalEditarLancamento.test.tsx` e `Components/ComprasParceladas.test.tsx`.
- [ ] 2.2 Tirar a data do cadastro e deixá-la opcional no Perfil. Verificação: `Pages/RegisterPage.test.tsx` e `Pages/Perfil.test.tsx`.
- [ ] 2.3 Atualizar a política de privacidade e o README. Verificação: `Pages/PrivacidadePage.test.tsx` e `ferramentas/readme.test.ts`.

## 3. Conferência

- [ ] 3.1 Rodar os testes da API e do site, lint, build e Lighthouse. Como complemento, passar o WAVE nas telas tocadas, nos modos claro e escuro.
