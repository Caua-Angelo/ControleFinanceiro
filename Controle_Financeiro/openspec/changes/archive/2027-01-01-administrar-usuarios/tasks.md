# Tasks

## 1. Back-end

- [x] 1.1 Trava do dono num lugar só, usada pela Versão e pelas rotas novas, com 404 para as outras contas. Verificação: `Integration/Controllers/AdminUsuariosControllerTests.cs` e `VersaoControllerTests.cs`.
- [x] 1.2 `GET /api/admin/usuarios` só com os campos da lista e a contagem feita no banco. Verificação: `Integration/Controllers/AdminUsuariosControllerTests.cs` e `Integration/Migrations/ListarContasTests.cs`.
- [x] 1.3 Rotas para reenviar a confirmação e enviar o link de senha, com resultado de verdade, limites e log sem dados. Verificação: `Integration/Controllers/AdminUsuariosControllerTests.cs`; a resposta neutra de "Esqueci minha senha" continua nos testes atuais.

## 2. Front-end

- [x] 2.1 Página com lista, busca, carregando, erro e "Página não encontrada". Verificação: `Pages/UsuariosPage.test.tsx`.
- [x] 2.2 Menu de cada conta, janela de confirmação e avisos de envio, limite e falha. Verificação: `Pages/UsuariosPage.test.tsx`.
- [x] 2.3 Rota e "Usuários" no menu da conta. Verificação: `App.test.tsx` e `Components/layout.test.tsx`.
- [x] 2.4 Política de privacidade e README. Verificação: `Pages/PrivacidadePage.test.tsx` e `ferramentas/readme.test.ts`.

## 3. Conferência geral

- [x] 3.1 Rodar os testes, o lint, o build e o Lighthouse. Como complemento, passar o WAVE nas telas tocadas, nos modos claro e escuro.
