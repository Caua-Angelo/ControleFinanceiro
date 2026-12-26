# Design

## Context

- `public/tema.js` lê o `localStorage` antes de a página aparecer. A resposta da API chega depois disso.
- A API no plano grátis do Render pode levar quase um minuto para responder ao primeiro pedido.

## Goals / Non-Goals

**Goals:**
- Mesma escolha em todos os aparelhos da conta.
- Clique com efeito imediato, sem esperar a API.

**Non-Goals:**
- Opções Claro, Escuro e Sistema.
- Mudar o tema na hora em outro aparelho já aberto: ele acompanha na próxima abertura do site.

## Decisions

1. **Coluna `Tema` que aceita vazio, e não um padrão "claro".** Vazio significa "nunca escolheu" e mantém o modo do aparelho.
2. **Rota própria para gravar.** O `PUT /me` exige nome e data de nascimento, que o botão não tem.
3. **Leitura no cabeçalho das telas com login, e não no login.** Assim vale também para quem já está conectado há dias.
4. **Escolha que não chegou à API fica marcada no navegador** e é enviada na próxima abertura, em vez de ser trocada pelo tema antigo da conta. Um novo login apaga a marca, para ela não ir parar em outra conta.
5. **Um envio por vez, e o último clique vence.** Uma resposta da API que chega depois de um clique é ignorada.
6. **Falha ao gravar não mostra aviso.** O tema já mudou na tela e será enviado depois.

## Risks / Trade-offs

- [API publicada antes da coluna existir derruba o login] → o script roda antes do merge; ele só adiciona uma coluna vazia e a API atual continua funcionando.
- [Primeira abertura em um aparelho novo pode mudar de cor logo depois do login] → acontece uma vez; depois a cópia do navegador já está certa.
- [Em um navegador compartilhado, uma conta sem tema recebe o que está na tela] → um clique troca.
