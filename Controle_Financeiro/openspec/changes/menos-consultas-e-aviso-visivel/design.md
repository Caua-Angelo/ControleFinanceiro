# Design

## Decisions

1. **Guardar na camada dos serviços, em memória.** As leituras de transações, compras parceladas, cartões, categorias, limites, metas e conta passam por uma função que devolve a resposta guardada, se tiver menos de 1 minuto. As telas não precisam saber disso.
2. **Qualquer gravação descarta tudo.** O descarte fica no `ApiService`, para todo POST, PUT, PATCH e DELETE, quando ele começa e quando termina, com sucesso ou erro. É mais simples e seguro do que decidir o que cada gravação afeta. Uma leitura que começou antes do descarte não é guardada.
3. **Só respostas com sucesso são guardadas.** Depois de uma falha, a próxima tela tenta de novo.
4. **Consultas iguais ao mesmo tempo viram uma só.**
5. **Importar extrato e conferir a confirmação do e-mail sempre buscam de novo.** O extrato compara com o que já existe para não lançar repetido, então não pode usar uma lista de 1 minuto atrás. O e-mail é confirmado em outra aba ou aparelho, e a janela espera por isso.
6. **A versão da API e as recorrentes ficam de fora.** A lista de recorrentes depende de a API ter lançado as vencidas.
7. **Apagar junto com a sessão.** `limparSessao` descarta a memória, e a resposta guardada leva a conta que a pediu.
8. **A hora dos dados é a da resposta,** e não a da reutilização, para "Dados de 26/12 às 14:30" continuar verdadeiro.
9. **1 minuto.** Cobre o vai e vem entre telas. Um prazo maior quase não economiza mais e atrasa o que foi lançado em outro aparelho.
10. **Aviso em etiqueta.** Fundo escuro e texto branco nos dois modos, texto de 14 px, posicionado sobre a borda do quadro das abas sem empurrar o conteúdo nem cobrir botão. Continua sendo uma região `status`. O ícone é decorativo e só gira sem `prefers-reduced-motion`. "Dados de ..." usa a mesma etiqueta, sem ícone.
11. **Mínimo de 1 segundo.** Vale só para o aviso. Os números e os botões são atualizados assim que a API responde.

## Alternatives

- **Biblioteca de cache (TanStack Query):** faz mais do que o necessário, aumenta o primeiro download e exigiria reescrever as telas.
- **Guardar as respostas no navegador pela API (`Cache-Control`):** o site não conseguiria descartar depois de uma mudança.
- **Uma consulta única na abertura:** medida e descartada, como está na proposta.

## Risks / Trade-offs

- **Mudança feita em outro aparelho demora até 1 minuto** → F5 busca na hora.
- **Uma tela alterar a lista guardada e afetar outra** → as telas não alteram as listas recebidas, e um teste congela as respostas para garantir isso.
