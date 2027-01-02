# Tasks

## 1. Base

- [ ] 1.1 Folha única e azul só no topo e no rodapé, sem aurora nem ondas. Verificação: `Components/layout.test.tsx` e `Components/TelaCentral.test.tsx`.
- [ ] 1.2 Títulos numa cor só, sem quadradinho de ícone nem linha em maiúsculas. Verificação: `Components/CardSecao.test.tsx` e `test/visualSemCards.test.ts`, que procura degradê em título e sombra de card nas telas.

## 2. Resumo

- [ ] 2.1 Totais como conta, com filtro de tipo, olhinho, saldo negativo e investimento resgatado. Verificação: `Components/FaixaTotais.test.tsx`.
- [ ] 2.2 Visão geral em duas colunas separadas por uma linha, com o calendário maior. Verificação: `Components/CalendarioMes.test.tsx`.
- [ ] 2.3 Transações com uma linha por item, no computador e no celular. Verificação: `Components/GestaoTransacoes.test.tsx`.
- [ ] 2.4 Faixas azuis na Fatura do mês, na Análise e nos proventos. Verificação: `Components/CardFatura.test.tsx`, `Components/AnaliseGastos.test.tsx` e `Components/AbaInvestimentos.test.tsx`.

## 3. Outras telas

- [ ] 3.1 Perfil, Gerenciar cartões, Imposto de renda, Usuários e Contato. Verificação: `Components/SecoesEmAbas.test.tsx`, `Pages/Cartao.test.tsx` e `Pages/ContatoPage.test.tsx`.
- [ ] 3.2 Telas sem menu no azul liso, com os tentáculos. Verificação: `Pages/LoginPage.test.tsx`.

## 4. Regras e conferência

- [ ] 4.1 `DESIGN.md` na raiz, citado no `AGENTS.md`. Verificação: `ferramentas/agentes.test.ts`.
- [ ] 4.2 Rodar testes, lint, build e Lighthouse. Como complemento, passar o WAVE em todas as telas, nos modos claro e escuro, e conferir em 320px, 390px, 820px e 1440px.
