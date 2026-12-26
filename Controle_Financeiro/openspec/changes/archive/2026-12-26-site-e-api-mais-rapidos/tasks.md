# Tasks

Caminhos do site a partir de `Front-End/Controle_Financeiro/`; da API, a partir de `Back-End/`.

## 1. API

- [x] 1.1 Criar `/api/saude`. Verificação: `ControleFinanceiro.Test/Integration/Controllers/SaudeControllerTests.cs` confere o 204 sem login e que nenhuma consulta vai ao banco.
- [x] 1.2 Guardar a permissão do navegador por 2 horas. Verificação: `ControleFinanceiro.Test/Integration/Controllers/ProtecoesHttpTests.cs`, com endereço permitido e não permitido.
- [x] 1.3 Compilar com ReadyToRun no `Dockerfile`. Verificação: `ControleFinanceiro.Test/Unit/Repositorio/DockerfileTests.cs`; como complemento, montar a imagem e repetir a medida do tempo de ligar.
- [x] 1.4 Escrever `ControleFinanceiro.Data/Migrations/Scripts/ManterApiAcordada.sql`. Verificação: `ControleFinanceiro.Test/Unit/Repositorio/ManterApiAcordadaTests.cs` confere endereço, intervalo menor que 15 minutos, espera e limpeza.

## 2. Site

- [x] 2.1 Colocar o script do tema na página e o hash na política de conteúdo. Verificação: `ferramentas/temaNaPagina.test.ts` e `ferramentas/politicaDeConteudo.test.ts`.
- [x] 2.2 Adiantar a fonte. Verificação: `ferramentas/adiantarFonte.test.ts`.
- [x] 2.3 Guardar os arquivos de `/assets` e tirá-los do redirecionamento. Verificação: `ferramentas/vercel.test.ts`; como complemento, conferir em produção um arquivo que existe e um que não existe.

## 3. Conferência geral

- [x] 3.1 Rodar testes, lint, build e Lighthouse, sem baixar nenhuma nota. Passar o WAVE no login e na Visão geral, nos modos claro e escuro: 0 erros, 0 erros de contraste e 0 alertas.
- [x] 3.2 Repetir as medidas da proposta e anotar o resultado.
- [x] 3.3 Depois da publicação, conferir `/api/saude`, o Cauã rodar o script e conferir que a API não dorme. Conferido em 26/12: depois de 26 minutos sem chamada da nossa parte, respondeu em 0,36 s.
