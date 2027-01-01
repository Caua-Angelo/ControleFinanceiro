# Design

## Context

- O site fica na Vercel, a API no Render, e a sessão é um JWT próprio guardado no navegador.
- A política de conteúdo só libera scripts do próprio site, e o CI exige 100 em boas práticas no Lighthouse.
- O site tem dois endereços: `octapod.com.br` e o antigo da Vercel.

## Goals / Non-Goals

**Goals:** entrar pelo Google sem script de terceiros, sem conta duplicada e sem abrir caminho para tomar a conta de outra pessoa.

**Non-Goals:** acessar outros dados do Google ou guardar chaves de acesso dele.

## Decisions

1. **Ida e volta pela página do Google (código de autorização com PKCE), sem o botão pronto do Google.** O botão pronto carrega um script e um quadro de outro site, o que exigiria afrouxar a política de conteúdo e poderia baixar as notas do Lighthouse e do WAVE.
2. **A API troca o código pela identidade**, com a chave secreta que só existe no Render. Ela confere assinatura, emissor, destinatário, validade e `nonce`. O site confere o `state`, para ninguém ser levado a entrar na conta de outro.
3. **Endereço de volta**: o site em que a pessoa está, aceito só se estiver em `ProtecoesHttp.SitesPermitidos`.
4. **A conta é reconhecida pelo `sub` do Google**, que nunca muda, e não pelo e-mail. Por isso trocar o e-mail do Octapod não impede de entrar.
5. **Ligação pelo e-mail só quando o Google responde por ele**: `@gmail.com`, ou `email_verified` com `hd` (Google Workspace). Nos outros e-mails, o dono pode ter mudado:
   - já existe conta: a API pede para entrar com a senha;
   - não existe: a conta é criada sem confirmação e passa pelo link de sempre.
6. **Conta que já tinha senha**: ao ligar o Google pela primeira vez, a senha é apagada e os logins abertos caem, mesmo com o e-mail confirmado (regra mudada pela change `contas-mais-protegidas`). Confirmar o e-mail não prova quem criou a senha.
7. **Conta com outro `sub` já ligado** ao mesmo e-mail: recusada, sem trocar a ligação.
8. **Sem senha, `HashSenha` fica vazio.** O login por senha responde o mesmo "E-mail ou senha incorretos.", e o link de recuperação cria a primeira senha.
9. **Nome do Google fora das regras** (números, símbolos, tamanho): a API tira o que não é aceito e, se não sobrar o mínimo, usa "Minha conta". A pessoa muda no Perfil.
10. **Limite**: o mesmo do login, 10 tentativas por IP a cada 15 minutos, numa contagem própria. O código, o verificador e a chave não vão para o log.

## Risks / Trade-offs

- [API publicada antes do script derruba o login] → o script roda antes do merge.
- [Google fora do ar] → a tela avisa, e o login com senha continua.
- [Sem a verificação de marca, a tela do Google mostra o endereço do site no lugar do nome e do logo] → funciona assim mesmo; a verificação pode ser pedida depois.
- [App instalado no celular abre o Google numa janela por cima] → conferir no Android e no iPhone depois de publicar.
