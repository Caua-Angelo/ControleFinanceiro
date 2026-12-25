# Proposal

## Why

Na hora de declarar o imposto de renda, a pessoa precisa juntar os proventos de cada ativo, as vendas de cada mês e os gastos que dão desconto. Tudo isso já está no Octapod, mas espalhado em centenas de lançamentos.

## What Changes

- Nova tela "Imposto de renda", aberta por um botão ao lado de "Exportar" na Visão geral. A pessoa escolhe o ano.
- **Proventos:** total do ano por ativo.
- **Vendas:** total de cada mês, com aviso nos meses que passam de R$ 20 mil e no ano que passa de R$ 40 mil.
- **Despesas dedutíveis:** gastos de Saúde e Educação. A pessoa desmarca o que não dá desconto, como remédio de farmácia e curso livre.
- **Outros valores do ano:** salário e demais receitas, e aportes em Previdência, só para conferir com os informes.
- Botões para baixar o resumo em Excel ou PDF.

O resumo é uma ajuda para preencher e conferir. Ele não calcula imposto nem substitui os informes da empresa, dos bancos e da corretora.

## Capabilities

### New Capabilities

- `resumo-imposto-renda`: juntar, por ano, os lançamentos que interessam para a declaração.

### Modified Capabilities

Nenhuma.

## Impact

- **Front-End**: nova página `Pages/ImpostoDeRenda.tsx`, novo `Utils/impostoDeRenda.ts`, botão em `Components/FaixaTotais.tsx`, rota em `app.tsx` e geração dos arquivos com os pacotes que já existem.
- **Back-End, banco e pacotes**: nenhuma mudança. Não há script para rodar.
- **Fora do escopo**: lucro ou prejuízo das vendas, preço médio, posição em 31/12 (ficha Bens e Direitos), cálculo do imposto ou da restituição, DARF e arquivo para importar no programa da Receita.
