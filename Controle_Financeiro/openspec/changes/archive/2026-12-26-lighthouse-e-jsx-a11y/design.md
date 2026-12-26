# Design

## Context

- O Lighthouse não passa do login, e a API de produção não deve receber acesso do CI.
- A nota de desempenho varia: a mesma versão da Visão geral tirou de 77 a 82 no celular.
- O ESLint do projeto é o 9, aceito pelo `jsx-a11y` 6.10.2.

## Goals / Non-Goals

**Goals:**
- Reprovar o PR que piora o site, dizendo a tela, a categoria e o que falhou.
- Não reprovar por variação normal da medida.

**Non-Goals:**
- Medir a API ou o servidor da Vercel.
- Substituir o WAVE. As ferramentas têm regras diferentes.

## Decisions

1. **Medir o build do próprio PR, com uma API fictícia, e não o site publicado.** Assim o problema aparece antes do merge, as telas com login entram e nenhum dado real é usado. A API fictícia parte da que já foi usada na avaliação da Jury.
2. **Pacote `lighthouse` com um script pequeno em `ferramentas/`, e não o Lighthouse CI.** O script precisa só comparar notas; o Lighthouse CI traria mais um pacote e um servidor de relatórios que não serão usados.
3. **Passo dentro do check `build`, e não um check novo.** O `build` já é obrigatório na proteção da main, então a regra vale sem mudar a configuração do GitHub.
4. **Desempenho pela mediana de 3 medidas no celular; 1 medida no computador.** As outras categorias não variam e precisam passar em todas as medidas.
5. **Mínimo de 70 no celular.** Fica 7 pontos abaixo da pior nota medida. Um mínimo de 90 reprovaria o site de hoje. O valor deve ser conferido com as notas do primeiro CI, porque a máquina do GitHub é outra; se ele precisar mudar, o Cauã decide. No primeiro CI as notas do celular foram de 93 a 98; o mínimo aprovado, 70, foi mantido.
6. **Nível `strict` do `jsx-a11y`.** Ele aponta só um erro a mais que o `recommended`.
7. **Corrigir antes de abrir exceção:**
   - Campos: ligar os 6 nomes do login e do cadastro aos campos. As 2 perguntas "Como você pagou?" viram nome de grupo, porque rotulam botões.
   - Modais: o Esc e o clique fora passam a ser escutados fora do elemento, como o `usePainelModal` já faz com o Esc. Um modal que está salvando continua sem fechar.
   - `MonthPicker`, `MiniEvolucao` e `BotaoSegurar`: rever caso a caso, sem mudar o uso.
8. **Exceções permitidas, sempre com o motivo escrito ao lado:**
   - Listas que rolam recebem o foco do teclado de propósito.
   - O código copiado do React Bits (`src/Components/reactBits/`) fica sem as 3 regras que ele quebra, como já acontece com outras regras.
   - Um caso do item 7 em que a correção piore o uso pelo leitor de tela.

## Risks / Trade-offs

- [PR reprovado por variação da medida] → mediana de 3 e margem no mínimo.
- [CI mais demorado] → 5 telas, e não todas.
- [Mudança nos modais quebra o Esc ou o foco] → os testes de cada modal cobrem Esc, clique fora e foco antes da troca.
- [Atualização semanal do Lighthouse muda as notas] → o PR do Dependabot passa pelo mesmo check e mostra a diferença.
