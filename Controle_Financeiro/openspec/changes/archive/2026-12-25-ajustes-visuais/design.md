# Design

## Context

- O texto de cada parte da barra começa na esquerda e não leva em conta a posição do marcador.
- O fundo da aba é uma camada recortada com `clip-path` arredondado. No Chromium completo, com escala de tela de 100% e 125%, o recorte sai reto. Com escala de 200% ele sai certo, e por isso o defeito passou nas conferências.
- O card de totais nasce sem barra, sem histórico e com um botão só. Quando os dados chegam, ele cresce e empurra o resto da página.

## Goals / Non-Goals

**Goals:**
- Corrigir os quatro pontos sem mudar o desenho das telas.

**Non-Goals:**
- Os outros pontos da avaliação: textos para link compartilhado, resposta dos botões ao mouse, polvo em mais telas e campo de categoria sem nome para leitor de tela.

## Decisions

1. **Texto no lado maior da parte cortada.** Pôr os textos embaixo da barra também resolveria, mas aumentaria o card e mudaria o desenho. A margem fica no texto, porque na parte colorida ela mudaria a proporção da barra.
2. **A palavra some quando o lado maior é estreito**, com a mesma regra de hoje. No exemplo, "21% investido" vira "21%". O nome continua logo abaixo, em "Investimentos".
3. **Camada própria para o fundo da aba** (`will-change: transform`). Foi o que corrigiu o recorte no teste com o site montado. Tirar o `border-radius`, `isolation` e `will-change: clip-path` não corrigiram.
4. **Três cores novas na paleta**: `receita-escura` (#11633F), `despesa-escura` (#AD2B2B) e `investimento-escuro` (#1D5391), só para texto sobre fundo tingido. O azul entrou na implementação: no fim de semana ele dava 4,49. O contraste fica entre 4,87 e 6,18 nas etiquetas do calendário. Mudar as cores atuais afetaria o site todo.
5. **Guardar o lugar, sem imitar os dados.** Blocos cinza-claros no lugar da barra e do histórico, e os botões já visíveis, mas desligados até poderem ser usados.

## Risks / Trade-offs

- [A frase do limite só aparece com os dados, então ainda há um movimento pequeno] → no rascunho, o pulo medido no celular caiu de 0,162 para 0,010. A meta é 0,05.
- [Quem não tem receita no mês vê o lugar da barra sumir] → acontece só em mês sem receita.
- [O jsdom não desenha a tela, então o teste não vê o canto quadrado] → o teste confere a classe da camada, e a conferência na tela é feita com escala de 100% e 125%.
