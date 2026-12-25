# Design

## Context

- A maioria dos botões já muda de cor com o mouse, mas de um roxo para outro quase igual, ou de branco para quase branco.
- O filtro de tipo e o "Limpar" da barra não mudam nada na aba Cartões.
- A lista de transações começa vazia, e por isso diz "Nenhum lançamento" antes de os dados chegarem.

## Goals / Non-Goals

**Goals:**
- Corrigir o pulo e deixar as telas mais claras de usar, sem mudar o desenho geral.

**Non-Goals:**
- Tempo de abertura no celular (etapa 2) e polvo e ideias novas de desenho (etapa 3).

## Decisions

1. **Duas classes no `index.css`**, `botao-cheio` e `botao-contorno`, usadas por todos os botões. Mexer em cada botão separado deixaria reações diferentes. Só valem em aparelho com mouse e não valem em botão desligado.
2. **Com movimento reduzido, só a cor e a sombra mudam.** O botão não sai do lugar.
3. **Contagem numa linha própria só no celular.** No computador ela cabe ao lado dos botões e não empurra nada.
4. **Fica o "Mês da fatura", sai o seletor da barra.** O da fatura aceita meses futuros, e o da barra não. Ao voltar para outra aba, o Período está onde a pessoa deixou.
5. **O dia do calendário é lido pelo próprio conteúdo**, com a data por extenso escondida na frente. Assim o leitor de tela também ouve os lançamentos.
6. **Editar e Excluir continuam com texto no celular.** Trocar por ícones economizaria mais espaço, mas Excluir precisa ser segurado e o texto ajuda a entender.
7. **Endereço fixo na imagem do link compartilhado.** WhatsApp e outros exigem o endereço completo. Se o site mudar de domínio, é preciso trocar no `index.html`.

## Risks / Trade-offs

- [Fatura com muitas compras deixa a aba Cartões comprida no celular] → o extrato é a última coisa da tela, e rolar a página é mais fácil que rolar dentro do card.
- [O jsdom não mede altura nem posição] → os testes conferem as classes e os textos. O pulo e as alturas são medidos no navegador.
