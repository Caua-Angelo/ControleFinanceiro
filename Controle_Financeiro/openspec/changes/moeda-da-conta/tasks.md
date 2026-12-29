# Tasks

## 1. Back-end

- [x] 1.1 `Usuario` guarda a moeda e recusa código fora da lista. Verificação: `Unit/Domain/UsuarioTests.cs`.
- [x] 1.2 Migration e script do Supabase, sem mudar as contas atuais. Verificação: `Integration/Migrations/MoedaMigrationTests.cs`.
- [x] 1.3 Ler e gravar pela API, separado por conta. Verificação: `Integration/Controllers/MoedaTests.cs`.
- [x] 1.4 E-mail de lembrete na moeda da conta. Verificação: `Unit/Services/EmailSenderTests.cs` e `Unit/Services/LembreteVencimentoServiceTests.cs`.

## 2. Front-end

- [x] 2.1 `Utils/moeda.ts` com a moeda atual, a cópia no navegador e a leitura da conta. Verificação: `Utils/moeda.test.ts` e `Utils/moedaDaConta.test.ts`.
- [x] 2.2 `formatarValor`, `formatarValorCurto`, `VALOR_OCULTO`, `formatarEixoMoeda` e os campos de valor na moeda da conta. Verificação: `Utils/formatarValor.test.ts`, `Utils/eixoMoeda.test.ts` e `Components/CampoValor.test.tsx`.
- [x] 2.3 Trocar os "R$" escritos nos componentes e no PDF pelos formatadores; Imposto de Renda e Conheça fixos em real. Verificação: `Utils/semRealFixo.test.ts`, `Pages/ImpostoDeRenda.test.tsx`, `Utils/exportarPdf.test.ts` e `Utils/exportarImposto.test.ts`.
- [x] 2.4 Campo Moeda no Perfil, com gravação na conta. Verificação: `Pages/Perfil.test.tsx`.
- [x] 2.5 Privacidade e README atualizados. Verificação: `Pages/PrivacidadePage.test.tsx`.

## 3. Conferência geral

- [x] 3.1 Rodar os testes do back e do front, o lint, o build e o Lighthouse. Como complemento, conferir no navegador com a API local, nos modos claro e escuro.
