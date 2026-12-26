# Tasks

Caminhos a partir de `Front-End/Controle_Financeiro/`.

## 1. Reaproveitar respostas

- [x] 1.1 Criar `src/Services/respostasRecentes.ts` e usar nas leituras dos serviços. Verificação: `src/Services/respostasRecentes.test.ts`, com prazo de 1 minuto, falha, consultas iguais ao mesmo tempo, leitura atrasada por uma gravação e troca de conta.
- [x] 1.2 Descartar em toda gravação e ao limpar a sessão. Verificação: `src/Services/ApiService.test.ts` e `src/Services/AuthService.test.ts`.
- [x] 1.3 Importar extrato e conferir a confirmação do e-mail buscam sempre de novo. Verificação: `src/Components/ModalImportar.test.tsx` e `src/Components/ModalConfirmarEmail.test.tsx`.
- [x] 1.4 Contar as consultas ao ir e voltar entre as telas, com respostas congeladas. Verificação: `src/app.consultas.test.tsx`.

## 2. Aviso

- [x] 2.1 Etiqueta maior com ícone, parada para quem prefere menos movimento, e tempo mínimo de 1 segundo. Verificação: `src/Components/AvisoDeAtualizacao.test.tsx` e `src/Pages/index.abas.test.tsx`.

## 3. Conferência geral

- [x] 3.1 Testes, lint, build e Lighthouse no CI, sem baixar nenhuma nota. WAVE com 0 erros, 0 de contraste e 0 alertas nas 4 abas, em Gerenciar cartões e em Imposto de renda, com o aviso na tela, nos modos claro e escuro.
- [x] 3.2 Repetir a contagem do passeio pelas telas no navegador, antes e depois. Resultado: 37 consultas antes e 8 depois, todas na abertura.
