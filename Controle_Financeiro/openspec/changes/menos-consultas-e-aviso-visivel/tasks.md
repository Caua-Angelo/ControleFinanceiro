# Tasks

Caminhos a partir de `Front-End/Controle_Financeiro/`.

## 1. Reaproveitar respostas

- [ ] 1.1 Criar `src/Services/respostasRecentes.ts` e usar nas leituras dos serviços. Verificação: `src/Services/respostasRecentes.test.ts`, com prazo de 1 minuto, falha, consultas iguais ao mesmo tempo, leitura atrasada por uma gravação e troca de conta.
- [ ] 1.2 Descartar em toda gravação e ao limpar a sessão. Verificação: `src/Services/ApiService.test.ts` e `src/Services/AuthService.test.ts`.
- [ ] 1.3 Importar extrato busca sempre de novo. Verificação: `src/Components/ModalImportar.test.tsx`.
- [ ] 1.4 Contar as consultas ao ir e voltar entre as telas, com respostas congeladas. Verificação: `src/app.consultas.test.tsx`.

## 2. Aviso

- [ ] 2.1 Etiqueta maior com ícone, parada para quem prefere menos movimento, e tempo mínimo de 1 segundo. Verificação: `src/Components/AvisoDeAtualizacao.test.tsx` e `src/Pages/index.abas.test.tsx`.

## 3. Conferência geral

- [ ] 3.1 Testes, lint, build e Lighthouse no CI, sem baixar nenhuma nota. WAVE com 0 erros, 0 de contraste e 0 alertas nas 4 abas, em Gerenciar cartões e em Imposto de renda, com o aviso na tela, nos modos claro e escuro.
- [ ] 3.2 Repetir a contagem do passeio pelas telas no navegador, antes e depois.
