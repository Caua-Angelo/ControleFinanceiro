# Design

## Context

- `AuthService.RegisterAsync` grava a conta e não envia nada. A `RegisterPage` vai para `/transacao`, que devolve a pessoa ao login porque ela ainda não tem JWT.
- A recuperação de senha já tem o que esta change precisa: token de 256 bits guardado como SHA-256, fila em memória com worker, `IEmailSender` (SMTP do Brevo, porta 2525 em produção) e token no fragmento da URL.
- As migrations de produção são aplicadas à mão no SQL Editor do Supabase, antes do merge. Nesse intervalo, a versão antiga da API roda com o banco novo.
- O plano grátis do Brevo envia 300 e-mails por dia, somando confirmação e recuperação.

## Goals / Non-Goals

**Goals:**
- Só quem tem acesso à caixa de entrada consegue usar a conta.
- Ninguém que já usa o site é barrado pelo deploy.
- Cadastro em massa não derruba a recuperação de senha.

**Non-Goals:**
- Impedir contas criadas com e-mails descartáveis. A confirmação encarece o abuso, mas não o elimina.

## Decisions

### 1. Coluna `ConfirmacaoPendenteDesde`, nula quando não há pendência
A coluna guarda a data do cadastro enquanto falta confirmar e volta a nulo na confirmação.
- As contas atuais ficam com nulo na migration, ou seja, liberadas, sem `UPDATE`.
- Conta criada pela API antiga entre a migration e o deploy também fica com nulo e não é barrada.
- **Alternativa descartada:** `EmailConfirmadoEm`. Exigiria preencher as contas atuais, e as criadas nesse intervalo ficariam trancadas.

### 2. Bloquear no login, e não em cada rota
Conta pendente nunca recebe JWT, então as outras rotas não precisam conferir nada. A senha é verificada antes: só quem acerta a senha recebe 403 com "Confirme seu e-mail para entrar. Enviamos um link para a sua caixa de entrada.". Assim, o login não revela quais e-mails têm conta pendente.
- **Alternativa descartada:** deixar entrar com um aviso. Manteria aberta a porta para encher o banco com e-mail falso.

### 3. Tabela própria `TokenConfirmacaoEmail`
Mesma estrutura de `TokenRecuperacaoSenha`: hash com índice único, criação, validade, uso e FK com cascade. Gerar o token e calcular o hash passam para uma classe comum.
- **Por que não reaproveitar a tabela atual:** o link de confirmação vale 24 horas e o de senha vale 30 minutos. Separados, um nunca serve no lugar do outro, mesmo se uma consulta esquecer o filtro.
- O script do Supabase liga o RLS na tabela nova, como foi feito na de recuperação.

### 4. Botão na tela de confirmação
O link é `<Frontend:BaseUrl>/confirmar-email#token=<token>`. A tela tira o token da URL e só chama a API quando a pessoa clica em "Confirmar e-mail". Filtros de e-mail abrem links sozinhos e poderiam confirmar uma conta que a pessoa não criou. Depois de confirmar, ela vai para o login com "E-mail confirmado. Agora é só entrar.".

### 5. E-mail já usado por uma conta pendente
O cadastro continua respondendo 409 "E-mail já cadastrado.", como pede a spec atual. Se alguém cadastrou o e-mail de outra pessoa, o dono usa "Esqueci minha senha": a troca confirma o e-mail, define a senha dele e invalida a de quem cadastrou.
- **Alternativa descartada:** o segundo cadastro substituir os dados do primeiro. Qualquer pessoa poderia trocar a senha de uma conta pendente alheia.

### 6. Uma fila para os dois tipos de e-mail
A fila passa a levar o tipo do pedido (recuperação ou confirmação) e o e-mail. O cadastro grava a conta, enfileira e responde 201, sem esperar o Brevo. Se a API reiniciar antes do envio, a pessoa pede o reenvio.

### 7. Limites de envio
- Por IP: 5 reenvios a cada 15 minutos, com uma contagem própria.
- Por conta: 3 e-mails por hora, contando o do cadastro.
- No total: 200 em 24 horas, contados na tabela de tokens, e por isso resistentes a reinício. Sobram pelo menos 100 dos 300 do Brevo para a recuperação de senha. Ajustável por `ConfirmacaoEmail__LimiteDiario`.

### 8. Limpeza sem agendador
Ao processar o e-mail de um cadastro, o worker apaga as contas com `ConfirmacaoPendenteDesde` de mais de 7 dias. O filtro exige o campo preenchido, então conta confirmada ou antiga nunca entra. Conta pendente não tem lançamentos, porque nunca conseguiu entrar.
- **Alternativa descartada:** tarefa agendada. O Render grátis desliga a API depois de 15 minutos parada, então o horário não seria garantido.

### 9. Chave `ConfirmacaoEmail:Obrigatoria`, ligada por padrão
Com `false`, o cadastro cria a conta já liberada. Serve para os testes que cadastram e entram em seguida, para o uso local sem SMTP e como saída de emergência se o Brevo parar. A API registra um aviso ao subir em produção com a chave desligada.

## Risks / Trade-offs

- [O e-mail cai no spam e a pessoa não entra] → a tela manda olhar o spam e oferece o reenvio.
- [Brevo fora do ar] → cadastros novos ficam pendentes. Quem já tem conta não é afetado, e `ConfirmacaoEmail__Obrigatoria=false` libera os cadastros seguintes.
- [Alguém gasta o limite diário de confirmações] → cadastros novos esperam, mas a recuperação de senha continua.
- [Alguém cadastra o e-mail de outra pessoa] → ela recebe no máximo 3 mensagens por hora, com o aviso para ignorar, e a conta some em 7 dias.

## Migration Plan

1. Rodar o script no Supabase. Ele só adiciona a coluna e a tabela, liga o RLS e registra a migration.
2. Fazer o merge. A Vercel e o Render publicam sozinhos.
3. Conferir em produção: entrar com uma conta antiga, cadastrar uma nova com um e-mail próprio, tentar entrar antes de confirmar, confirmar e entrar.
4. **Rollback:** voltar o código basta. A API antiga ignora a coluna e a tabela, mas deixa as contas pendentes entrarem.
