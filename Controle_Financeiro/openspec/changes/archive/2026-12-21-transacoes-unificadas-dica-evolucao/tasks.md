# Tasks

## 1. Dica no mini card de Evolução

- [x] 1.1 Hook `src/Utils/useTemHover.ts` com `matchMedia("(hover: hover) and (pointer: fine)")`, que atualiza ao mudar. Verificar com `src/Utils/useTemHover.test.ts` (sem e com hover, e mudança da mídia).
- [x] 1.2 Dica `role="tooltip"` com `DadosDoMes` no `src/Components/MiniEvolucao.tsx`: aparece no mouse e no foco, some ao sair, ao perder o foco e com Esc, fica ligada por `aria-describedby` e abre logo abaixo do mini card, presa à borda do lado do mês. Verificar com `src/Components/ColunaLateral.test.tsx` (hover em novembro mostra os quatro dados e 47%, some ao sair, foco mostra, Esc esconde, dica abaixo do card, presa à esquerda na primeira coluna e à direita na última).
- [x] 1.3 No computador (com hover) o clique só chama `onEscolher`, sem caixinha; sem hover o toque escolhe e abre a `CaixaDoMes` como hoje. Verificar com `src/Components/ColunaLateral.test.tsx` (matchMedia simulado com e sem hover) e `src/Pages/index.abas.test.tsx` (clique no mini card muda o Período e, com hover, não abre `caixa-mes`).

## 2. Tela única de transações

- [x] 2.1 Extrair o conteúdo de `src/Pages/Transacao.tsx` para `src/Components/GestaoTransacoes.tsx`, recebendo por props o mês, o tipo, a lista e o aviso `onAlterou`, sem mudar o comportamento. Verificar com `src/Pages/Transacao.test.tsx` adaptado para renderizar `GestaoTransacoes`, com todos os cenários atuais passando.
- [x] 2.2 Lista filtrada pelo mês do Período e pelo tipo da barra ("Todos os meses" mostra tudo). Compras parceladas entram pelo mês de vencimento de alguma parcela. O select "Tipo" do card sai e o seletor Todas / À vista / Parceladas fica ligado a `?lista=`. Verificar com `src/Components/GestaoTransacoes.test.tsx` (novembro, todos os meses, parcelada com parcela no mês, `?lista=parceladas`).
- [x] 2.3 Botão "+ Nova transação", que abre o formulário num modal; ao salvar, o modal fecha e o Resumo recarrega. Verificar com `src/Components/GestaoTransacoes.test.tsx` (abre, cria transação normal e parcelada com a API simulada, fecha e chama a recarga).
- [x] 2.4 A aba Transações de `src/Pages/index.tsx` renderiza `GestaoTransacoes`, e o botão "Gerenciar transações →" e o uso de `ListaTransacoes` nessa aba saem. Verificar com `src/Pages/index.abas.test.tsx` (aba mostra o "+ Nova transação", os filtros e a lista do mês; editar e excluir pela aba atualizam os totais).
- [x] 2.5 `src/App.tsx` redireciona `/transacao` para `/?aba=transacoes`, mantendo `lista`. Os links "Parceladas →" de `src/Components/ResumoFatura.tsx` e `src/Components/CardFatura.tsx` levam a `/?aba=transacoes&lista=parceladas`. Verificar com `src/App.test.tsx` (novo: redirecionamento com e sem `lista`) e `src/Pages/index.abas.test.tsx` (Parceladas pela Visão geral e pela aba Cartões).

## 3. Conferência

- [x] 3.1 `npm run lint`, `npm test` e `npm run build` sem erros; conferir no localhost a 1440px e 390px (complemento manual), com prints em `C:\ControleFinanceiro\prints\` fora do git.
