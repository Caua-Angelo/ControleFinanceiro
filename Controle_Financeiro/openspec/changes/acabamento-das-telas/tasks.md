# Tasks

## 1. Transações

- [x] 1.1 Pôr a contagem numa linha própria no celular, com "Carregando..." até os dados chegarem e sem a mensagem de lista vazia nesse tempo. Verificação: `Components/GestaoTransacoes.test.tsx`. Complemento: medir o pulo em 390px, com meta de 0,05.
- [x] 1.2 Encurtar a transação no celular. Verificação: `Components/GestaoTransacoes.test.tsx`.

## 2. Botões

- [x] 2.1 Criar `botao-cheio` e `botao-contorno` e usar nos botões das telas, e dar fundo às abas com o mouse em cima. Verificação: `theme/botoes.test.ts` (nenhum botão roxo sem a classe) e `Components/AbasResumo.test.tsx`.

## 3. Cartões

- [x] 3.1 Tirar o seletor de mês, o filtro de tipo e o "Limpar" da barra na aba Cartões. Verificação: `Pages/index.abas.test.tsx`.
- [x] 3.2 Mostrar o extrato inteiro no celular e deixar a lista receber o foco no computador. Verificação: `Components/CardFatura.test.tsx`.

## 4. Leitor de tela e teclado

- [x] 4.1 Dar nome ao campo Categoria, ao dia do calendário e à parcela paga. Verificação: `Components/GestaoTransacoes.test.tsx`, `Components/CalendarioMes.test.tsx` e `Components/ComprasParceladas.test.tsx`.
- [x] 4.2 Criar "Pular para o conteúdo", o título principal que falta no login e no Perfil e a altura mínima dos botões pequenos. Verificação: `Components/layout.test.tsx`, `Pages/LoginPage.test.tsx` e `Pages/Perfil.test.tsx`.

## 5. Título e link compartilhado

- [x] 5.1 Dar um título a cada tela. Verificação: `test/identidade.test.ts`, `Pages/index.abas.test.tsx`, `Pages/LoginPage.test.tsx` e `Pages/Perfil.test.tsx`.
- [x] 5.2 Pôr descrição, título e imagem no `index.html`. Verificação: `test/identidade.test.ts`.

## 6. Conferência geral

- [x] 6.1 Rodar `npm test`, `npm run lint` e `npm run build`, sem erros. Como complemento, conferir na tela em 390px e 1440px.
