# Tasks

## 1. API

- [x] 1.1 Criar o campo da conta e a tabela de lembretes, com RLS ligado, com o script `LembreteDeVencimento.sql` e a migration. Verificação: novo `Integration/Migrations/LembreteDeVencimentoMigrationTests.cs` e `ExcluirContaTests`.
- [x] 1.2 Somar a fatura e achar o dia de pagar na API. Verificação: novo `Unit/Services/FaturaServiceTests.cs`, com os exemplos compartilhados.
- [x] 1.3 Enviar os lembretes uma vez só, com o teto diário. Verificação: novo `Unit/Services/LembreteVencimentoServiceTests.cs`, com relógio e envio falsos.
- [x] 1.4 Montar o e-mail, com versão em texto. Verificação: `EmailSenderTests.cs`.
- [x] 1.5 Criar as rotas de ligar e desligar, no Perfil e pelo link. Verificação: novo `Integration/Controllers/LembreteControllerTests.cs`, com código inválido.

## 2. Site

- [x] 2.1 Conferir os exemplos compartilhados no site. Verificação: `Utils/fatura.test.ts`.
- [x] 2.2 Pôr a opção no Perfil e criar a página de desligar pelo link. Verificação: `Pages/Perfil.test.tsx` e novo `Pages/DesligarLembretePage.test.tsx`.
- [x] 2.3 Atualizar a política de privacidade e o README. Verificação: `Pages/PrivacidadePage.test.tsx` e `ferramentas/readme.test.ts`.

## 3. Conferência

- [x] 3.1 Rodar os testes da API e do site, lint, build e Lighthouse. Como complemento, passar o WAVE no Perfil e na página nova, nos modos claro e escuro.
- [ ] 3.2 Confirmar que o Cauã rodou o script antes do merge.
