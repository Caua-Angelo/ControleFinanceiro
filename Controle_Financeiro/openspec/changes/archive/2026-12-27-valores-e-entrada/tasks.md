# Tasks

## 1. Valores

- [x] 1.1 Ler o valor com `lerLimite`, com um nome que sirva para todos os campos, ao criar e editar transação, compra parcelada e recorrência. Verificação: `Components/ModalNovaTransacao.test.tsx`, `Components/GestaoTransacoes.test.tsx` e `Components/ListaRecorrentes.test.tsx`, com "1.200", "1.200,50" e "1200.50".

## 2. Entrada

- [x] 2.1 Separar senha errada de API fora do ar no login. Verificação: `Pages/LoginPage.test.tsx` (401, 429, 500 e sem resposta).
- [x] 2.2 Criar o campo de senha com "Mostrar senha" e usá-lo no login, cadastro, nova senha e Perfil. Verificação: novo `Components/CampoSenha.test.tsx`.
- [x] 2.3 Informar os campos ao gerenciador de senhas. Verificação: testes de `LoginPage` e `RegisterPage`.

## 3. Conferência

- [x] 3.1 Rodar lint, testes, build e Lighthouse. Como complemento, passar o WAVE nas telas tocadas, nos modos claro e escuro.
