# Tasks

Todos os caminhos são relativos a `Front-End/Controle_Financeiro`. Comando de teste: `npm test` (Vitest). Cada tarefa só é marcada com o teste dela escrito e passando.

Mapeamento de cores antigas para tokens (usar nas tarefas do grupo 4):

| Antigo | Novo |
|---|---|
| `#3E5C76` como fundo | `abismo` |
| `#3E5C76` como texto de rótulo | `texto-suave` |
| `#3E5C76` em valores de investimento | `investimento` |
| `#1D2D44`, `#0D1321`, `#2F4F4F`, `text-gray-800` | `abismo` |
| `#748CAB` em bordas | `borda` |
| `#748CAB` em texto | `texto-suave` |
| `#F0EBD8`, `#E8EFED`, `#F5F7F6`, `#D4E2DC`, `#C8D6D1`, `#9DB4AB` (fundos) | `espuma` |
| `#7A9D8F`, `#52796F`, `#648879` | `tinta` |
| `#5A7067`, `#243d3d` | `tinta-escura` (botões) ou `oceano` (hover no cabeçalho) |
| `#86BA90`, `#3E7F54` | `receita` |
| `#C44536`, `#AD675C`, `#6d2a21` | `despesa` |

Resultado da aplicação (20/12/2026): 95 testes Vitest em 18 arquivos passando (o fundo das telas passou de `abismo` para `oceano` a pedido do Cauã, para ficar mais claro), `npm run lint` e `npm run build` sem erros. Tokens extras `receita-clara` e `despesa-clara` (saldo sobre fundo escuro) e `src/theme/coresDoTipo.ts` (investimento nas últimas transações em azul) entraram durante a aplicação; ver design.md.

## 1. Fundação: tokens, fonte e nome

- [x] 1.1 Copiar `sora-latin-wght-normal.woff2` e `OFL.txt` (do pacote `@fontsource-variable/sora` 5.3.1, sem adicioná-lo ao `package.json`) para `src/assets/fonts/` e declarar o `@font-face` em `src/index.css` com `font-display: swap`. Verificar com `src/theme/fonte.test.ts`: o `@font-face` aponta para um arquivo que existe em `src/assets/fonts/`, o CSS não referencia `fonts.googleapis.com` nem outra URL externa e o `package.json` não tem pacote `@fontsource`; complementar com `npm run build` gerando o `.woff2` em `dist/assets`.
- [x] 1.2 Criar o bloco `@theme` em `src/index.css` com os 11 tokens do design e `--font-sans` apontando para Sora; criar `src/theme/cores.ts` com os mesmos valores e `src/theme/marca.ts` com `NOME_MARCA`. Verificar com `src/theme/cores.test.ts`, que lê `index.css` e confere que cada token de `cores.ts` tem o mesmo hex no `@theme`.
- [x] 1.3 Escrever em `src/theme/contraste.test.ts` o cálculo de contraste WCAG e conferir os pares do design (branco/`abismo`, branco/`tinta`, `texto-suave`/branco, `receita`, `despesa` e `investimento` sobre branco, branco/`oceano`) contra 4,5:1; verificar com `npm test`.

## 2. Logo e favicon

- [x] 2.1 Criar `src/Components/OctapodLogo.tsx` reproduzindo `octapod-icone.svg` (desenho aprovado, em `/mnt/project-files/marca/`; sem o bloco `<metadata>`, cores de `cores.ts`, `role="img"`, `aria-label="Octapod"`, prop de tamanho) e `src/Components/Marca.tsx` (logo + `NOME_MARCA`). Verificar com `src/Components/Marca.test.tsx`: renderiza a imagem acessível "Octapod" e o texto "Octapod".
- [x] 2.2 Criar `public/favicon.svg` a partir de `octapod-icone.svg` (sem o bloco `<metadata>`); no `index.html`, usar `<link rel="icon" type="image/svg+xml" href="/favicon.svg">`, `<title>Octapod</title>` e `lang="pt-BR"`. Verificar com `src/test/indexHtml.test.ts`, que lê `index.html` e confere título, idioma e que o favicon aponta para um arquivo existente em `public/`; complementar abrindo `npm run preview` e vendo o ícone na aba.

## 3. Cabeçalho, rodapé, login e cadastro

- [x] 3.1 Em `src/Components/layout.tsx`: usar `Marca` no lugar do `logo.png` e do texto antigo, rodapé com `NOME_MARCA`, cores `abismo`/`oceano`, e adicionar "Cartões" ao menu mobile. Verificar com `src/Components/layout.test.tsx`: mostra "Octapod" no cabeçalho e no rodapé, não mostra "Controle Financeiro", o logo leva a `/`, e com o menu mobile aberto existem os links Resumo, Categorias, Transações, Cartões e o botão Sair.
- [x] 3.2 Em `LoginPage.tsx` e `RegisterPage.tsx`: `Marca` no topo do cartão, fundo `espuma`/`abismo`, botões e foco em `tinta`. Verificar com `src/Pages/LoginPage.test.tsx` e `src/Pages/RegisterPage.test.tsx`: cada tela mostra a imagem "Octapod" e o nome.
- [x] 3.3 Remover `src/assets/logo.png` e `src/assets/icone.png` se não houver mais import; verificar com `npm run build` e `grep -r "logo.png\|icone.png" src` sem resultado.

## 4. Telas com a paleta nova

- [x] 4.1 Migrar `src/Components/Button.tsx` (primary/edit/saveModal em `tinta`, delete em `despesa`, cancelModal e paginação em `espuma`/`abismo`). Verificar com `src/Components/Button.test.tsx`: variantes primary e delete usam as classes `bg-tinta` e `bg-despesa`, e a página atual da paginação usa `bg-abismo`.
- [x] 4.2 Migrar `src/Components/MonthPicker.tsx` e `CustomTooltip.tsx`; verificar com `MonthPicker.test.tsx` passando (ajustando só seletores de classe de cor, se houver).
- [x] 4.3 Migrar `src/Pages/index.tsx` (Resumo), com os gráficos do Recharts usando `cores.ts`. Verificar com `src/Pages/index.test.tsx` estendido: card de receitas com `text-receita`, despesas com `text-despesa`, investimentos com `text-investimento`, saldo negativo com `text-despesa` e positivo com `text-receita`.
- [x] 4.4 Migrar `src/Pages/Transacao.tsx`. Verificar com `src/Pages/Transacao.test.tsx`: uma receita, uma despesa e um investimento da lista aparecem com `text-receita`, `text-despesa` e `text-investimento`.
- [x] 4.5 Migrar `src/Pages/Cartao.tsx` e `src/Pages/Categoria.tsx`. Verificar com `src/Pages/Cartao.test.tsx` e `src/Pages/Categoria.test.tsx`: cada tela renderiza com a API mockada e o botão de adicionar usa `bg-tinta`.

## 5. Guarda e conferência final

- [x] 5.1 Criar `src/test/identidade.test.ts`, que varre `src/**/*.tsx` (sem os testes) e falha se achar hex de cor fora de `src/theme/cores.ts` ou o texto "Controle Financeiro". Verificar com `npm test` passando com a guarda ligada.
- [x] 5.2 Rodar `npm run lint`, `npm test` e `npm run build` sem erros; complementar abrindo login, Resumo, Transações, Cartões e Categorias no `npm run dev` (computador e celular) e conferindo o visual.

## Workflow follow-up

- Cauã revisa o visual no ambiente local antes do commit.
- Commit e push numa branch `feature/identidade-octapod`, PR para a `main` e publicação na Vercel.
- Arquivar a change depois do merge.
