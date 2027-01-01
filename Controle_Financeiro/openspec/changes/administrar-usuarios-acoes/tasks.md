# Tasks

## 1. Banco

- [x] 1.1 Migration e script com `BloqueadoEm` e `UltimoAcesso`. Verificação: `Integration/Migrations/AdministrarContasTests.cs`.
- [ ] 1.2 Cauã roda o script no Supabase antes do merge.

## 2. Back-end

- [x] 2.1 Desconectar, bloquear e desbloquear, com a conta do dono protegida. Verificação: `Integration/Controllers/AdminUsuariosControllerTests.cs` e `Unit/Domain/UsuarioTests.cs`.
- [x] 2.2 Login por senha e pelo Google recusado em conta bloqueada, e conferência do bloqueio em cada pedido. Verificação: `Integration/Controllers/AdminUsuariosControllerTests.cs` e `LoginGoogleTests.cs`.
- [x] 2.3 Excluir com o e-mail e a senha conferidos. Verificação: `Integration/Controllers/AdminUsuariosControllerTests.cs`; a limpeza dos dados continua em `ExcluirContaTests.cs`.
- [x] 2.4 Último acesso, uma gravação por dia. Verificação: `Integration/Controllers/AdminUsuariosControllerTests.cs`.
- [x] 2.5 Lembrete não sai para conta bloqueada. Verificação: `Integration/Migrations/AdministrarContasTests.cs`.

## 3. Front-end

- [x] 3.1 Último acesso, "Bloqueada" e as ações no menu, com as janelas. Verificação: `Pages/UsuariosPage.test.tsx`.
- [x] 3.2 Aviso de conta bloqueada no login. Verificação: `Pages/LoginPage.test.tsx` e `Pages/EntrarGooglePage.test.tsx`.
- [x] 3.3 Política de privacidade e README. Verificação: `Pages/PrivacidadePage.test.tsx`.

## 4. Conferência geral

- [x] 4.1 Rodar os testes, o lint, o build e o Lighthouse. Como complemento, passar o WAVE nas telas tocadas, nos modos claro e escuro.
