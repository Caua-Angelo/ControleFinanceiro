# Design

## Context

- `AuthService.RegisterAsync` grava a conta e não envia nada. A `RegisterPage` vai para `/transacao`, que devolve a pessoa ao login porque ela ainda não tem JWT.
- `VersaoSessaoJwt` já consulta o usuário no banco a cada requisição com login, para conferir a versão da sessão.
- A recuperação de senha já tem token de 256 bits guardado como SHA-256, fila em memória com worker, `IEmailSender` (SMTP do Brevo, porta 2525 em produção) e token no fragmento da URL.
- As migrations de produção são aplicadas à mão no SQL Editor do Supabase, antes do merge. Nesse intervalo, a versão antiga da API roda com o banco novo.
- O plano grátis do Brevo envia 300 e-mails por dia, somando confirmação e recuperação.
- **Decisão do Cauã (23/12):** quem não confirmou o e-mail vê um modal até confirmar, em vez de ser barrado no login.

## Goals / Non-Goals

**Goals:**
- Só quem tem acesso à caixa de entrada consegue usar a conta, pelo site ou chamando a API direto.
- Quem já usa o site não perde nenhum dado.
- Cadastro em massa não derruba a recuperação de senha.

**Non-Goals:**
- Impedir contas criadas com e-mails descartáveis. A confirmação encarece o abuso, mas não o elimina.

## Decisions

### 1. Bloqueio na API, com o modal como aviso
O login emite o JWT mesmo sem confirmação. Nas rotas com login, a API responde 403 com `{ mensagem, codigo: "EMAIL_NAO_CONFIRMADO" }` enquanto falta confirmar. Ficam liberadas só `GET /api/usuarios/me` e o envio do link.
- A regra fica logo depois da autorização e vale para toda rota com `[Authorize]`, então rota nova já nasce bloqueada. As duas exceções são marcadas uma a uma, com `[PermiteEmailNaoConfirmado]`.
- A consulta que confere a versão da sessão passa a trazer também a confirmação, sem ida extra ao banco. A confirmação não vai no JWT, então vale na hora, sem novo login.
- **Alternativa descartada:** só o modal. Bastaria chamar a API por fora do site para usar a conta sem confirmar.

### 2. Quando o modal aparece
A resposta do login passa a dizer se o e-mail está confirmado, e o site guarda isso junto com o token. Se não estiver, `PrivateRoute` mostra o modal e não carrega as páginas, para não encher a tela de erros. Uma resposta com o código `EMAIL_NAO_CONFIRMADO` também abre o modal, o que cobre quem já estava logado na hora do deploy. O pedido que recebeu esse código fica sem resposta, para a tela que saiu do ar não mostrar um aviso de erro por cima do modal.

O modal não tem X e não fecha com Esc nem com clique fora. Ele tem:
- "Enviar link", que mostra a confirmação do envio ou a mensagem de limite;
- "Já confirmei", que consulta `/api/usuarios/me` e libera a tela;
- "Sair".

Ele também consulta de novo quando a pessoa volta para a aba, porque o link costuma abrir em outra aba ou no celular.

### 3. Colunas `EmailConfirmadoEm` e `CriadoEm`, nulas nas contas atuais
- `EmailConfirmadoEm` nulo significa que falta confirmar. As contas atuais ficam assim, então veem o modal.
- `CriadoEm` só é preenchido pela API nova. As contas atuais ficam com nulo, e a limpeza ignora quem tem nulo.
- **Alternativa:** se o Cauã preferir poupar as contas atuais, o script preenche `EmailConfirmadoEm` nelas. O resto não muda.

### 4. Tabela própria `TokenConfirmacaoEmail`
Mesma estrutura de `TokenRecuperacaoSenha`: hash com índice único, criação, validade, uso e FK com cascade. Gerar o token e calcular o hash passam para uma classe comum.
- **Por que não reaproveitar a tabela atual:** o link de confirmação vale 24 horas e o de senha vale 30 minutos. Separados, um nunca serve no lugar do outro, mesmo se uma consulta esquecer o filtro.
- O script do Supabase liga o RLS na tabela nova, como foi feito na de recuperação.

### 5. Botão na tela do link
O link é `<Frontend:BaseUrl>/confirmar-email#token=<token>`. A tela tira o token da URL e só chama a API quando a pessoa clica em "Confirmar e-mail". Filtros de e-mail abrem links sozinhos e poderiam confirmar uma conta que a pessoa não criou. A rota é pública, para funcionar em um aparelho sem login.

### 6. E-mail já usado por uma conta sem confirmação
O cadastro continua respondendo 409 "E-mail já cadastrado.". Se alguém cadastrou o e-mail de outra pessoa, o dono usa "Esqueci minha senha": a troca confirma o e-mail, define a senha dele e encerra as sessões de quem cadastrou.

### 7. Envio
- O cadastro grava a conta, põe o e-mail na fila e responde sem esperar o Brevo. A fila passa a levar o tipo do pedido (recuperação ou confirmação).
- O envio pelo modal usa a conta do JWT, então ninguém dispara e-mail para um endereço qualquer.
- Limites: 3 por hora por conta, contando o do cadastro, e 200 em 24 horas no total. Os dois são contados na tabela de tokens e não zeram quando a API reinicia. Se o provedor recusar o envio, o token é removido: a tentativa não conta no limite e o link anterior continua valendo. Sobram pelo menos 100 dos 300 do Brevo para a recuperação de senha. O total pode ser mudado por `ConfirmacaoEmail__LimiteDiario`.

### 8. Limpeza sem agendador
Ao processar o e-mail de um cadastro, o worker apaga as contas sem confirmação com `CriadoEm` de mais de 7 dias. Essas contas não têm lançamentos, porque a API nunca deixou gravar. Por segurança, a consulta também ignora conta que tenha algum dado, como a criada enquanto a chave da decisão 9 esteve desligada.
- **Alternativa descartada:** tarefa agendada. O Render grátis desliga a API depois de 15 minutos parada, então o horário não seria garantido.

### 9. Chave `ConfirmacaoEmail:Obrigatoria`, ligada por padrão
Com `false`, a API não bloqueia ninguém e o modal não aparece. Serve para os testes que cadastram e entram em seguida, para o uso local sem SMTP e como saída de emergência se o Brevo parar. A API registra um aviso ao subir em produção com a chave desligada.

## Risks / Trade-offs

- [Conta atual com e-mail errado ou sem acesso fica presa no modal, com os dados dentro] → conferir a lista de e-mails no Supabase antes do merge e corrigir por SQL o que estiver errado. A tela para trocar o e-mail fica para outra change.
- [O e-mail cai no spam] → o modal manda olhar o spam e permite reenviar.
- [Brevo fora do ar] → `ConfirmacaoEmail__Obrigatoria=false` libera todo mundo até voltar.
- [Muitas contas atuais pedem o link no mesmo dia] → o teto de 200 por dia pode subir por variável.
- [A API publica antes do site] → por alguns minutos, quem está logado pode ver erros em vez do modal. Recarregar depois resolve.

## Migration Plan

1. Conferir no Supabase os e-mails das contas atuais.
2. Rodar o script. Ele só adiciona as colunas e a tabela, liga o RLS e registra a migration.
3. Fazer o merge. A Vercel e o Render publicam sozinhos.
4. Conferir em produção com a conta do Cauã (modal, link, dados de volta) e com um cadastro novo.
5. **Rollback:** voltar o código basta. A API antiga ignora as colunas e a tabela.
