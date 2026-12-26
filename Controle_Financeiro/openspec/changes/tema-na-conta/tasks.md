# Tasks

## 1. Back-end

- [x] 1.1 `Usuario` guarda o tema e recusa valor desconhecido. Verificação: `Unit/Domain/UsuarioTests.cs`.
- [x] 1.2 Migration e script do Supabase, sem mudar as contas atuais. Verificação: `Integration/Migrations/TemaMigrationTests.cs`.
- [x] 1.3 Ler e gravar pela API, separado por conta. Verificação: `Integration/Controllers/TemaTests.cs`.

## 2. Front-end

- [x] 2.1 Enviar a escolha e aplicar o tema da conta. Verificação: `Utils/temaDaConta.test.ts` e `Services/AuthService.test.ts`.
- [x] 2.2 Ligar o botão e o cabeçalho, sem mudar o HTML deles. Verificação: `Components/BotaoTema.test.tsx` e `Components/layout.test.tsx`.

## 3. Conferência geral

- [x] 3.1 Rodar os testes do back e do front, o lint e o build. Como complemento, conferir no navegador com a API local.
