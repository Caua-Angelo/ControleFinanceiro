# Proposal

## Why

Hoje quem quer falar com o Octapod precisa achar o e-mail no fim da Política de privacidade. O Cauã quer uma área em que a pessoa escreva direto pelo site. Ele aprovou a prévia, inspirada no contact-13 do React Bits Pro, e os caminhos até ela em 01/01/2027.

## What Changes

- Página nova `/contato`, "Fale com a gente", com nome, e-mail, assunto (Dúvida, Problema, Sugestão ou Minha conta) e mensagem de até 1.000 letras. Ao lado, um cartão com o polvo muda conforme o assunto, com o e-mail do Octapod e os links para Conheça e Privacidade.
- Com a conta aberta, o nome e o e-mail já vêm preenchidos. Sem login, a página também abre, para quem não consegue entrar.
- A mensagem chega por e-mail em octapod.app@gmail.com, e responder a esse e-mail responde à pessoa. Nada é guardado no banco.
- Caminhos até a página: "Contato" no menu da conta, no rodapé das telas logadas, no login e na página Conheça.
- Proteção contra abuso: 5 mensagens por IP a cada 15 minutos e 50 por dia no total.
- A Política de privacidade passa a dizer o que acontece com a mensagem.

## Capabilities

### New Capabilities

- `contato`: página de contato, envio da mensagem e limites.

### Modified Capabilities

- `privacidade`: o que acontece com a mensagem de contato.
- `emails`: a mensagem de contato responde à pessoa que escreveu.
- `identidade-visual`: "Contato" no menu da conta.
- `pagina-versao`: "Versão" fica depois de "Contato".
- `pagina-conheca`: link "Contato".
- `qualidade-do-site`: a página entra na medição do Lighthouse.

## Impact

- **Back-End**: `POST /api/contato`, aberta, em `ContatoController`, com um método novo em `IEmailSender`. Usa o SMTP que já existe.
- **Front-End**: `Pages/ContatoPage.tsx`, `Services/ContatoService.ts`, rota, menu, rodapés e o cabeçalho das páginas abertas, agora comum à Conheça e ao Contato. Nenhum pacote novo: o bloco do React Bits é pago, e a versão é própria.
- **Banco**: nada muda, e não há script para rodar.
- **Configuração**: nada obrigatório. `Contato__Email` troca o endereço que recebe, e `Contato__LimiteDiario`, o teto do dia.

## Fora do escopo

- Prazo de resposta na tela. A prévia tinha prazos inventados, e nenhum foi definido.
- Histórico de mensagens, anexos e resposta automática.
