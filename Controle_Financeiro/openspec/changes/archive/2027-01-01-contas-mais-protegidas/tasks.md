# Tasks

## 1. Contas

- [x] 1.1 Trocar a senha no Perfil ou pelo link cancela os links de troca de e-mail em aberto, e os links de outras contas não mudam. Verificação: `Integration/Controllers/TrocaEmailControllerTests.cs`.
- [x] 1.2 A primeira ligação com o Google apaga a senha, encerra os outros logins e cancela a troca de e-mail em aberto; quem já tinha ligado não muda. Ajustar também a regra na change `login-google`, que ainda não foi arquivada. Verificação: `Integration/Controllers/LoginGoogleTests.cs`.
- [x] 1.3 Limite de 5 e-mails de confirmação por conta e de 20 por IP em 24 horas, ajustáveis pelo ambiente. Verificação: `Unit/Services/ConfirmacaoEmailServiceTests.cs` e `Integration/Controllers/LimiteConfirmacaoTests.cs`.

## 2. Pedidos grandes

- [x] 2.1 Recusar com 413 os pedidos acima de 1 MB, e aceitar uma importação de 500 linhas com os maiores textos permitidos. Verificação: `Integration/Controllers/TamanhoDoPedidoTests.cs`, com a API num servidor Kestrel de verdade.
- [x] 2.2 Ler o conteúdo para o log só no erro, até 16 KB, com os campos sensíveis mascarados como hoje. Verificação: `Unit/Middlewares/ExceptionMiddlewareTests.cs`.

## 3. Conferência geral

- [x] 3.1 Atualizar o README no que ele descrever destes limites. Verificação: `ferramentas/readme.test.ts`.
- [x] 3.2 Rodar os testes da API. O site não muda.
