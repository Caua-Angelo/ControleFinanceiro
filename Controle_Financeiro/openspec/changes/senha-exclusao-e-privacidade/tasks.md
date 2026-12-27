# Tasks

## 1. API

- [x] 1.1 Criar a troca de senha com a senha atual. Verificação: novo `Integration/Controllers/TrocaSenhaControllerTests.cs` (senha errada, curta, sessões antigas recusadas, link de recuperação cancelado, limite por IP).
- [x] 1.2 Pedir a senha para excluir e apagar tudo da conta em uma transação. Verificação: novo `Integration/Migrations/ExcluirContaTests.cs`, num Postgres de verdade, com uma conta completa e outra que não pode mudar; e `UsuarioControllerTests.cs`.

## 2. Site

- [x] 2.1 Trocar a senha no Perfil. Verificação: `Pages/Perfil.test.tsx`.
- [x] 2.2 Excluir a conta no Perfil, com a janela de aviso. Verificação: `Pages/Perfil.test.tsx` (desistir, senha errada, exclusão).
- [x] 2.3 Criar a página de privacidade e os links. Verificação: novo `Pages/PrivacidadePage.test.tsx` e os testes de login, cadastro e layout.
- [x] 2.4 Pôr no AGENTS.md que serviço externo novo entra na política, e atualizar o README. Verificação: `ferramentas/agentes.test.ts` e `ferramentas/readme.test.ts`.

## 3. Conferência

- [x] 3.1 Rodar os testes da API e do site, lint, build e Lighthouse. Como complemento, passar o WAVE nas telas tocadas, nos modos claro e escuro.
