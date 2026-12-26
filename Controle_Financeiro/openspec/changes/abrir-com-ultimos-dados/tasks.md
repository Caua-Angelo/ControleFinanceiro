# Tasks

Caminhos a partir de `Front-End/Controle_Financeiro/`.

## 1. Cópia dos dados

- [x] 1.1 Criar `src/Utils/ultimosDados.ts`, que lê, grava e apaga a cópia. Verificação: `src/Utils/ultimosDados.test.ts`, com outra conta, formato antigo, cópia estragada, falta de espaço e navegador sem `localStorage`.
- [x] 1.2 Limpar login e cópia numa função só, usada ao sair, no login vencido, no 401, na nova senha e no novo login. Verificação: `src/Services/AuthService.test.ts`, `src/Services/ApiService.test.ts`, `src/Components/layout.test.tsx` e `src/Pages/RedefinirSenhaPage.test.tsx`.

## 2. Telas

- [x] 2.1 `useLancamentos`, `useLimites` e `CardMetas` começam pela cópia e gravam a resposta completa. Verificação: `src/Pages/index.abas.test.tsx`, com a API demorando, falhando e devolvendo dados diferentes.
- [x] 2.2 Mostrar "Atualizando..." e, na falha, a data dos dados. Verificação: `src/Pages/index.abas.test.tsx`.
- [x] 2.3 Exportar, definir limites e Recorrentes esperam a API. Verificação: `src/Pages/index.abas.test.tsx`.
- [x] 2.4 `GastosPorCategoria` e `AnaliseGastos` recebem as categorias da página. Verificação: testes dos dois componentes e contagem das consultas em `src/Pages/index.abas.test.tsx`.

## 3. Conferência geral

- [x] 3.1 Testes, lint, build e Lighthouse no CI, sem baixar nenhuma nota. WAVE com 0 erros, 0 de contraste e 0 alertas na Visão geral, em Transações, Cartões e Análise, atualizando e com falha, nos modos claro e escuro.
- [x] 3.2 Medir o tempo até os números aparecerem, antes e depois, com a mesma simulação de rede. Resultado com 150 ms de atraso: 1,39 s na primeira visita e 1,10 s nas seguintes, sem esperar a API.
