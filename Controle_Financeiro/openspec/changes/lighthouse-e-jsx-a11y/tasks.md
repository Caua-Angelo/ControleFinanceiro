# Tasks

Caminhos a partir de `Front-End/Controle_Financeiro/`.

## 1. Lint de acessibilidade

- [ ] 1.1 Ligar os nomes aos campos no login, no cadastro e em "Como você pagou?". Verificação: `src/Pages/LoginPage.test.tsx`, `src/Pages/RegisterPage.test.tsx`, `src/Components/ModalNovaTransacao.test.tsx` e `src/Components/GestaoTransacoes.test.tsx`.
- [ ] 1.2 Tirar o Esc e o clique fora dos elementos dos modais, sem mudar o comportamento. Verificação: teste de Esc, clique fora e foco no arquivo de teste de cada modal alterado.
- [ ] 1.3 Resolver `MonthPicker`, `MiniEvolucao` e `BotaoSegurar`. Verificação: `src/Components/MonthPicker.test.tsx`, `src/Components/CardEvolucao.test.tsx` e `src/Components/BotaoSegurar.test.tsx`.
- [ ] 1.4 Ligar o `jsx-a11y` no nível `strict`, com as exceções do design. Verificação: `ferramentas/lintAcessibilidade.test.ts`, que passa o lint em um trecho com erro e espera a reprovação.

## 2. Correções para o Lighthouse

- [ ] 2.1 Criar o `robots.txt`. Verificação: `ferramentas/robots.test.ts`.
- [ ] 2.2 Marcar o conteúdo principal nas telas sem menu, uma vez por tela. Verificação: `src/Components/TelaCentral.test.tsx`.

## 3. Lighthouse no CI

- [ ] 3.1 API fictícia com os dados das 5 telas. Verificação: `ferramentas/lighthouse/apiFicticia.test.ts`.
- [ ] 3.2 Comparar as notas com os mínimos e listar o que falhou. Verificação: `ferramentas/lighthouse/notas.test.ts`, com nota igual ao mínimo, abaixo dele, mediana e medida que não terminou.
- [ ] 3.3 Comando `npm run lighthouse` e passo no `frontend.yml`, depois do build. Verificação: `ferramentas/lighthouse/ci.test.ts` confere que o passo existe.

## 4. Conferência geral

- [ ] 4.1 Rodar testes, lint, build e Lighthouse. Como complemento, passar o WAVE nas telas tocadas, nos modos claro e escuro: 0 erros, 0 erros de contraste e 0 alertas.
- [ ] 4.2 Comparar o mínimo de 70 com as notas do primeiro CI e explicar os comandos novos no README.
