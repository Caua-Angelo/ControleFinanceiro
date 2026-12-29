# Design

## Context

- Hoje o real está fixo em `formatarValor` (`currency: "BRL"`), em `formatarEixoMoeda` ("R$ 1,5 mil"), nos campos de valor (`atributosDoValor` com o prefixo "R$ "), em `VALOR_OCULTO` ("R$ ••••"), em cerca de 27 textos "R$" de componentes e em `EmailSenders.Reais` na API.
- O tema já é uma escolha gravada na conta, com cópia no navegador (`Utils/temaDaConta.ts`). A moeda segue o mesmo caminho.

## Goals / Non-Goals

**Goals:**
- Um lugar só que sabe a moeda da conta, e todos os valores passando por ele.
- Mesma escolha em todos os aparelhos.

**Non-Goals:**
- Conversão por cotação e serviço externo de câmbio.
- Moeda por lançamento.
- Trocar o formato dos números para o do país da moeda.

## Decisions

1. **Coluna `Moeda` com o código ISO 4217 (`BRL`, `USD`, `EUR`, `GBP`), que aceita vazio.** Vazio vale `BRL`, então nenhuma conta atual muda. A API recusa código fora da lista com 400.
2. **Rota própria `PUT /api/usuarios/me/moeda`,** como a do tema, porque o `PUT /me` exige nome e data de nascimento.
3. **Moeda guardada num módulo do site (`Utils/moeda.ts`), lida por `formatarValor` e pelos demais formatadores.** Os componentes não recebem a moeda por parâmetro: trocar 30 assinaturas abriria espaço para esquecer um valor. Uma cópia fica no `localStorage`, para a tela abrir já na moeda certa.
4. **Formato `pt-BR` com a moeda escolhida** (`Intl.NumberFormat("pt-BR", { currency })`), o que dá "US$ 1.234,56" e "€ 1.234,56". O símbolo dos campos e do eixo vem do mesmo `Intl`, sem tabela à mão.
5. **Imposto de Renda e telas sem login fixam `BRL`,** passando a moeda direto ao formatador.
6. **Quando a moeda da conta chega diferente da cópia do navegador, a tela é montada de novo,** para os gráficos e os totais já desenhados mudarem de símbolo. Isso só acontece no primeiro acesso de um aparelho. A troca no Perfil não monta o Perfil de novo: as outras telas já abrem com a moeda nova.
7. **No PDF, o euro sai como "EUR".** As fontes padrão do jsPDF só têm o Latin-1, e o "€" fica fora dele. Real, dólar e libra saem com o símbolo.
8. **A cópia do navegador sai junto com o login** (`limparSessao`), para a próxima conta não abrir com a moeda da anterior.

## Risks / Trade-offs

- [Pessoa troca a moeda achando que os valores serão convertidos] → o campo no Perfil diz "Muda só o símbolo. Os valores lançados não são convertidos."
- [API publicada antes da coluna existir derruba o login] → o script roda antes do merge; ele só adiciona uma coluna vazia.
- [Algum "R$" escrito à mão escapa] → teste que procura "R$" fora dos formatadores e do Imposto de Renda.
