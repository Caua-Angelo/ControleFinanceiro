# Tasks

## 1. Regras do resumo

- [x] 1.1 Criar `Utils/impostoDeRenda.ts` com proventos por ativo, vendas por mês, outros valores e anos disponíveis. Verificação: novo `Utils/impostoDeRenda.test.ts` (soma por ativo, virada do ano, ano inicial, limites de R$ 20 mil e R$ 40 mil).
- [x] 1.2 Reunir os limites por ano, com a data da conferência. Verificação: `Utils/impostoDeRenda.test.ts` (ano sem limite cadastrado).
- [x] 1.3 Conferir na Receita a regra da compra no cartão na virada do ano e montar as despesas dedutíveis. Verificação: `Utils/impostoDeRenda.test.ts` (fatura no ano seguinte, parcela, limite da Educação).
- [x] 1.4 Guardar as marcas no navegador, por conta. Verificação: novo `Utils/gastosDesmarcados.test.ts` (reabrir, outra conta, valor inválido).

## 2. Tela

- [x] 2.1 Criar `Pages/ImpostoDeRenda.tsx` e a rota `/imposto-de-renda`, só para quem está logado. Verificação: novo `Pages/ImpostoDeRenda.test.tsx` (totais, desmarcar, avisos, vazio, falha ao carregar, olhinho).
- [x] 2.2 Colocar o botão na Visão geral. Verificação: `Components/FaixaTotais.test.tsx` e `Pages/index.abas.test.tsx`.

## 3. Arquivos

- [x] 3.1 Gerar o Excel e o PDF do resumo. Verificação: novo `Utils/exportarImposto.test.ts`, que abre os dois arquivos e confere os totais, os avisos e os gastos desmarcados.

## 4. Conferência geral

- [x] 4.1 Rodar `npm test`, `npm run lint` e `npm run build`, sem erros. Como complemento, conferir a tela e os arquivos no build de produção, em 390px e 1440px.
