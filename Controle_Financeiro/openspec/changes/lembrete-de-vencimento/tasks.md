# Tasks

## 1. API

- [ ] 1.1 Criar o campo da conta e a tabela de lembretes, com RLS ligado, com o script `LembreteDeVencimento.sql` e a migration. Verificação: novo `Integration/Migrations/LembreteDeVencimentoMigrationTests.cs` e `ExcluirContaTests`.
- [ ] 1.2 Somar a fatura e achar o dia de pagar na API. Verificação: novo `Unit/Services/FaturaServiceTests.cs`, com os exemplos compartilhados.
- [ ] 1.3 Enviar os lembretes uma vez só, com o teto diário. Verificação: novo `Unit/Services/LembreteVencimentoServiceTests.cs`, com relógio e envio falsos.
- [ ] 1.4 Montar o e-mail, com versão em texto. Verificação: `EmailSenderTests.cs`.
- [ ] 1.5 Criar as rotas de ligar e desligar, no Perfil e pelo link. Verificação: novo `Integration/Controllers/LembreteControllerTests.cs`, com código inválido.

## 2. Site

- [ ] 2.1 Conferir os exemplos compartilhados no site. Verificação: `Utils/fatura.test.ts`.
- [ ] 2.2 Pôr a opção no Perfil e criar a página de desligar pelo link. Verificação: `Pages/Perfil.test.tsx` e novo `Pages/DesligarLembretePage.test.tsx`.
- [ ] 2.3 Atualizar a política de privacidade e o README. Verificação: `Pages/PrivacidadePage.test.tsx` e `ferramentas/readme.test.ts`.

## 3. Conferência

- [ ] 3.1 Rodar os testes da API e do site, lint, build e Lighthouse. Como complemento, passar o WAVE no Perfil e na página nova, nos modos claro e escuro.
- [ ] 3.2 Confirmar que o Cauã rodou o script antes do merge.
