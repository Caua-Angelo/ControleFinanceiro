# Tasks

Os caminhos dos testes partem de `Front-End/Controle_Financeiro/src`.

## 1. Navegação

- [x] 1.1 Menu de baixo no celular, com a tela atual marcada, o "+" e o espaço no fim da página. Some com um campo de texto em uso. Verificação: `Components/MenuDeBaixo.test.tsx`.
- [x] 1.2 Abas do cabeçalho em todas as telas a partir de 640px, e só o menu de baixo no celular. Verificação: `Components/layout.test.tsx` e `Pages/index.abas.test.tsx`.
- [x] 1.3 "+" nas cinco abas e vindo de outra tela, sem repetir o "+ Nova transação" no celular. Verificação: `Pages/index.novaTransacao.test.tsx`.
- [x] 1.4 Abrir no topo ao trocar de aba ou de tela, sem rolar ao trocar o mês ou o filtro. Verificação: `Components/AbrirNoTopo.test.tsx`.
- [x] 1.5 Manter o mês e a fatura ao passar por outra tela. Verificação: `Pages/index.abas.test.tsx`.

## 2. Filtros

- [x] 2.1 Filtros recolhidos em Transações no celular, com a quantidade em uso. Verificação: `Components/GestaoTransacoes.test.tsx`.
- [x] 2.2 Filtro de tipo começa em "Todos", e a chave antiga `filtros-dashboard` é apagada do navegador. Verificação: `Pages/index.test.tsx`.

## 3. Textos

- [x] 3.1 Política de privacidade com o texto e a data novos. Verificação: `Pages/PrivacidadePage.test.tsx`.
- [x] 3.2 Lista vazia de "Todo mês" com a instrução certa no celular. Verificação: `Components/ListaRecorrentes.test.tsx`.

## 4. Conferência geral

- [x] 4.1 Rodar os testes, o lint e o build. O Lighthouse roda no CI, no check `build`.
- [x] 4.2 Como complemento, passar o WAVE nas telas tocadas, nos modos claro e escuro, e conferir num navegador em 320px, 360px, 390px, 768px e 1366px.
