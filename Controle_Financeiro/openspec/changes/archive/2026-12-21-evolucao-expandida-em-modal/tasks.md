# Tasks

## 1. Modal do gráfico de evolução

- [x] 1.1 Criar `src/Components/ModalEvolucao.tsx`:
  - portal com `role="dialog"`, `aria-modal` e `aria-labelledby`;
  - foco inicial no X e foco preso com Tab e Shift+Tab;
  - fecha com Esc, X e clique no fundo (não no painel);
  - ignora Esc enquanto a caixinha do mês está aberta;
  - devolve o foco ao botão que abriu;
  - tela toda no celular (`fixed inset-0` abaixo de `sm`) e `max-w-5xl` no computador.

  Verificar com `src/Components/ModalEvolucao.test.tsx` (novo): abrir, fechar por Esc, X e fundo, clique no painel não fecha, Tab circula, Esc com caixinha aberta fecha só a caixinha, foco volta ao botão.
- [x] 1.2 Botão "Expandir gráfico de evolução" no cabeçalho do `src/Components/MiniEvolucao.tsx` (ícone SVG, `alvo-toque`, prop `onExpandir`). Verificar com `src/Components/ColunaLateral.test.tsx` (botão com o `aria-label`, classe `alvo-toque`, clique chama `onExpandir`).

## 2. Período livre

- [x] 2.1 Extrair o cálculo de `dadosPorMes` do `src/Pages/index.tsx` para `src/Utils/evolucaoPorMes.ts`, recebendo `de` e `ate` ("YYYY-MM"). O mini card passa a usá-la sem mudar o que mostra.

  Verificar com `src/Utils/evolucaoPorMes.test.ts`:
  - um item por mês de `de` a `ate`, inclusive virando o ano;
  - compra no cartão no mês da fatura, parcela no vencimento e investimento pela categoria;
  - intervalo de 36 meses;
  - resultado igual ao de hoje para 3, 6 e 12 meses.
- [x] 2.2 Funções de período em `src/Utils/periodoEvolucao.ts`: `periodoDoAtalho(N, hoje, mesDisponivel)`, `periodoTudo(meses com lançamento)` e as regras De ≤ Até para habilitar meses em cada seletor.

  Verificar com `src/Utils/periodoEvolucao.test.ts`:
  - 3m, 6m, 12m e 24m em dezembro de 2026;
  - Até no último mês disponível dos 4 seguintes;
  - "Tudo" do primeiro ao último lançamento;
  - De depois de Até desabilitado, e Até antes de De desabilitado.
- [x] 2.3 No modal, os campos De e Até (`MonthPicker` sem "Todos os meses") e os atalhos 3m, 6m, 12m, 24m e "Tudo" no lugar do grupo 3m/6m/12m do `CardEvolucao`. O período é do modal, começa com os meses do mini card e não muda o mini card. Com mais de 12 meses, o gráfico rola na horizontal e abre nos mais recentes.

  Verificar com:
  - `src/Components/CardEvolucao.test.tsx` (novo ou adaptado): De e Até mudam as colunas, o atalho ativo fica marcado, e com 36 meses a área rola e abre no fim;
  - `src/Pages/index.abas.test.tsx`: 24m no modal, fechar, e o mini card continua "Evolução · 6 meses"; janeiro de 2024 a dezembro de 2026 mostra 36 colunas.

## 3. Resumo sem a aba Evolução

- [x] 3.1 Tirar `evolucao` de `src/Utils/resumo.ts` (`IdAbaResumo`, `ABAS_VALIDAS`) e da lista de abas de `src/Pages/index.tsx`.

  Verificar com:
  - `src/Utils/resumo.test.ts` (`abaDaUrl("evolucao")` devolve `visao-geral`);
  - `src/Pages/index.abas.test.tsx` (só três abas; `/?aba=evolucao` abre a Visão geral; a seta à direita a partir de Visão geral vai para Transações);
  - `src/Components/AbasResumo.test.tsx` adaptado. As três abas passam a dividir a largura numa linha no celular (`flex-1`), quebrando só onde não cabem, como em 360px.
- [x] 3.2 Em `src/Pages/index.tsx`, o botão de expandir do mini card abre o `ModalEvolucao` com o `CardEvolucao` atual (com o período próprio do modal, `escolherMesDoGrafico` e `mesDisponivel`). Clicar num mês troca o Período e abre a caixinha, com o modal aberto.

  Verificar com:
  - `src/Pages/index.grafico.test.tsx` e as partes de `src/Pages/index.test.tsx` que usavam a aba Evolução, adaptados para abrir o modal;
  - `src/Pages/index.abas.test.tsx`: abrir o modal; clicar em novembro muda o Período e mostra a caixinha; Esc fecha a caixinha e depois o modal.

## 4. Conferência

- [x] 4.1 `npm run lint`, `npm test` e `npm run build` sem erros; `openspec validate --strict` válido. Conferir no localhost a 1440px e 390px (complemento manual), com prints em `C:\ControleFinanceiro\prints\` fora do git.

## 5. Correções do teste de ponta a ponta (API local + banco de desenvolvimento)

- [x] 5.1 Com o seletor de mês do De/Até aberto, o Esc fechava o modal inteiro. Agora o `ModalEvolucao` ignora o Esc quando há qualquer diálogo aberto dentro dele (`[role="dialog"]`: o seletor de mês ou a caixinha).

  Verificar com:
  - `src/Pages/index.abas.test.tsx` ("com o seletor do De aberto, o Esc fecha só o seletor e o modal continua aberto");
  - `src/Components/ModalEvolucao.test.tsx` (caixinha como diálogo).
- [x] 5.2 No celular deitado (844x390) o modal ficava mais alto que a tela e o `items-center` cortava o topo (título e X), sem rolagem até ele. Agora o fundo usa `items-start` e o painel `sm:my-auto`: centraliza quando cabe e rola quando não cabe.

  Verificar com `src/Components/ModalEvolucao.test.tsx`.
- [x] 5.3 Em 360px, o título "Evolução · N meses" do mini card quebrava em duas linhas depois do botão de expandir. Agora o título não quebra (fonte 15px no celular) e os botões ficam mais juntos.

  Verificar com `src/Components/ColunaLateral.test.tsx` ("no celular de 360px o título não quebra linha").
- [x] 5.4 No mini card com 12 meses (16 colunas), os nomes dos meses se sobrepunham ("janfevmarabr…") no celular e no computador. Com mais de 10 colunas, as barras ficam finas e aparece o nome de um mês sim, um não, sempre com o mês escolhido.

  Verificar com `src/Components/ColunaLateral.test.tsx` ("MiniEvolucao com 12 meses").
- [x] 5.5 Na tela de cartões, escolher a imagem trocava o nome que a pessoa já tinha digitado pelo nome do banco. Agora a sugestão só preenche se o campo está vazio ou ainda tem um nome sugerido.

  Verificar com `src/Pages/Cartao.test.tsx` ("Cartões: nome sugerido pela imagem").
