# Tasks

## 1. Back-end

- [ ] 1.1 `POST /api/contato` valida os campos, envia o e-mail e avisa quando o envio falha. Verificação: `Integration/Controllers/ContatoControllerTests.cs`.
- [ ] 1.2 Limite por IP e por dia. Verificação: `Integration/Controllers/ContatoControllerTests.cs` e `Unit/Services/LimiteDeContatoTests.cs`.
- [ ] 1.3 E-mail em texto, com resposta para quem escreveu, e registro sem dados. Verificação: `Unit/Services/EmailSenderTests.cs`.

## 2. Front-end

- [ ] 2.1 Página de contato, com envio, erro e confirmação. Verificação: `Pages/ContatoPage.test.tsx`, `Services/ContatoService.test.ts`.
- [ ] 2.2 Rota com e sem login e cabeçalho das páginas abertas. Verificação: `App.test.tsx` e `Pages/ConhecaPage.test.tsx`.
- [ ] 2.3 Links no menu da conta, no rodapé, no login e na Conheça. Verificação: `Components/layout.test.tsx`, `Pages/LoginPage.test.tsx` e `Pages/ConhecaPage.test.tsx`.
- [ ] 2.4 Política de privacidade, README e Lighthouse. Verificação: `Pages/PrivacidadePage.test.tsx` e `ferramentas/readme.test.ts`.

## 3. Conferência geral

- [ ] 3.1 Rodar os testes, o lint, o build e o Lighthouse. Como complemento, passar o WAVE nas telas tocadas, nos modos claro e escuro.
