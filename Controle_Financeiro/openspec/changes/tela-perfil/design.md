# Design

## Context

- `PUT /api/usuarios/me` lê o usuário sem rastreamento do EF e salva sem marcar a alteração. Por isso nada é gravado, e o teste atual não percebe porque só olha a resposta.
- Já existe o link de confirmação de e-mail: uso único, 24 horas, só o hash no banco, 3 envios por hora por conta e 200 por dia.
- O índice único do banco impede dois usuários com o mesmo e-mail.

## Goals / Non-Goals

**Goals:**
- Trocar nome, data de nascimento e e-mail pelo app, sem risco de perder o acesso por erro de digitação.

**Non-Goals:**
- Trocar a senha pela tela de perfil. "Esqueci minha senha" já faz isso.
- Excluir a conta pela tela.

## Decisions

1. **O e-mail só muda depois do clique no link.** Alternativa descartada: trocar na hora e pedir a confirmação depois. Com um erro de digitação, a pessoa ficaria presa no aviso de confirmação de um e-mail que não é dela.
2. **Reaproveitar o link de confirmação**, com a coluna `NovoEmail` (vazia nos links comuns). Os limites de envio passam a valer para os dois usos somados. Alternativa descartada: uma tabela nova, que repetiria as mesmas regras.
3. **Pedir a senha atual**, para que um computador esquecido aberto não baste para tomar a conta. Senha errada responde 400, e não 401, porque o site encerra a sessão quando recebe 401. A rota tem o mesmo limite por IP da troca de senha.
4. **Encerrar as sessões após a troca**, com a versão de sessão que já existe. O JWT guarda o e-mail, então a pessoa entra de novo com o e-mail novo.
5. **Cancelar os links de recuperação de senha em aberto na troca**, porque foram para o e-mail antigo.
6. **Conferir o e-mail repetido no pedido e no clique**, porque outra conta pode ser criada com ele nesse intervalo.

## Risks / Trade-offs

- [Falha ao avisar o e-mail antigo] → a troca continua valendo e a falha vai para o log, sem os e-mails.
- [O script não ser rodado antes do merge] → a confirmação de e-mail pararia. Por isso o merge espera o ok do Cauã.

## Migration Plan

1. Rodar o script no Supabase. A API atual continua funcionando com a coluna nova.
2. Mesclar o PR.
