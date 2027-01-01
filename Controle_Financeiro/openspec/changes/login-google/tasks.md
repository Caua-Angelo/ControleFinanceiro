# Tasks

## 1. Back-end

- [ ] 1.1 `Usuario` com `GoogleId`, conta sem senha e ligação que protege a conta não confirmada. Verificação: `Unit/Domain/UsuarioTests.cs`.
- [ ] 1.2 Migration e script do Supabase, sem mudar as contas atuais. Verificação: `Integration/Migrations/LoginGoogleMigrationTests.cs`.
- [ ] 1.3 Cliente do Google: troca do código e conferência da identidade. Verificação: `Unit/Services/GoogleClienteTests.cs`.
- [ ] 1.4 Rota `POST /api/auth/google`, com criação, ligação, recusas, limite e log sem segredos. Verificação: `Integration/Controllers/LoginGoogleTests.cs`.
- [ ] 1.5 Login, troca de senha, troca de e-mail e exclusão em conta sem senha; `GET /api/usuarios/me` informa se há senha. Verificação: `Integration/Controllers/ContaSemSenhaTests.cs`.

## 2. Front-end

- [ ] 2.1 Ida ao Google e tela de volta, com `state`, `nonce` e PKCE. Verificação: `Utils/loginGoogle.test.ts` e `Pages/EntrarGooglePage.test.tsx`.
- [ ] 2.2 Botão nas telas de entrar e de criar conta. Verificação: `Pages/LoginPage.test.tsx` e `Pages/RegisterPage.test.tsx`.
- [ ] 2.3 "Criar senha" no Perfil. Verificação: `Pages/Perfil.test.tsx`.
- [ ] 2.4 Privacidade e README. Verificação: `Pages/PrivacidadePage.test.tsx`.

## 3. Conferência geral

- [ ] 3.1 Rodar os testes do back e do front, o lint, o build e o Lighthouse. Como complemento, passar o WAVE nas telas tocadas, nos modos claro e escuro.
- [ ] 3.2 Depois de publicar, entrar pelo Google nos dois endereços do site e no app do celular.
