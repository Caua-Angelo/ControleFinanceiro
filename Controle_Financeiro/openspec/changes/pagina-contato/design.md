# Design

## Context

A API já envia e-mails pelo Brevo, cujo plano tem um teto diário que também atende a confirmação de e-mail e a recuperação de senha. O remetente do site não tem caixa de entrada.

## Goals / Non-Goals

**Goals:** a mensagem chegar a quem cuida do site e a resposta chegar a quem escreveu, com ou sem conta.

**Non-Goals:** virar um sistema de atendimento.

## Decisions

1. **E-mail, e não tabela.** Não cria dado novo para proteger, fazer backup e apagar, e a resposta sai da caixa de entrada.
2. **Envio na hora, e não pela fila.** A tela só diz "Mensagem enviada" depois que o servidor de e-mail aceita. Se falhar, a mensagem continua escrita e a tela mostra o endereço de e-mail.
3. **Responder vai para a pessoa.** O `Reply-To` é o e-mail digitado, no lugar do endereço de resposta do site. O remetente continua o do site, para o e-mail não cair no spam.
4. **Só texto.** O que a pessoa escreveu nunca é interpretado como HTML. As quebras de linha do nome viram espaço, para não alterarem o assunto do e-mail.
5. **Rota sem login.** O token não é enviado, então um login vencido não atrapalha. Por isso, o nome e o e-mail são os que a pessoa digitou, e não uma identidade conferida.
6. **Dois limites.** O por IP barra a insistência, e o do dia, somando todo mundo, impede que o contato gaste os envios das contas. Ele fica na memória e recomeça quando a API reinicia.
7. **Uma rota, duas molduras.** `/contato` usa o cabeçalho logado quando há uma conta aberta com o e-mail confirmado. Nos outros casos, usa o da Conheça.
8. **Registros sem conteúdo.** Uma falha registra só o tipo do erro.

## Risks / Trade-offs

- [Alguém digitar o e-mail de outra pessoa] → a única consequência é a resposta ir para ela, e nenhum e-mail automático sai para o endereço digitado.
- [Mensagem de robô] → os limites seguram o volume. Se virar incômodo, entra uma verificação depois.
