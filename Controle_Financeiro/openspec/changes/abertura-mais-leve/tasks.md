# Tasks

- [x] 1.1 Baixar as janelas e as abas Transações, Análise e Investimentos depois que a tela aparece, sem piscar nem pular ao abrir. Verificação: `src/Pages/index.abas.test.tsx`, `src/Pages/index.novaTransacao.test.tsx`, `src/Utils/baixarDepois.test.tsx` e `src/test/carregamento.test.ts`.
- [x] 1.2 Pôr as bibliotecas num arquivo próprio, sem espalhar o resto em muitos arquivos pequenos. Verificação: `ferramentas/dividirCodigo.test.ts`, que monta o site duas vezes, com uma mudança no meio, e confere que o arquivo das bibliotecas é o mesmo.
- [x] 1.3 Limitar o tamanho do código da abertura num teste, para ele não voltar a crescer sem ninguém ver. Verificação: `ferramentas/dividirCodigo.test.ts`.
- [x] 1.4 Medir as três situações de novo, rodar lint, testes, build e Lighthouse, e passar o WAVE na Visão geral, nas três abas e nas janelas, nos modos claro e escuro.
