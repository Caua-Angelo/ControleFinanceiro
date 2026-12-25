# Tasks

## 1. Prazo do login

- [ ] 1.1 Mudar o prazo para 7 dias em `ControleFinanceiro.Data/Services/JwtService.cs`. Verificação: `ControleFinanceiro.Test/Unit/Services/JwtServiceTests.cs` (o vencimento fica 7 dias depois da emissão).
- [ ] 1.2 Cobrir na API que um login vencido recebe 401. Verificação: `ControleFinanceiro.Test/Integration/Controllers/DuracaoLoginTests.cs`. A queda dos logins antigos na troca de senha já é coberta por `SessaoAposTrocaSenhaTests.cs`, que precisa continuar passando.

## 2. Conferência geral

- [ ] 2.1 Rodar os testes do back-end, sem erros.
- [ ] 2.2 Depois de publicado, o Cauã abre /versao para confirmar a API no ar e entra de novo no app.
