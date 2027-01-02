# Proposal

## Why

O Cauã pediu, em 02/01/2027, para melhorar a navegação do site. Numa cópia com dados inventados, cinco pontos atrapalham o uso de todo dia:

- No celular, as abas e o "+ Nova transação" somem ao rolar, e a Visão geral tem mais de três telas de altura.
- Trocar de aba com a página rolada abre a aba nova já rolada.
- No celular, a primeira transação da aba Transações só aparece depois de rolar mais de uma tela.
- No Perfil, em "Gerenciar cartões" e no Imposto de renda, as abas somem.
- O filtro de tipo fica salvo. Quem deixou em "Receitas" volta outro dia e vê as despesas como R$ 0,00.

## What Changes

- **Menu embaixo no celular**: barra fixa com Geral, Transações, "+", Cartões, Análise e Invest. Ela substitui as abas do cabeçalho e os botões "+ Nova transação" do celular. Na Visão geral, o ⋯ passa para a linha do mês.
- **Cada tela abre no topo** ao trocar de aba ou seguir um link do site.
- **Filtros recolhidos em Transações no celular**: ficam à vista a busca e um botão "Filtros", que mostra a categoria, a ordem e o "Limpar".
- **Abas em todas as telas com o cabeçalho do site**: Perfil, Gerenciar cartões, Imposto de renda, Contato e Usuários. Ao voltar por uma aba, o mês escolhido continua.
- **O filtro de tipo começa em "Todos"** em cada visita. Ao trocar de aba do Resumo, ele continua valendo, como hoje.

## Capabilities

### New Capabilities

Nenhuma.

### Modified Capabilities

- `layout-telas`: menu embaixo no celular, abas em todas as telas e abertura no topo.
- `resumo-calendario-abas`: abas, botão de cadastro e filtros no celular.
- `resumo-filtro-mensal`: mês mantido ao passar por outra tela e filtro de tipo sem memória entre visitas.

## Impact

- **Front-End**: `Components/layout.tsx`, `Components/AbasResumo.tsx`, `Components/GestaoTransacoes.tsx`, `Pages/index.tsx`, `Pages/PrivacidadePage.tsx` e um componente novo para o menu de baixo. Nenhum pacote novo.
- **Back-End e banco**: nada muda, e não há script para rodar.
- **Privacidade**: a política diz que os filtros ficam no navegador. O texto e a data mudam, porque o filtro de tipo deixa de ficar.

## Fora do escopo

- Os itens 6 a 10 da lista de 02/01/2027: ordem da aba Cartões no celular, números que levam à lista, guardar a busca, mês na lista "Todo mês" e reunir as ferramentas.
- A página Versão, que não usa o cabeçalho do site.
- O logo, que continua abrindo a Visão geral no mês corrente.
