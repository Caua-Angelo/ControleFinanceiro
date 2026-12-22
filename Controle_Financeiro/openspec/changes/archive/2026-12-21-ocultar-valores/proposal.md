# Proposal

## Why

O Cauã abre o Octapod em lugares com outras pessoas por perto (trabalho, transporte) e quer poder usar o app sem expor quanto ganha, gasta ou deve. Os apps de banco resolvem isso com um ícone de olho que esconde os valores. Hoje o Octapod mostra todos os valores em dinheiro o tempo todo.

## What Changes

- Botão com **ícone de olho** (aberto/riscado) na barra de abas do Resumo, perto do seletor de mês, com `aria-label` e `title` que dizem o que o clique faz ("Esconder valores" / "Mostrar valores").
- **Estado global** (contexto React) que vale para todas as telas do app logado.
- Preferência guardada no **`localStorage`**: quem escondeu os valores continua com eles escondidos ao recarregar ou voltar outro dia. Na primeira vez, os valores começam **visíveis**.
- Com os valores escondidos, **todo valor em dinheiro exibido** vira `R$ ••••`, incluindo:
  - faixa de totais (Receitas, Despesas, Investimentos, Saldo) e o "% da receita gasta";
  - rótulo da aba "Cartões · R$ …";
  - últimas transações, lista da aba Transações e compras parceladas (total, parcelas, em aberto);
  - valores do calendário do mês;
  - fatura do cartão (total, resumo e dica do gráfico);
  - dicas (tooltips) e caixinha do mês dos gráficos de Evolução (mini e modal), incluindo o "% da receita gasto";
  - rótulos de eixo de valores dos gráficos (ficam sem números);
  - textos lidos por leitor de tela (`aria-label`) que carregam valores.
- As **barras e linhas dos gráficos continuam desenhadas**: só os números somem.
- **Formulários** de cadastro e edição continuam mostrando o valor que a pessoa está digitando e as prévias calculadas a partir dele (ex.: "parcelas de R$ …" no modal de compra parcelada).
- Só front-end. Back-end e API sem mudança.

**Decisões confirmadas pelo Cauã:** botão ao lado do seletor de mês, valores começando visíveis, porcentagens também escondidas, eixos sem números e formulários sempre visíveis.

## Capabilities

### New Capabilities
- `ocultar-valores`: botão de mostrar/esconder valores em dinheiro, preferência guardada no navegador e o que deve ou não aparecer em cada tela quando os valores estão escondidos.

### Modified Capabilities

Nenhuma. As specs atuais descrevem layout e conteúdo das telas, mas nenhum requisito delas muda: o novo comportamento é uma camada por cima.

## Impact

- **Front-End** (`Front-End/Controle_Financeiro/src`):
  - Novo estado `Utils/valoresVisiveis.ts` com o hook `useValoresVisiveis` (sem provider).
  - Novo botão `BotaoOcultarValores` na barra de filtros de `Pages/index.tsx`.
  - `Utils/formatarValor.ts`, `Utils/eixoMoeda.ts`, `Utils/calendario.ts` (`valorCurto`) e `Utils/resumo.ts` (`valorSemCentavos`): passam a ter versão que respeita o modo oculto.
  - Componentes: `FaixaTotais`, `UltimasTransacoes`, `GestaoTransacoes` (lista e compras parceladas, não o formulário), `CalendarioMes`, `CardFatura`, `ResumoFatura`, `CustomTooltip`/`DadosDoMes`, `CaixaDoMes`, `MiniEvolucao`, `CardEvolucao`, `ModalEvolucao`, `TickEixoMoeda`.
- **Back-End**: nenhum.
- **Pacotes**: nenhum novo. O ícone é SVG inline, como os outros ícones do projeto.
- **Testes**: Vitest + Testing Library em cada tarefa.
