# Tasks

## 1. Estado e formatação

- [x] 1.1 Criar `Utils/valoresVisiveis.ts` com o estado guardado no `localStorage` `"valores-visiveis"` (valor ausente, desconhecido ou erro de leitura = visível), aviso a todos os componentes e o hook `useValoresVisiveis`. Verificação: `Utils/valoresVisiveis.test.ts` (começa visível, alterna, grava `"0"`/`"1"`, lê preferência salva ao montar, ignora valor inválido, sobrevive a erro do `localStorage`, avisa todos os componentes).
- [x] 1.2 Acrescentar a opção `{ oculto }` em `formatarValor`, `formatarEixoMoeda`, `valorCurto` e `valorSemCentavos`, e criar `formatarPercentual` compartilhado (`R$ ••••`, eixo vazio, `+••••`/`−••••`, `••%`). Verificação: `Utils/formatarValor.test.ts`, `Utils/eixoMoeda.test.ts`, `Utils/calendario.test.ts` e `Utils/resumo.test.ts`.

## 2. Botão

- [x] 2.1 Criar `Components/BotaoOcultarValores.tsx` (SVG de olho aberto/riscado, `aria-pressed`, `aria-label` e `title` "Esconder valores"/"Mostrar valores", classe `alvo-toque`) e colocá-lo ao lado do `MonthPicker` em `Pages/index.tsx`. Verificação: `Components/BotaoOcultarValores.test.tsx` e `Pages/index.ocultarValores.test.tsx` (posição ao lado do seletor de mês).

## 3. Telas de consulta

- [x] 3.1 `FaixaTotais` e rótulo da aba Cartões usam o modo oculto (valores e porcentagens). Verificação: `Components/ocultarValores.test.tsx` e `Pages/index.ocultarValores.test.tsx` (aba "Cartões · R$ ••••").
- [x] 3.2 `UltimasTransacoes`, `ResumoFatura` e `CalendarioMes` usam o modo oculto. Verificação: `Components/ocultarValores.test.tsx`.
- [x] 3.3 `GestaoTransacoes`: lista e compras parceladas escondidas com sinal mantido; prévias do formulário continuam visíveis. Verificação: `Components/GestaoTransacoes.test.tsx` (describe "valores escondidos pelo olhinho").
- [x] 3.4 `CardFatura` (total geral, total por cartão, fatura do cartão escolhido, compras e `formatter` do tooltip) usa o modo oculto. Verificação: `Pages/index.ocultarValores.test.tsx` (aba Cartões com e sem o olho fechado).

## 4. Gráficos

- [x] 4.1 `DadosDoMes`/`CustomTooltip` e `CaixaDoMes` mostram `R$ ••••` e `••%` (sem a cor de alerta) quando ocultos. Verificação: `Components/ocultarValores.test.tsx`.
- [x] 4.2 `TickEixoMoeda` sem texto quando oculto; `MiniEvolucao` sem valores nos `aria-label` e com as barras mantidas; modal de Evolução sem valores. Verificação: `Components/ocultarValores.test.tsx` e `Pages/index.ocultarValores.test.tsx` (modal aberto com a caixinha do mês).

## 5. Garantia geral

- [x] 5.1 Teste de varredura: renderizar o Resumo com dados de exemplo, fechar o olhinho e percorrer Visão geral, modal de Evolução, Transações e Cartões, garantindo que nem o texto nem os `aria-label`/`title` contêm `R$` seguido de número ou porcentagem; reabrir o olho mostra os valores; recarregar com a preferência salva continua escondido. Verificação: `Pages/index.ocultarValores.test.tsx`.
- [x] 5.2 Rodar `npm test`, `npm run lint` e `npm run build` sem erros; conferir na tela, em 390px e no desktop, que o botão cabe na barra e que os gráficos continuam desenhados (complemento, não substitui os testes acima).
