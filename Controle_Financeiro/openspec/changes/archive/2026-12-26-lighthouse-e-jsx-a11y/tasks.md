# Tasks

Caminhos a partir de `Front-End/Controle_Financeiro/`.

## 1. Lint de acessibilidade

- [x] 1.1 Ligar os nomes aos campos no login, no cadastro e em "Como você pagou?". Verificação: `src/Pages/LoginPage.test.tsx`, `src/Pages/RegisterPage.test.tsx`, `src/Components/ModalNovaTransacao.test.tsx` e `src/Components/GestaoTransacoes.test.tsx`.
- [x] 1.2 Tirar o Esc e o clique fora dos elementos dos modais, sem mudar o comportamento. Verificação: `src/Utils/useDialogo.test.tsx`, `src/Components/ModalEvolucao.test.tsx`, `src/Components/GastosPorCategoria.test.tsx` e o teste de Esc de cada modal alterado.
- [x] 1.3 Resolver `MonthPicker`, `MiniEvolucao` e `BotaoSegurar`. Verificação: `src/Components/MonthPicker.test.tsx`, `src/Pages/index.abas.test.tsx` e `src/Components/BotaoSegurar.test.tsx`.
- [x] 1.4 Ligar o `jsx-a11y` no nível `strict`, com as exceções do design. Verificação: `ferramentas/lintAcessibilidade.test.ts`, que passa o lint em um trecho com erro e espera a reprovação.

## 2. Correções para o Lighthouse

- [x] 2.1 Criar o `robots.txt`. Verificação: `ferramentas/robots.test.ts`.
- [x] 2.2 Marcar o conteúdo principal nas telas sem menu, uma vez por tela. Verificação: `src/Components/TelaCentral.test.tsx`.

- [x] 2.3 Resolver os avisos do WAVE nas telas tocadas: letra do botão "Cancelar", "%" do medidor das metas, textos só para leitor de tela, dicas repetidas e possíveis títulos. Verificação: `src/Components/Button.test.tsx`, `src/Components/CardMetas.test.tsx`, `src/Components/ModalConfirmarEmail.test.tsx`, `src/Pages/LoginPage.test.tsx`, `src/Pages/NaoEncontradaPage.test.tsx` e `src/Pages/Transacao.test.tsx`.

## 3. Lighthouse no CI

- [x] 3.1 API fictícia com os dados das 5 telas. Verificação: `ferramentas/lighthouse/apiFicticia.test.ts` e `ferramentas/lighthouse/servidor.test.ts`.
- [x] 3.2 Comparar as notas com os mínimos e listar o que falhou. Verificação: `ferramentas/lighthouse/notas.test.ts`, com nota igual ao mínimo, abaixo dele, mediana e medida que não terminou.
- [x] 3.3 Comando `npm run lighthouse` e passo no `frontend.yml`, depois do build. Verificação: `ferramentas/lighthouse/ci.test.ts` confere que o passo existe.

## 4. Conferência geral

- [x] 4.1 Rodar testes, lint, build e Lighthouse. Como complemento, passar o WAVE nas telas tocadas, nos modos claro e escuro: 0 erros, 0 erros de contraste e 0 alertas.
- [x] 4.2 Comparar o mínimo de 70 com as notas do primeiro CI e explicar os comandos novos no README.
