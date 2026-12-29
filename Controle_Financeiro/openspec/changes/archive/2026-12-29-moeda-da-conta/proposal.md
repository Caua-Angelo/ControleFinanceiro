# Proposal

## Why

O Octapod só mostra valores em real. O Cauã quer que cada pessoa escolha a moeda que usa no site, como dólar e euro, para quem vive fora do Brasil ou controla o dinheiro em outra moeda.

## What Changes

- O Perfil ganha um campo **Moeda**, com real, dólar americano, euro e libra esterlina. Começa em real.
- A escolha fica gravada na conta e vale em todos os aparelhos, como o tema.
- Todos os valores das telas com login, dos gráficos, dos campos de valor e das exportações em PDF passam a usar o símbolo e o formato da moeda escolhida.
- A troca muda só a exibição: os números guardados não mudam e nada é convertido por cotação. Quem usa outra moeda já lança os valores nela.
- O e-mail de lembrete da fatura usa a moeda da conta.
- O Imposto de Renda continua sempre em reais, porque a declaração é em reais.
- As telas sem login, como o Conheça, continuam em reais.
- Os números continuam no formato brasileiro, com vírgula nos centavos: "US$ 1.234,56", "€ 1.234,56".

## Capabilities

### New Capabilities

- `moeda`: escolha da moeda da conta e formatação dos valores nela.

### Modified Capabilities

Nenhuma.

## Impact

- **Banco**: coluna nova `Moeda` em `Usuario`, vazia nas contas atuais (vazia vale real). O script do Supabase precisa rodar antes do merge.
- **Back-End**: `GET /api/usuarios/me` devolve `moeda`, e `PUT /api/usuarios/me/moeda` grava. O e-mail de lembrete formata na moeda da conta.
- **Front-End**: `Utils/formatarValor.ts`, `Utils/eixoMoeda.ts` e `Utils/valorEmReais.ts` passam a ler a moeda da conta; um arquivo novo, `Utils/moeda.ts`; campo no `Perfil`.
- **Privacidade**: o site passa a guardar a moeda escolhida; `PrivacidadePage.tsx` e `README.md` atualizados.
- **Testes**: xUnit e Vitest em cada tarefa.

## Fora do escopo

- Converter valores pela cotação.
- Moeda diferente por conta bancária, cartão ou lançamento.
- Outras moedas além das quatro da lista, que podem entrar depois sem mudar o banco.
