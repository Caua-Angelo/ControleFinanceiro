# E-mails com a cara do Octapod

## Why

Os e-mails do Octapod são só texto, com o link solto no meio. Em 26/12/2026 o Cauã pediu que ficassem mais bonitos.

## What Changes

- **Visual novo nos quatro e-mails:** recuperação de senha, confirmação do cadastro, troca de e-mail e aviso ao e-mail antigo. Todos usam o mesmo modelo, com o polvo e as cores da marca. Entre as três prévias, o Cauã escolheu a do topo com o polvo, sem a moeda.
- **Botão no lugar do link solto.** O endereço completo continua no fim da mensagem, para quando o botão não abrir.
- **Versão em texto junto,** para programas que não mostram o visual.
- **Legível no modo escuro,** mesmo quando o Gmail troca as cores sozinho.

- **Endereço de resposta configurável,** opcional. O aviso de troca pede para responder ao e-mail, e o remetente novo não terá caixa de entrada.

Os assuntos, a validade dos links e os limites de envio não mudam.

## Fora desta proposta

A troca do remetente para um endereço `@octapod.com.br` foi aprovada pelo Cauã e corre à parte. Ela depende de registros no Registro.br e no Brevo e de uma variável no Render, sem mudar este visual.

## Capabilities

### New Capabilities

- `emails`: aparência e formato dos e-mails enviados pelo Octapod.

### Modified Capabilities

Nenhuma. As regras de conteúdo em `recuperacao-senha` e `conta-usuario` continuam valendo.

## Impact

- **API:** a montagem dos e-mails (`EmailSenders.cs`). Nenhum pacote novo e nenhuma mudança no banco.
- **Site:** uma imagem pública nova, usada pelos e-mails. Nenhuma tela muda.
- **README:** uma linha sobre os e-mails.
